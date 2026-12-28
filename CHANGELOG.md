# Changelog

## Unreleased — practice mock

Added a timed practice paper, saved attempts, scoring and review. Deferred bulk imports.
The dashboard now shows the last five completed practice scores with finish times in IST.

## Unreleased

- Documented protected staging and added a read-only migration and grants
  inventory. Extended local coverage for dashboard access, discovery,
  unavailable targets and owner-only changes. Defer account form submission
  until the browser handler is ready. These changes await staging deployment.

- Added the authenticated student dashboard, My Exams, discovery, family
  and individual exam hubs in English and Odia. Students can add or remove
  eligible targets individually. No practice activity or scoring is included.

- Added student email verification, sign-in, recovery, protected pages,
  profile and target preferences, resumable onboarding and live staff checks.
- Added local Mailpit templates, account migration and security regression tests.

- Added a local Supabase database, versioned exam rules, taxonomy, Auth-linked
  profiles, protected question revisions and editorial audit trails.
- Added pgTAP and anonymous Data API checks, generated public TypeScript
  bindings and optional clients. Existing routes keep the static catalog.

- Added English and Odia public navigation, exam discovery and detail pages,
  account placeholders and a responsive student shell preview.
- Added Chromium coverage for search, navigation, localization and layout.

- Added the web foundation, bilingual theme samples, reusable UI, development gallery and Chromium tests.
- Initialized a private pnpm workspace, editor conventions and environment safeguards.
- Added engineering guidance, MVP requirements, architecture plans and project tracking.
