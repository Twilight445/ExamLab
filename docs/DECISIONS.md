# Decision record

| Status | Decision | Reason |
| --- | --- | --- |
| Implemented | Private pnpm workspace with apps/* and packages/* | One checkout and dependency workflow for a solo founder |
| Implemented | Single root AGENTS.md | Keep project rules discoverable in one place |
| Approved direction | Next.js App Router, strict TypeScript and Tailwind CSS | Keep UI and server entry points in one deployable web app |
| Approved direction | Modular monolith with shared types, core rules and Zod validation | Reuse business rules across clients without separate services |
| Approved direction | Supabase PostgreSQL, Auth and Storage with RLS | Centralize identity and data access controls |
| Deferred | React Native with Expo, Razorpay and Google Play Billing | Outside MVP scope |

Node.js 24 and pnpm 11.25.0 are the initial local baseline. Compatibility checked
during Task 02. The database model, API operations and delivery order are
proposals. Record material changes here with rationale and approval status.

## Task 02 · implemented

Next.js 16 and React 19 use Tailwind 4, strict TypeScript and pnpm's shared
lockfile. Use native form controls and local shadcn-style Radix compositions
for overlays and tabs. Sonner handles notifications. next-themes initializes
the document class before hydration and persists system, light or dark selection.
Playwright covers real browser interactions without a separate DOM emulator.
Keep ESLint 9 until Next's React, import and accessibility plugins support 10.

## Task 04 · local database

- Adopt the pinned CLI v3 JSONC format and restrict Data API schemas to public.
  Keep Auth-linked identities, server-managed roles and private keys separate.
- Use ordered relational option identities and language-specific text so a
  translation cannot create a separate key. Restrict publication to complete,
  reviewed revisions. Score and release only in a future trusted service.
- Use PostgreSQL numeric(12,4) for marks. Store declared rule totals to compare
  against section aggregates during verification.
- Keep the public catalog static until approved content and connectivity are
  verified. Generate types from public only. No privileged web client.
- Start database-related services only. No live login, Storage workflow,
  production service, assessment or attempt implementation in this phase.

## Task 05 · student identity

Use Supabase Auth and the existing SSR SDK with a request-scoped client.
Use same-origin route handlers for browser writes, server-verified users for
authorization and caller-scoped SQL for fresh roles. Keep OTP hashes in
fragments to avoid server URL logs and require explicit confirmation so mail
scanners cannot consume links by prefetching. A reload after fragment removal
requires reopening the email. No OAuth, phone OTP or WhatsApp integration.
These remain optional future work. No additional runtime packages.
