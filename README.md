# ExamLab

Odisha ExamLab is a planned English and Odia exam preparation platform for
Odisha government job aspirants. This repository contains the engineering
rules, plans and the web foundation. Supabase powers student accounts and access control.

## Getting started

Use Node.js 24 and pnpm 11.25.0. From the repository root run
`pnpm install --frozen-lockfile` then `pnpm --filter web dev`.
Visit the homepage on port 3000. Open `/design-system` directly in development.
Browse `/exams` without configuration. For student accounts, follow the
[local Auth setup](supabase/README.md#student-accounts) and visit
http://127.0.0.1:3000/register. Sign in to open `/dashboard`. Use
`/dashboard/discover` to browse provisional categories and `/dashboard/exams`
to manage individual targets. The development seed contains no verified exams.
Students can browse without selecting one. Practice tools are planned.
See [verification commands](docs/TESTING.md) and [component conventions](docs/DESIGN_SYSTEM.md).

Use UTF-8, LF, two spaces and a final newline as specified in .editorconfig.
Read [engineering rules](AGENTS.md) and [current status](PROJECT_TRACKER.md)
before making changes.

## Protected staging

The [SSO-protected preview](https://odisha-examlab-git-staging-twilight445s-projects.vercel.app)
is separate from local development. See the [staging runbook](docs/STAGING.md)
for the existing project IDs, migration reconciliation, email configuration
and acceptance steps. Hosted authentication verification is pending. Keep
local fixtures and automated Mailpit tests off staging.

## Documentation

- [Product scope](docs/PRD.md), [roadmap](docs/ROADMAP.md) and [decisions](docs/DECISIONS.md)
- [Architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md) and [API](docs/API_SPEC.md)
- [Design](docs/DESIGN_SYSTEM.md), [content](docs/CONTENT_POLICY.md) and [security](docs/SECURITY.md)
- [Testing](docs/TESTING.md) and [changelog](CHANGELOG.md)

## Optional database foundation

Use Docker and the pinned local Supabase CLI. From the repository root run
`pnpm db:start`, `pnpm db:test` and `pnpm db:test-api`. See the
[database workflow](supabase/README.md) for migrations, reset, type generation,
public settings and shutdown. The web catalog remains static. No hosted
service or credentials are needed to run the frontend.

## Practice mock (internal review)

After local Supabase setup run `pnpm db:migrate`, then sign in and choose
**Practice mock** on the dashboard or open `/mock`. No target exam required.
The English paper has 20 AI-generated questions in 20 minutes, with one
point per correct response and zero otherwise. This is unofficial practice.
Require human review before publication. Bulk imports are deferred.

After submission, the dashboard shows the latest five scores with completion
times in Indian Standard Time. Starting another attempt preserves prior results.
