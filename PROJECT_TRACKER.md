# Odisha ExamLab project tracker

## Current milestone

Task 05 — Phase 1.4 student accounts, verified locally. Public launch is blocked.

## Completed tasks

Task 05 delivered Supabase email verification, sign-in, recovery, local
sign-out, profile preferences, resumable onboarding and role checks.
The account migration and type generation passed. Verified 87 pgTAP assertions,
anonymous API checks, four unit tests, 14 Chromium tests including Mailpit,
lint, type checking, formatting and production build. Verified production
fail-closed behavior with APP_ORIGIN unset.

Task 04 verified a disposable Supabase reset, five migrations, deterministic
seed, 26 RLS-enabled tables, 67 pgTAP assertions, anonymous REST checks and
repeatable CLI type generation. Frozen install, lint, type checking, production
build and 12 browser tests passed. The static catalog is still active.

Task 03 delivered the bilingual public site, four provisional catalog entries,
local search and filters, exam details and a responsive student shell.
Frozen install, lint, type check, formatting, production build and 12 Chromium
tests passed. Verified production metadata, noindex and 404 responses.

Task 02 completed. Frozen install, peer checks, lint, strict type checking,
production build and four Chromium tests passed. Verified the production
gallery returns 404 and development gallery returns 200.

Task 01 completed. Verified workspace discovery, configuration syntax, relative
links, ignore rules, blank environment placeholders and Git changes.

## Pending tasks

Contact channels, reviewed legal documents,
student features and practice resources are pending. Verify exam-specific facts
before expanding the catalog. See [MVP requirements](docs/PRD.md).

## Architecture decisions

Use a private pnpm workspace and a modular monolith. See [decisions](docs/DECISIONS.md)
for the approved stack and [architecture](docs/ARCHITECTURE.md) for planned boundaries.

## Known issues

Docker VFS required a locally consolidated image in this workspace. The
default registry was blocked. Local GoTrue required a container-specific
proxy exception for the Kong template hostname and a loopback health probe
without the proxy. The running Auth and Mailpit stack passed live tests.
See [setup](supabase/README.md#student-accounts) before restarting. Seed data
has no verified targets. The optional picker intentionally starts empty.

ESLint 9 is deprecated but required for current plugin compatibility.
Chromium checks do not establish WCAG conformance or translation quality.

## Technical debt

Review Odia copy with a native speaker and test on physical budget Android devices.
Revisit lint tooling when the preset supports ESLint 10.

## Security risks

Reviewed Terms and Privacy Policy, staff MFA, deletion and export workflows,
production SMTP, abuse controls and private media policies remain pending.
See [security](docs/SECURITY.md) for session limits and launch requirements.

## Estimated and actual costs

Tasks 01 through 05 combined incremental service spend estimated at ₹0 and actual ₹0.
Existing infrastructure and labor are excluded. Future hosting costs are unestimated.

## Next recommended action

Confirm scope and assign Phase 1.5 separately using the [roadmap](docs/ROADMAP.md).
