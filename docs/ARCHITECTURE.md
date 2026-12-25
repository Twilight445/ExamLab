# Architecture

Approved direction: a modular monolith with one Next.js App Router application
and a shared Supabase backend. No runtime modules exist today.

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
