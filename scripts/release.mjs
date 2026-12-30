import { spawnSync, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const MAIN = 'master';
const RELEASE_FILES = ['VERSION', 'CHANGELOG.md'];
const VERSION_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const SHA_RE = /^[a-f0-9]{40}$/;

export function versionParts(version) {
  if (typeof version !== 'string' || !VERSION_RE.test(version)) throw new Error('Expected a stable X.Y.Z version');
  const parts = version.split('.').map(Number);
  if (!parts.every(Number.isSafeInteger)) throw new Error('Invalid version components');
  return parts;
}

export function nextVersion(version, bump) {
  const [major, minor, patch] = versionParts(version);
  const parts = bump === 'major' ? [major + 1, 0, 0]
    : bump === 'minor' ? [major, minor + 1, 0]
    : bump === 'patch' ? [major, minor, patch + 1]
    : null;
  if (!parts || !parts.every(Number.isSafeInteger)) throw new Error('Invalid release bump');
  return parts.join('.');
}

export function readVersion(files) {
  const version = files.VERSION.trim();
  versionParts(version);
  return version;
}

export function releaseFiles(files, repo, bump, notes, date) {
  const old = readVersion(files);
  const version = nextVersion(old, bump);
  if (typeof notes !== 'string' || !notes.trim()) throw new Error('Generated release notes are empty');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid release date');
  const original = files['CHANGELOG.md'];
  if (!original.startsWith('# Changelog\n')) throw new Error('Unexpected changelog format');
  // Keep generated note headings below the version heading.
  const body = notes.trim().replace(/^#{1,5}(?= )/gm, (heading) => heading.length < 3 ? '###' : heading);
  const heading = old === '0.0.0' ? `## [${version}](https://github.com/${repo}/releases/tag/v${version}) (${date})` : `## [${version}](https://github.com/${repo}/compare/v${old}...v${version}) (${date})`;
  return {
    version,
    files: {
      VERSION: version + '\n',
      'CHANGELOG.md': '# Changelog\n\n' + heading + '\n\n' + body + '\n\n' + original.slice('# Changelog\n'.length).trimStart(),
    },
  };
}

export function releaseNotes(changelog, version) {
  versionParts(version);
  const lines = changelog.split('\n');
  const prefix = `## [${version}](`;
  const start = lines.findIndex((line) => line.startsWith(prefix));
  if (start < 0 || lines.slice(0, start).some((line) => line.startsWith('## ['))) {
    throw new Error('Expected the new version at the top of CHANGELOG.md');
  }
  const next = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  const notes = lines.slice(start + 1, next < 0 ? undefined : next).join('\n').trim();
  if (!notes) throw new Error('Release notes are empty');
  return notes;
}

function assertContext(repo, sha) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo ?? '') || !SHA_RE.test(sha ?? '')) {
    throw new Error('Invalid repository or commit');
  }
}

const apiPath = (repo, path) => `repos/${repo}/${path}`;

