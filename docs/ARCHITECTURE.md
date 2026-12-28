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
The auth group shares the public header and footer. The contact page remains
informational. Student pages verify the user independently of layout rendering.
Reserve a separate layout without sidebar or bottom navigation for future formal attempts.

The local features/exams catalog exposes listExams and getExamBySlug. Replace
these reads at the data boundary when a repository is approved. OSSSC groups
several recruitments. No shared syllabus or pattern is assumed. Search uses
q and authority URL parameters and local filtering. Unknown slugs return 404.

The locale cookie selects en-IN (default) or or-IN for server-rendered content
and metadata. Changing it reloads the current URL. Cookie reads make these
pages request-rendered. Saving account preferences also updates this cookie.

## Phase 1.3 data boundary

Use the browser factory only for RLS-scoped public or user operations. The
server factory is request-scoped and marked server-only. Read-only render
contexts cannot persist rotated cookies. A writable Route Handler must pass
its outgoing headers for private caching controls. Proxy handles session refresh. Never share a user
client across requests.

The optional server repository in features/exams/repository.ts maps published
family rows into ExamCatalogEntry and rejects unsupported categories or
authorities. The approved slug and bilingual labels form the public boundary.
Only approved non-development families are queried. The UI still imports
the static catalog. Before switching, verify non-seed coverage, translations,
availability, API connectivity and failure states. Await repository calls in
server routes before passing data to existing presentation components.

## Phase 1.4 accounts

```mermaid
flowchart TD
  Register --> SupabaseAuth --> Mailpit
  Mailpit --> Confirm[Confirm email by POST] --> Login
  Login --> Session[SSR cookies] --> Guard[Verified user]
  Guard --> Onboarding --> Dashboard
  Guard --> Profile
  Guard --> Settings
  Guard --> Roles[Live role lookup] --> StaffCheck
  Recovery --> Link[Recovery email] --> Reset[Isolated OTP and password update] --> Login
```

The public catalog remains static. The target adapter queries individual
verified exams. Guest pages redirect signed-in users except for token flows.
The browser handles input and tab signals. Next Proxy refreshes SSR cookies
with getClaims. Pages and mutations verify identity with getUser. No admin UI or social providers are included.

## Phase 1.5 student experience

Student navigation links to Dashboard, My Exams, discovery and Settings.
The dashboard uses the signed-in profile's optional display name. Continue
preparation opens a sole selected exam or discovery when there are zero or
multiple choices. Each selected exam also has its own profile link.

Discovery reuses the public catalog and grid with authenticated destinations.
A family slug identifies a category. Individual exam slugs are scoped to
their parent, so OSSSC recruitments retain separate targets. The server
repository combines available_targets() with the owner's user_target_exams,
then resolves slugs and authority names by exam UUID through published
exams, exam_families and exam_authorities. Previously selected exams that
lose eligibility are omitted. Missing records and failed reads are distinct.

Only the individual control needs client state. A successful write refreshes
the server view. Settings and onboarding retain their bulk save workflow.
There are no test, attempt, ranking or recommendation data sources.

## Fixed practice mock

The authenticated /mock page runs outside the student navigation layout.
Server-only paper.ts sends prompts and options to the client. The same-origin
API returns review explanations only after the private database attempt
closes. A dashboard link works without an exam selection. This independent
practice paper has no association with verified exam configurations.
