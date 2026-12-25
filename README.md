# ExamLab

Odisha ExamLab is a planned English and Odia exam preparation platform for
Odisha government job aspirants. This repository contains the engineering
rules, plans and the web foundation. No database or product flows are connected.

## Getting started

Use Node.js 24 and pnpm 11.25.0. From the repository root run
`pnpm install --frozen-lockfile` then `pnpm --filter web dev`.
Visit the homepage on port 3000. Open `/design-system` directly in development.
Browse `/exams` or inspect the student shell at `/dashboard`.
No environment values or external accounts are required.
See [verification commands](docs/TESTING.md) and [component conventions](docs/DESIGN_SYSTEM.md).

Use UTF-8, LF, two spaces and a final newline as specified in .editorconfig.
Read [engineering rules](AGENTS.md) and [current status](PROJECT_TRACKER.md)
before making changes.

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
