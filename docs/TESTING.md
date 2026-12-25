# Testing strategy

## Current checks

Run from the root after `pnpm install --frozen-lockfile`.

```sh
pnpm --filter web lint
pnpm --filter web typecheck
pnpm --filter web exec playwright install chromium
pnpm --filter web test
pnpm --filter web build
pnpm --filter web start -p 3100
```

With system Chromium skip browser installation and run
`CHROMIUM_PATH=/usr/bin/chromium pnpm --filter web test`.
Playwright starts or reuses the development server on port 3000. Check
screenshots under apps/web/test-results for both themes at 360, 768 and
1440 pixels. Check keyboard focus, dialog dismissal and theme persistence.
Font loading does not establish translation accuracy or correct glyph shaping.
On port 3100 confirm / returns 200 and /design-system returns 404.
Use `pnpm --filter web format` to format web sources before review.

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

## Public website and student shell

The web test command includes public.spec.ts at 360, 390, 768, 1024 and
1440px. Check navigation focus and dismissal, theme and locale persistence,
sidebar and bottom navigation, bilingual search, combined filters, reset,
all four detail pages, back navigation and unknown slugs. Inspect home.png,
odia.png and shell.png in the matching Playwright result directories.

In production check the disallow rule in /robots.txt, noindex on /dashboard,
/login, /register and /contact, and HTTP 404 for /design-system and unknown
exam slugs. Verify public page titles and Open Graph descriptions. Keep an
actual device, screen reader and human Odia review on the release checklist.

## Database verification

Follow [local setup](../supabase/README.md). After a disposable local reset,
run `pnpm db:migrate` to confirm no pending migrations. Then run
`pnpm db:test` and `pnpm db:test-api`. Check the TAP assertion count and
failure summary. The tests use real database roles, transaction-local Auth
claims and rollback fixtures. The separate API check exercises anonymous
catalog access and denied private schema/relationship requests over HTTP.
These tests do not exercise live signup, email verification or token refresh.

Regenerate types twice with `pnpm db:types` and compare results. Inspect the
diff for unintended exposed relationships and repeat all frontend gates
without web environment values. Test backup restoration separately before
any production migration.
