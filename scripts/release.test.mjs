import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nextVersion, releaseFiles, releaseNotes, publishRelease} from './release.mjs';
test('semantic version increments', () => {
  assert.equal(nextVersion('1.2.3','patch'),'1.2.4');
  assert.equal(nextVersion('1.2.3','minor'),'1.3.0');
  assert.equal(nextVersion('1.2.3','major'),'2.0.0');
  assert.throws(()=>nextVersion('bad','patch'));
});
test('baseline and subsequent changelog',()=>{
  const first=releaseFiles({VERSION:'0.0.0\n','CHANGELOG.md':'# Changelog\n'},'owner/repo','major','## Changes\n- Initial baseline','2026-12-30');
  assert.equal(first.files.VERSION,'1.0.0\n');
  assert.match(first.files['CHANGELOG.md'],/releases\/tag\/v1.0.0/);
  assert.match(releaseNotes(first.files['CHANGELOG.md'],'1.0.0'),/Initial baseline/);
  const next=releaseFiles(first.files,'owner/repo','minor','- New commands','2026-12-31');
  assert.match(next.files['CHANGELOG.md'],/compare\/v1.0.0\.\.\.v1.1.0/);
  assert.equal(releaseNotes(next.files['CHANGELOG.md'],'1.1.0'),'- New commands');
});
test('unchanged version does not publish',()=>{
  assert.equal(publishRelease({repo:'owner/repo',sha:'a'.repeat(40),previousVersion:'1.0.0',files:{VERSION:'1.0.0'},api:()=>{throw Error('unexpected API call')}}).skipped,true);
});
test('unreviewed version change rejected',()=>{
  assert.throws(()=>publishRelease({repo:'owner/repo',sha:'a'.repeat(40),previousVersion:'1.0.0',files:{VERSION:'1.0.1'},api:()=>[]}),/eligible merged/);
});

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
test('CLI entry point enforces Actions context', () => {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./release.mjs', import.meta.url)), 'publish'], {encoding:'utf8', env:{...process.env, GITHUB_ACTIONS:'false'}});
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Release commands are only allowed in GitHub Actions on master/);
});
