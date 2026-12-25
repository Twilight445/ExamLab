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
