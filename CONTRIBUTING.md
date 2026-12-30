# Contributing

Use feature branches and pull requests; never push directly to master. Use descriptive conventional PR titles (feat, fix, docs, security, refactor). Merge changes before preparing a release.

## Releases

In Actions > Release > Run workflow, select master and the desired bump. For the first release, select major to create v1.0.0 from the unreleased 0.0.0 baseline. Select minor for new commands, patch for corrections, major for incompatible restructuring. Review generated notes and VERSION in the release PR, then merge. The workflow publishes the tag and GitHub Release after verifying the merged PR. Do not edit VERSION manually or move tags. Notes accumulate at release preparation, not on each merge. If new changes land before release merge, review and regenerate notes as needed. Repository settings must permit GitHub Actions to create pull requests. If existing tags or releases conflict, stop and inspect before proceeding.
