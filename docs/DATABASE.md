# Database plan

Supabase PostgreSQL is approved. No schema, policies or migrations exist.

## Proposed model

- Link a student profile to an Auth identity. Keep editorial privileges under
  server control, separate from student-editable fields.
- Version exam patterns, sections and scoring rules. Link questions to immutable
  revisions with translations, provenance and review state. Restrict answer
  material separately from student-readable prompts.
- Bind attempts to their owner, rule snapshot, ordered revisions and server
  deadline. Uniquely identify each response within its attempt. Finalize once
  in a transaction. Later edits must never change historical results.

Commit schema, grants, storage policies and RLS changes through reviewed
migrations in supabase/migrations. Test fresh application, upgrades, denied
access and rollback or recovery plans before release. Require approval for
destructive changes. See [security](SECURITY.md).
