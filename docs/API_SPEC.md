# API planning

These proposed operations describe behavior only. No routes or contracts are live.
Prefer shared typed request and response schemas with server-side validation.

| Operation | Required behavior |
| --- | --- |
| Browse exams | Return published metadata only |
| Start test | Verify eligibility and return attempt ID, server deadline and sanitized prompts |
| Save response | Verify owner, open state and deadline. Reject stale writes |
| Submit test | Finalize atomically using server time and scoring. Return the same outcome on retry |
| Read results | Verify owner and enforce answer-release policy |
| Edit or import | Require editorial permission, validate each item and create drafts |
| Publish revision | Require review permission and record an audit event |

Proposed HTTP errors use 400 for invalid input, 401 for missing authentication,
403 for forbidden actions and 409 for conflicting state. Return a stable error
code and safe message. Never serialize database records or internal exceptions directly.

## Phase 1.3 implemented database surface

There are no new Next.js endpoints. The local Supabase Data API exposes
public schema objects subject to grants and RLS. Anonymous catalog clients
can select published exam_authorities, exam_families and exams. Authenticated
users can read their profile, update display_name and locale, manage their
own user_target_exams, and read published prompt rows. Private material has
no REST endpoint. Never request a key in an embedded relationship.

Database mutation RPCs use caller identity. See the generated Database type
for argument names. All operations run transactionally.

| Function | Inputs | Result and authorization |
| --- | --- | --- |
| create_practice_draft | Practice provenance, difficulty, topic UUID, locale, stem, ordered option texts, one-based correct position and optional explanation | Editor or admin receives the revision UUID |
| translate_draft | Version UUID, assigned locale, stem and ordered options | Assigned translator or admin replaces a draft translation atomically |
| transition_question | Version UUID and desired state | Editor submits, expert returns or verifies, admin can also publish and archive |

Only trusted editorial callers may submit answers. No function returns keys.
A forbidden operation produces SQLSTATE 42501. Handle database errors at the
server boundary with safe messages. Do not return raw SQL errors or payloads.
The optional exam repository distinguishes a missing slug (undefined) from
an unavailable query (error). It is not enabled on the public routes.