export function githubApi(method, path, body, { optional = false } = {}) {
  const args = ['api', '--method', method, path];
  if (body !== undefined) args.push('--input', '-');
  const result = spawnSync('gh', args, {
    input: body === undefined ? undefined : JSON.stringify(body),
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.status !== 0) {
    if (optional && /HTTP 404\b/.test(result.stderr ?? '')) return null;
    throw new Error(`GitHub API ${method} ${path} failed: ${(result.stderr ?? result.error?.message ?? 'unknown error').trim()}`);
  }
  const output = JSON.parse(result.stdout);
  if (output.errors?.length) throw new Error(`GitHub GraphQL rejected the request: ${JSON.stringify(output.errors)}`);
  return output;
}

function requireVerified(api, repo, sha) {
  if (!SHA_RE.test(sha ?? '')) throw new Error('Invalid commit returned by GitHub');
  const commit = api('GET', apiPath(repo, `commits/${sha}`));
  if (commit.commit?.verification?.verified !== true) {
    throw new Error(`Commit ${sha} is not verified. Release commits must be verified.`);
  }
}

function getRelease(api, repo, tag) {
  return api('GET', apiPath(repo, `releases/tags/${tag}`), undefined, { optional: true });
}

function getTag(api, repo, tag) {
  return api('GET', apiPath(repo, `git/ref/tags/${tag}`), undefined, { optional: true });
}

export function prepareRelease({ api = githubApi, repo, sha, bump, files, date }) {
  assertContext(repo, sha);
  const old = readVersion(files);
  const version = nextVersion(old, bump);
  if (old === '0.0.0' && bump !== 'major') throw new Error('Select major for the initial v1.0.0 release');
  const tag = `v${version}`;
  const branch = `release/${tag}`;
  const base = api('GET', apiPath(repo, `git/ref/heads/${MAIN}`));
  if (base.object?.sha !== sha) throw new Error('master moved; rerun preparation from the current master');
  const previous = getRelease(api, repo, `v${old}`);
  if (old !== '0.0.0' && (!previous || previous.draft || previous.tag_name !== `v${old}`)) {
    throw new Error('Current version must have a published GitHub release before preparing the next one');
  }
  if (getTag(api, repo, tag) || getRelease(api, repo, tag)) throw new Error('Next version already exists');
  // Reuse an incomplete branch only if no PR is open and it has no unique commits.
  let ref = api('GET', apiPath(repo, `git/ref/heads/${branch}`), undefined, { optional: true });
  if (ref) {
    const open = api('GET', apiPath(repo, `pulls?state=open&head=${encodeURIComponent(repo.split('/')[0] + ':' + branch)}`));
    if (!Array.isArray(open) || open.length) throw new Error(`Release branch ${branch} has an open PR; review it instead`);
    if (ref.object?.type !== 'commit' || !SHA_RE.test(ref.object.sha)) throw new Error('Invalid existing release branch');
    if (ref.object.sha !== sha) {
      const comparison = api('GET', apiPath(repo, `compare/${ref.object.sha}...${sha}`));
      if (comparison.status !== 'ahead' || comparison.behind_by !== 0) {
        throw new Error(`Release branch ${branch} has unique commits; inspect it before retrying`);
      }
      // Fast-forward only; GitHub refuses if the branch diverges concurrently.
      ref = api('PATCH', apiPath(repo, `git/refs/heads/${branch}`), { sha, force: false });
    }
  }
  const generated = api('POST', apiPath(repo, 'releases/generate-notes'), {
    tag_name: tag, ...(old === '0.0.0' ? {} : { previous_tag_name: `v${old}` }), target_commitish: sha,
  });
  const planned = releaseFiles(files, repo, bump, generated.body, date);
  if (!ref) ref = api('POST', apiPath(repo, 'git/refs'), { ref: `refs/heads/${branch}`, sha });
  if (ref.ref !== `refs/heads/${branch}` || ref.object?.type !== 'commit'
      || ref.object?.sha !== sha || typeof ref.node_id !== 'string' || !ref.node_id) {
    throw new Error('GitHub returned an unexpected release branch reference');
  }

  const mutation = `mutation($input: CreateCommitOnBranchInput!) {
    createCommitOnBranch(input: $input) { commit { oid } }
  }`;
  const result = api('POST', 'graphql', {
    query: mutation,
    variables: { input: {
      branch: { id: ref.node_id },
      expectedHeadOid: sha,
      message: { headline: `chore(release): ${tag}` },
      fileChanges: {
        additions: RELEASE_FILES.map((path) => ({
          path, contents: Buffer.from(planned.files[path], 'utf8').toString('base64'),
        })),
      },
    } },
  });
  const commit = result.data?.createCommitOnBranch?.commit?.oid;
  requireVerified(api, repo, commit);
  if (api('GET', apiPath(repo, `git/ref/heads/${MAIN}`)).object?.sha !== sha) {
    throw new Error('master advanced during preparation; inspect the release branch and regenerate the notes');
  }
  const pr = api('POST', apiPath(repo, 'pulls'), {
    title: `chore(release): ${tag}`, head: branch, base: MAIN,
    body: 'Generated version and changelog update. Review the diff, approve required CI, and merge via GitHub. No deployment is performed.',
  });
  return { version, branch, url: pr.html_url, commit };
}

export function publishRelease({ api = githubApi, repo, sha, previousVersion, files }) {
  assertContext(repo, sha);
  versionParts(previousVersion);
  const version = readVersion(files);
  if (version === previousVersion) return { skipped: true, reason: 'No version change' };
  if (!['patch', 'minor', 'major'].some((bump) => nextVersion(previousVersion, bump) === version)) {
    throw new Error('Version must be exactly one stable semantic-version bump');
  }
  const tag = `v${version}`;
  const prs = api('GET', apiPath(repo, `commits/${sha}/pulls`));
  const eligible = prs.some((pr) =>
    pr.merged_at && pr.merge_commit_sha === sha && pr.base?.ref === MAIN
    && pr.head?.ref === `release/${tag}` && pr.head?.repo?.full_name === repo);
  if (!eligible) throw new Error('Version changed without an eligible merged release pull request');
  requireVerified(api, repo, sha);
  const notes = releaseNotes(files['CHANGELOG.md'], version);
  const existingTag = getTag(api, repo, tag);
  if (existingTag && (existingTag.object?.type !== 'commit' || existingTag.object?.sha !== sha)) {
    throw new Error('The version tag already points elsewhere; refusing to move it');
  }
  const existingRelease = getRelease(api, repo, tag);
  if (existingRelease) {
    if (!existingTag || existingRelease.draft) throw new Error('Existing release requires manual review');
    return { skipped: true, reason: 'Release already exists', url: existingRelease.html_url };
  }
  const release = api('POST', apiPath(repo, 'releases'), {
    tag_name: tag, target_commitish: sha, name: tag, body: notes,
    draft: false, prerelease: false,
  });
  return { version, url: release.html_url };
}

function master() {
  if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_REF !== 'refs/heads/master') {
    throw new Error('Release commands are only allowed in GitHub Actions on master');
  }
  const repo = process.env.GITHUB_REPOSITORY;
  const sha = process.env.GITHUB_SHA;
  assertContext(repo, sha);
  const files = Object.fromEntries(RELEASE_FILES.map((file) => [file, readFileSync(file, 'utf8')]));
  const command = process.argv[2];
  if (command === 'prepare') {
    if (process.env.GITHUB_EVENT_NAME !== 'workflow_dispatch') throw new Error('Preparation must be manually dispatched');
    console.log(prepareRelease({ repo, sha, files, bump: process.env.RELEASE_BUMP, date: new Date().toISOString().slice(0, 10) }));
  } else if (command === 'publish') {
    if (process.env.GITHUB_EVENT_NAME !== 'push') throw new Error('Publication requires a master push');
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    if (event.after !== sha || !SHA_RE.test(event.before ?? '')) throw new Error('Unexpected push event');
    const exists = spawnSync('git', ['cat-file', '-e', `${event.before}:VERSION`]);
    if (exists.status !== 0 && files.VERSION.trim() === '0.0.0') return;
    const before = execFileSync('git', ['show', `${event.before}:VERSION`], { encoding: 'utf8' }).trim();
    console.log(publishRelease({ repo, sha, files, previousVersion: before }));
  } else throw new Error('Expected prepare or publish');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
