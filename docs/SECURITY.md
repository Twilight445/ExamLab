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

## Phase 1.3 database boundary

Only public is exposed through the local Data API. Application grants are
explicit. RLS additionally filters each request. Private tables use RLS
without client policies, with no API schema usage. Table owners and BYPASSRLS
roles are trusted operations contexts. Never distribute their credentials.
No frontend role comes from raw user metadata.

| Caller | Permitted data and operations |
| --- | --- |
| Anonymous | Published authorities, families and exams through published ancestors |
| Authenticated student | Above plus own profile, update name/locale, add/remove own visible target exams, read published prompts and options |
| Support | Student access only |
| Editor | Editorial reads, practice draft creation and submission |
| Subject expert | Editorial reads, return for changes or verify |
| Translator | Assigned draft read, assigned locale translation only |
| Admin | Editorial reads, draft creation, translations, verification, publication and archival |
| Trusted DB operator | Role grants, translation assignments, evidence, official imports, configuration, restricted audit review |

Staff inherit authenticated access. Editorial reads include taxonomy, rules
and drafts. No client role can read private answer rows or write role grants.
Raw DML is denied for editorial content. Restrict disclosure in prompts through
manual review. Published prompts are practice material. Do not publish embargoed
exam items through this channel. A future scoring operation must load private
keys internally and check identity, attempt ownership, deadline and release
policy before returning a permitted result. No release endpoint exists.

Security-definer routines use a fixed empty search path and qualified tables.
Role checks query private assignments without recursive policies. Mutation RPCs
check roles before touching rows. Review function execution grants, view
security and relationship expansion with each migration. Do not expose private
as an API schema or add owner-privileged views over protected data.

### Bootstrap and operations

The owner verifies the intended person's Auth identity and UUID out of band.
Use a trusted database administrative session with a second review of the
target project and UUID. Bind the verified UUID to the psql variable user_id.
Execute this transaction only in the intended environment.

```sql
begin;
insert into private.user_roles(user_id,role_name)
values (:'user_id'::uuid,'admin');
select entity_id,action,occurred_at from private.audit_logs
where entity='user_roles' and entity_id=:'user_id'::uuid
and metadata->>'role'='admin' order by occurred_at desc limit 1;
-- Commit after reviewing the result. Otherwise roll back.
```

Subsequent grants and revocations require trusted operator approval. The admin
application role cannot bootstrap another admin through client requests.
Correlate owner operations with a restricted operator log. Direct SQL sessions
without a JWT have a null actor. Do not create fake Auth identities in production.

Audit role changes, translation assignments, taxonomy, exam configuration,
question content, protected answer changes and publication transitions.
Only allowlisted identifiers, statuses and language or role metadata belong
in audit events. Restrict log retention and backup access. Never log RPC bodies,
session values, authorization headers or database secrets.

### Recovery before a live rollout

Use encrypted, access-controlled backups including Auth and private schemas.
Test restore on an isolated instance, checking profile linkage, migration
history, role grants, RLS, answer isolation and audit integrity. Back up Storage
objects separately when introduced. Agree recovery objectives and retention
before launch. Prefer reviewed forward fixes. Never use local reset for
production recovery.
