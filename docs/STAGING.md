# Staging deployment and release gates

## Identity and evidence

Use the existing [protected preview](https://odisha-examlab-git-staging-twilight445s-projects.vercel.app).
The handover identifies [Vercel project odisha-examlab](https://vercel.com/twilight445s-projects/odisha-examlab)
(`prj_YyWKebQVbNwmD80Bv2K85NCXKunV`, team twilight445s-projects, root
apps/web, Next.js, pnpm) and [Supabase staging](https://supabase.com/dashboard/project/ktzqmhrsxezvidvemxzj)
(`ktzqmhrsxezvidvemxzj`, Mumbai, PostgreSQL 17). Do not create replacements.

The handover reports a READY direct upload including uncommitted Task 06
sources and six migrations without seed data. GitHub main at handover ends
at 3c390d1. There is no verified commit-to-deployment mapping. Record the
Vercel deployment ID and compare its source with the reviewed workspace
before enabling Git integration. Obtain approval before pushing or releasing.

The independent external check received HTTP 302 to Vercel SSO on /,
/login and /dashboard. Supabase Auth health required an API key. Management
access was unavailable. Hosted schema, deployment settings and end-to-end
behavior remain unconfirmed. An HTTP 200 alone can contain a streamed login
redirect. Verify the final URL and signed-in content.

## Read-only database reconciliation

Run [staging-review.sql](../supabase/staging-review.sql) in the verified
project's SQL editor with trusted access. It reads catalog metadata and
migration history only. The same query returned this local baseline.

| Local version | Name | Statements |
| --- | --- | ---: |
| 20261225000100 | identity | 29 |
| 20261225000200 | catalog | 32 |
| 20261225000300 | pattern_integrity | 9 |
| 20261225000400 | questions | 20 |
| 20261225000500 | access | 14 |
| 20261225000600 | accounts | 16 |

Compare order and actual DDL, including policies, grants, functions and
triggers. Connector timestamps and statement grouping can differ. Matching
counts alone do not prove parity. Record the hosted version corresponding
to each file and investigate discrepancies before any migration. Do not
repair history, replay SQL, reset staging or apply local seeds or pgTAP
fixtures to staging. Preserve backups before approved changes.

### Security Advisor review

- **rls_enabled_no_policy**. Locally all 19 public tables have policies.
  Seven private tables deliberately deny clients by default. They hold roles,
  user roles, sources, translation assignments, audit logs, answer keys and
  explanations. Both API roles lack private schema usage. Verify the actual
  hosted relation list and exposed schemas. Investigate any policyless public
  table individually. Do not add permissive policies to clear findings.
- **authenticated_security_definer_function_executable**. Locally seven
  public functions have empty search paths and authenticated execution.
  Anonymous execution is denied. ensure_profile, my_roles and save_account
  derive the caller from auth.uid(). available_targets checks identity and
  limits results to eligible exams. create_practice_draft, translate_draft
  and transition_question enforce editorial roles or translation assignments.
  Confirm hosted definitions, owners and effective grants match, including
  overloads. Review any extra callable function before accepting the warning.
  Keep the existing permissions pending that comparison.

## Hosted Auth checklist

Use Preview scope only. Confirm NEXT_PUBLIC_SUPABASE_URL is
`https://ktzqmhrsxezvidvemxzj.supabase.co` and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
belongs to that project. Never use service credentials. The exact APP_ORIGIN
and Supabase Site URL must both be
`https://odisha-examlab-git-staging-twilight445s-projects.vercel.app`.
Use the same alias for manual testing. Preview builds embed public settings.

Allow these exact callback addresses for staging.

- https://odisha-examlab-git-staging-twilight445s-projects.vercel.app/auth/confirm
- https://odisha-examlab-git-staging-twilight445s-projects.vercel.app/reset-password

Install the [confirmation](../supabase/templates/confirmation.html) and
[recovery](../supabase/templates/recovery.html) templates. Require email
confirmation, 12-character passwords and secure password changes. Set expiry
to 3600 seconds and resend to 60 seconds. Configure only an approved SMTP
sender with link rewriting disabled. Store SMTP credentials in Supabase.
Confirm sender domain authentication and provider delivery limits.

## Manual acceptance

1. Sign in to Vercel SSO first. Open mail links in the same authorized browser
   profile so SSO redirects do not lose the URL fragment. Never share link
   hashes, mail contents, cookies or protection bypass credentials.
2. Use an approved test inbox. Register, verify unconfirmed login fails,
   confirm the email, sign in, interrupt onboarding and resume. Save an
   optional display name and continue without targets.
3. Check the greeting and language after reload. Open My Exams, discovery,
   OSSSC and an inaccessible profile. Check empty states if no real targets
   exist. With a verified individual exam, add it, reload, confirm isolation
   with a second authorized tester and remove it. Do not manufacture content.
4. Verify logout across tabs, recovery email, password change, invalidated
   links and old password rejection. Check the student receives 403 from
   /api/staff/access while signed in. Record outcomes without personal data.
5. Keep SSO in place. Public release requires all hosted checks, a reviewed
   Vercel plan suitable for commercial use, reviewed legal documents,
   staff MFA, privacy workflows, abuse controls, verified content, recovery
   procedures and explicit owner approval.

The local practice mock requires migration 20261225000700 after reconciling
the six hosted versions. Keep the paper internal pending human review.

Apply 20261225000800 after 20261225000700 for dashboard history.
Check that a fresh account has no scores and a retake preserves the prior score.
