# Contributing

## Workflow: branch-per-issue → PR → squash-merge → close

1. **Branch per issue.** Every change starts from a Gitea issue (e.g. `MKT-003`).
   Branch off `main`, named `mkt-<nnn>-<short-slug>`, e.g. `mkt-003-s3-file-provider`.
2. **PR into `main`.** Open a PR on Gitea (`git.bopconsultancy.com/thob/marketplace`).
   Reference the issue in the PR description (`Closes #<n>`). CI must be green.
3. **Squash-merge.** PRs are squash-merged — one commit per issue on `main`.
   The squash commit subject: `MKT-<nnn>: <what changed>` (single line, no trailers).
4. **Close.** The `Closes #<n>` reference closes the issue on merge. Tick the issue
   checklist before merging.

No direct pushes to `main`. No long-lived branches — if an issue grows, split the issue.

## Package management

**yarn only.** Never use npm or pnpm. CI fails the build if `package-lock.json` or
`pnpm-lock.yaml` is present. Commit `yarn.lock`.

## Node version

Pinned in [.nvmrc](.nvmrc). Use `nvm use` (or your version manager's equivalent) before
installing. The `engines` field in `package.json` (from MKT-002 onward) enforces it.

## Storage rules

Read [docs/storage-standard.md](docs/storage-standard.md) before touching anything that
writes to S3. The one-line version: **published versions are immutable — never overwrite
`v{n}`; re-publish is always `v{n+1}`.**

## Style

- Brand name is lowercase **thob** in prose; code identifiers are exempt.
- Keep commits short: single-line subject, at most one short body sentence.
