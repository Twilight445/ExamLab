# Architecture

Approved direction: a modular monolith with one Next.js App Router application
and a shared Supabase backend. The web foundation exists. Supabase migrations are local. Public routes retain the static catalog.

## Planned locations

| Path | Responsibility when introduced |
| --- | --- |
| apps/web | Tailwind UI, feature modules, server handlers and data adapters |
| packages/core | Pure TypeScript exam rules and scoring without browser or database dependencies |
| packages/types | Shared TypeScript contracts without runtime dependencies |
| packages/validation | Zod schemas for untrusted input and imports |
| supabase/migrations | Ordered schema, grant and RLS changes |
| supabase/tests | Database integrity and policy tests |
| docs | Requirements, policies and decisions |
| scripts | Repeated automation once needed |
| .github | Workflows and review templates once needed |

Create directories with their first useful file. Keep feature-local code in
the web app until a shared boundary is clear. Packages must never import apps.

## Proposed request flow

A server handler validates the payload, verifies identity and permission,
loads authorized data through a database adapter, invokes domain rules and
returns a minimal response. Database policies enforce access independently.
Keep scoring inputs server-only even when rule implementations are reusable.
A future Expo client can share contracts and call the same server boundaries.

## Web implementation

Under apps/web/src, app owns routing and server composition. The development
gallery rejects production requests with notFound(). Keep browser state in
small client modules such as theme-toggle and interactive. Import through
@/ from src. Use components/layout for page structure, shared for composed
states and ui for primitives. Keep these independent of routes and future
features. Add features/<name> for product workflows when assigned and keep
business rules outside presentation. Centralize site metadata in config/site.ts.

## Phase 1.2 web routes

The root layout provides fonts, theme, skip navigation and document language.
The public group serves /, /about, /contact, /exams and /exams/[slug].
The auth group shares the public header and footer for /login and /register.
Account and contact pages are informational placeholders. /dashboard uses the
student group and contains a shell preview without student records. It is
publicly reachable. Its noindex setting provides no access control. Require
authorization before adding student data. Reserve a separate layout without
sidebar or bottom navigation for future formal attempts.

The local features/exams catalog exposes listExams and getExamBySlug. Replace
these reads at the data boundary when a repository is approved. OSSSC groups
several recruitments. No shared syllabus or pattern is assumed. Search uses
q and authority URL parameters and local filtering. Unknown slugs return 404.

The locale cookie selects en-IN (default) or or-IN for server-rendered content
and metadata. Changing it reloads the current URL. Cookie reads make these
pages request-rendered. Only UI preferences are persisted.

## Phase 1.3 data boundary

Use the browser factory only for RLS-scoped public or user operations. The
server factory is request-scoped and marked server-only. Read-only render
contexts cannot persist rotated cookies. A writable Route Handler must pass
its outgoing response for private cache headers. Add the validated session
refresh boundary before introducing live authentication. Never share a user
client across requests.

The optional server repository in features/exams/repository.ts maps published
family rows into ExamCatalogEntry and rejects unsupported categories or
authorities. The approved slug and bilingual labels form the public boundary.
Only approved non-development families are queried. The UI still imports
the static catalog. Before switching, verify non-seed coverage, translations,
availability, API connectivity and failure states. Await repository calls in
server routes before passing data to existing presentation components.
