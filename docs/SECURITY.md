# Security requirements

These controls must be implemented and tested as each surface is added.

- Keep local values in ignored environment files and hosted secrets in managed
  environment variables. NEXT_PUBLIC_ values are public. Never include privileged
  keys there. Rotate leaked credentials immediately and investigate access.
- Validate sessions and permissions on the server for every protected action.
  Deny access by default with PostgreSQL RLS and Storage policies. Use the
  caller's identity for ordinary queries. Service-role access bypasses RLS.
- Keep drafts, student data and unreleased answers out of public queries,
  caches, logs and client payloads. Enforce timing, scoring and release on
  the server. Do not trust client roles, scores or clocks.
- Limit upload size and type, validate rows, rate-limit sensitive operations
  and audit editorial changes without logging secrets or unnecessary personal data.
- Before launch, test cross-account access and define retention, deletion,
  backup restoration and incident response procedures.
