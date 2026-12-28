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

## Accounts

After [Auth setup](../supabase/README.md#student-accounts), use a disposable
local stack with Mailpit and the default ExamLab Docker project. Never point
this suite at a hosted service. The CLI stack must be local and the Next.js
server must use its local API URL. Run the following from the root.

```sh
pnpm db:test
pnpm db:test-api
pnpm --filter web test:unit
LOCAL_AUTH_TESTS=1 pnpm --filter web test
```

Without the flag the two Auth integration tests are skipped. They register
random example.invalid accounts, read loopback Mailpit, advance delivery
timestamps to test expiry, change a temporary editor grant, simulate an
expired SDK cookie hint and revoke a synthetic session with local psql.
They leave disposable accounts and mail behind. Keep test artifacts private.
Verify wrong passwords, duplicate registration, email resend, reused links,
interruptions during onboarding, language changes, cross-tab logout, settings
return paths, authorization failures and shell navigation. SQL tests exercise
actual target selection with rollback-only fixtures. No verified targets exist
in the regular seed. No external mail service is tested.

## Phase 1.5 verification status

Task 07 ran the local suite against the Task 06 workspace. The final local
checks passed 92 pgTAP assertions, the anonymous API check, four unit tests,
14 Chromium tests, lint, type checking and production build. No hosted
identity, privileged role or exam fixtures were created.

Mailpit covered registration, confirmation, login, onboarding, recovery and
logout. Browser coverage now includes the personalized dashboard, My Exams
empty state, four discovery cards, OSSSC family, inaccessible child, guest
redirects and rejected target requests. The guest layout test waits for
the login redirect before measuring width. The account form waits for its
client handler before accepting submission.

Successful target insertion, duplicate rejection, cross-user isolation and
removal were exercised directly under PostgreSQL authenticated grants in
a rolled-back transaction. A populated browser journey, successful target
POST, hosted Auth and staging regressions remain open. Never run the local
suite against a hosted database. See [staging acceptance](STAGING.md).

For the fixed mock run `pnpm db:test` and, with disposable local Auth and
Mailpit running, `LOCAL_AUTH_TESTS=1 pnpm --filter web test`. The account
scenario exercises saved responses, reload, submission, score and retake.
Database tests cover expiry, ownership and finality.
