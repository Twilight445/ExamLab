# Decision record

| Status | Decision | Reason |
| --- | --- | --- |
| Implemented | Private pnpm workspace with apps/* and packages/* | One checkout and dependency workflow for a solo founder |
| Implemented | Single root AGENTS.md | Keep project rules discoverable in one place |
| Approved direction | Next.js App Router, strict TypeScript and Tailwind CSS | Keep UI and server entry points in one deployable web app |
| Approved direction | Modular monolith with shared types, core rules and Zod validation | Reuse business rules across clients without separate services |
| Approved direction | Supabase PostgreSQL, Auth and Storage with RLS | Centralize identity and data access controls |
| Deferred | React Native with Expo, Razorpay and Google Play Billing | Outside MVP scope |

Node.js 24 and pnpm 11.25.0 are the initial local baseline. Revisit compatibility
when scaffolding. The database model, API operations and delivery order are
proposals. Record material changes here with rationale and approval status.
