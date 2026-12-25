# Testing strategy

## Current checks

From the root, compare `pnpm --version` with package.json and run
`pnpm -r list --depth -1`. Only the private root should appear today.
Review relative Markdown links, blank example values and ignore rules.
Run `git diff --check` and inspect `git status --short -uall` for new files
that Git diff omits. No application tests exist yet.

## Gates as code arrives

- Run strict TypeScript checks, lint and the production build for web changes.
- Use Vitest for scoring, negative marks, expiry boundaries, validation and
  regression cases. Use labelled fixtures without real student information.
- Test migrations and RLS against isolated PostgreSQL with anonymous, owner,
  other-student and editor identities. Verify denied writes and reads.
- Exercise duplicate submissions, stale saves, recovery and answer embargoes
  through integration tests. Check persisted results after retries.
- Use Playwright for critical student and editor journeys. Include narrow
  screens, keyboard navigation, Odia rendering and interrupted connections.

Record commands, results, failures and skipped gates. Never weaken assertions
or treat a zero-test run as evidence of product behavior.
