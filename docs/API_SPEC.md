# API planning

These proposed operations describe behavior only. See implemented surfaces below.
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

The local Supabase Data API exposes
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

## Phase 1.4 Next.js routes

Guest pages include /register, /login, /verify-email and /forgot-password.
The /auth/confirm and /reset-password pages read a fragment into memory,
clear it and require explicit submission. Private pages include /profile,
/settings, /onboarding and /dashboard.

POST JSON to /api/account/{operation} with the exact configured Origin.
Responses contain a localized message key and optional fixed internal next
path. Expect 400 for validation, 401 for failed login or expired identity,
403 for invalid origin or media type and 503 for unavailable services.

| Operation | Accepted input |
| --- | --- |
| register, login | email, password, registration name or login next |
| forgot, resend | email |
| confirm, reset | token hash in token, plus new password for reset |
| basic, targets, finish | display and locale, target UUID array, or completion respectively. Optional next |
| settings | name, display, locale, targets |
| recover, logout | Current session only, empty object |

GET /api/staff/access returns only allowed. Anonymous callers receive 401,
students 403 and current staff 200. Role lookup failure returns 503.
No application endpoint assigns roles.

## Phase 1.5 authenticated student routes

| Path | Purpose |
| --- | --- |
| /dashboard | Greeting, selected targets and preparation links |
| /dashboard/exams | My Exams and eligible choices |
| /dashboard/discover | Provisional catalog within the student shell |
| /dashboard/exams/[slug] | Family overview and verified individual choices |
| /dashboard/exams/[slug]/[examSlug] | Eligible exam in that family, including selection state |

Unknown and inaccessible profiles share the not-found page. Catalog entries
alone are never selectable. A family can have zero eligible exams.

POST /api/student/targets with application/json, the configured Origin and
`{ "examId": "<uuid>", "selected": true }`. Set selected to false to remove.
Both operations accept only currently eligible exams and return `{ "ok": true }`
on success, including an already satisfied request. Errors return ok=false.

| Status | Meaning |
| --- | --- |
| 400 | Invalid UUID, JSON or selection flag |
| 401 | Missing or expired session |
| 403 | Origin, media type or database permission rejected |
| 404 | Exam unavailable to this caller |
| 503 | Configuration, lookup or persistence failure |

## Practice mock

Signed-in same-origin JSON POST /api/mock accepts op read (latest or {}),
start (create or resume), save (id, item 0–19, choice 0–3 or null, flagged
boolean) or submit (id). Responses contain owner state and seconds remaining.
Only finalized attempts include result.score and result.review. The UI
shows the latest attempt. A retake starts with blank responses.
