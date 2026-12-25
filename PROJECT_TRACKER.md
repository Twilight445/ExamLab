# Odisha ExamLab project tracker

## Current milestone

Task 04 — Phase 1.3 backend and database foundation, complete locally.

## Completed tasks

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

Authentication, contact channels, legal documents,
student features and practice resources are pending. Verify exam-specific facts
before expanding the catalog. See [MVP requirements](docs/PRD.md).

## Architecture decisions

Use a private pnpm workspace and a modular monolith. See [decisions](docs/DECISIONS.md)
for the approved stack and [architecture](docs/ARCHITECTURE.md) for planned boundaries.

## Known issues

Docker VFS required a locally consolidated image in this workspace. The
default registry was blocked. Full-stack Auth, Storage and Vector health
checks failed in the proxy environment. The tested reduced stack excludes
these services and omits the publishable key. See [local setup](supabase/README.md).
Verify a full Auth-capable environment before Phase 1.4 integration.

ESLint 9 is deprecated but required for current plugin compatibility.
Chromium checks do not establish WCAG conformance or translation quality.

## Technical debt

Review Odia copy with a native speaker and test on physical budget Android devices.
Revisit lint tooling when the preset supports ESLint 10.

## Security risks

The dashboard preview is public and must contain no student data.
The local schema enforces RLS, grants and key isolation. Session validation,
private media policies, live authorization flows and upload controls remain
pending. Never load real student records into the public shell.

## Estimated and actual costs

Tasks 01 through 04 combined incremental service spend estimated at ₹0 and actual ₹0.
Existing infrastructure and labor are excluded. Future hosting costs are unestimated.

## Next recommended action

Confirm scope and assign Phase 1.4 separately using the [roadmap](docs/ROADMAP.md).
