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
| Authenticated student | Above plus own profile, update names and locale, select verified targets, read published prompts and options |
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

## Student accounts and sessions

Require explicit infrastructure or repository owner approval before using the
bootstrap transaction above. Never promote the first registration. Grant and
revoke roles in private.user_roles and confirm the audit event. All five staff
roles can access the boolean staff probe. Support gains no student records.
Check fresh roles for every restricted request and enforce resource-specific
rules in the database, including assignment checks for translators.

Account writes require JSON and an exact Origin match to APP_ORIGIN. Keep
reverse proxies from rewriting untrusted origins. Return destinations are allowlisted
student paths or /dashboard/exams followed by one or two lowercase slugs.
Queries, fragments and external destinations are rejected. Private responses use no-store. HTTPS
uses Secure cookies. Supabase SSR stores browser-readable cookies so XSS
can still compromise a session. Render names as text, avoid third-party
scripts, enforce HTTPS and test a restrictive CSP before launch. Never log
form bodies, URL fragments, cookies, tokens or raw Auth errors.

Email templates use SiteURL and TokenHash. A GET cannot consume a link.
Verification and recovery use separate provider OTP types, explicit POST
and a temporary in-memory client independent of any browser identity.
Confirmation requires a subsequent sign-in. Recovery verifies before updating
the password and explicitly requests global sign-out. An update failure may
consume the link. Request another link in that case. Normal logout revokes
only the current session. Other tabs reload via storage events. An issued
JWT can remain valid to direct Data API callers until expiry (local default
one hour), even after refresh access ends. Staff checks read current grants.

### Public launch gates

- Obtain reviewed Terms and Privacy Policy, define acknowledgment and retention,
  implement and test account deletion, export and privacy requests. No legal
  acceptance is collected today.
- Require MFA for staff before granting production access. MFA is pending.
- Validate SMTP delivery, domain authentication, redacted provider logs,
  incident response, rate limits and abuse monitoring. Local Auth limits
  repeated email requests to one per minute per destination. UI cooldowns
  are advisory. Generic messages reduce enumeration but timing can differ.
  Add trusted edge throttles per IP and account before launch. Server traffic
  can share one provider IP. Evaluate CAPTCHA if abuse warrants it.

## Student exam preferences

Each dashboard page verifies the session independently. The target handler
requires a confirmed user and derives the owner from getUser(). Only the
exam UUID and desired selection are accepted as instructions. The server
checks available_targets() before writing. RLS independently restricts
ownership and new selections. Deletion matches both owner and exam.
The composite primary key prevents duplicates. Existing audit triggers
record mutations. There is no privileged client or new schema grant.

Keep profile records server-side. Only render the optional display name and
eligible exam information. Never share personalized responses between users.
The static family catalog conveys no access rights.

### Internal practice mock

The private table denies direct client reads and writes. The definer RPC
checks auth.uid() ownership even on direct calls and enforces database time.
The server grades finalized responses only. Anyone with repository access
can see the fixed key, and retakes follow full review. Never reuse this paper
for secure assessments. Rate limits and retention review precede public use.
