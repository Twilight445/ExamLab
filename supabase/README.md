# Local database workflow

Use Docker, Node 24 and pnpm 11.25.0 from the workspace root. The lockfile
pins Supabase CLI 3.8.0, which generates config.jsonc. Do not add a second
TOML configuration. Keep CLI state, keys and local environment files ignored.

```sh
pnpm install --frozen-lockfile
pnpm db:start
pnpm db:migrate
pnpm db:test
pnpm db:test-api
pnpm db:types
pnpm --filter web typecheck
pnpm db:stop
```

The local stack includes PostgreSQL 17, the Data API, gateway and metadata
service. Auth schema fixtures exercise database identity without starting a
login service. Storage, Studio, background services and live authentication
are excluded from db:start. Use auth:start below for account work. Docker must be able to download images. On the
original VFS cloud machine only, if the locally verified images still exist
under localhost/examlab, export SUPABASE_INTERNAL_IMAGE_REGISTRY=localhost/examlab
for CLI operations. Fresh machines should use the standard registry and an
overlay-backed Docker installation. Never publish local image tags.

CLI v3 defaults to local for these operations. Confirm the current checkout
and stack before any destructive command. Never pass remote flags, link a
hosted project or use production data. Initial startup applies timestamped
migrations and seed.sql. On a **disposable local stack only**, run
`pnpm db:reset` to destroy local data, replay migrations and reseed, then
repeat both test commands. Stop normally to retain local state.

Create changes with `pnpm exec supabase migration new meaningful_name`.
Review generated SQL, grants, definer paths, RLS and index coverage. Apply
pending migrations with db:migrate. Never rewrite migrations already shared
with other environments. Regenerate public types with db:types and inspect
the diff. The script uses a temporary file, validates the generated declaration
and formats it before replacing database.types.ts.

Seed entries are synthetic and exercise draft and published states. The
adapter excludes development_only rows. No production exam rules, user
accounts or passwords are seeded. Tests assume a clean local seed. SQL tests
use rollback-only identities and role changes. db:test-api checks anonymous
REST visibility against loopback port 54321 using the local publishable key when available.

## Web integration

The site runs without configuration. To use the optional client factories,
copy .env.example to apps/web/.env.local if that file does not already exist.
Use the local API origin http://127.0.0.1:54321 and only the publishable key
from the local CLI. The reduced stack omits Auth and may not emit a key.
Leave the web variables blank in that case. To exercise configured clients,
start the Auth stack with `pnpm auth:start` on a compatible
Docker host instead of db:start. Do not substitute a service key.
To display only public settings in a trusted terminal:

```sh
pnpm exec supabase status -o env | grep -E '^(API_URL|PUBLISHABLE_KEY)='
```

Map them to NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
Restart Next after changes. Public values are embedded at build time. Never
place privileged credentials there, even temporarily. See
[security](../docs/SECURITY.md) for initial administration and recovery.

## Student accounts

1. Stop a running reduced stack with `pnpm db:stop`. Run `pnpm auth:start`
   then `pnpm db:migrate` from the root. This adds GoTrue and Mailpit.
2. Set the two public values above and the server variable
   `APP_ORIGIN=http://127.0.0.1:3000` without a trailing slash. Use exactly
   this origin in the browser. Restart with `pnpm --filter web dev`.
3. Register a disposable local identity. Visit http://127.0.0.1:54324 for
   confirmation and recovery mail. Keep this inbox private. Confirm the links
   use the site origin with /auth/confirm or /reset-password and a fragment.
   Inspect /auth/v1/health on port 54321 if delivery fails. GoTrue must reach
   the Kong template server on the Docker network and read both templates.
4. In proxy-managed Docker environments exempt loopback and the internal
   supabase_kong_ExamLab hostname from the container proxy and ensure the
   wget health probe reaches loopback directly. Ensure both HTML files are
   readable by Kong. If a restored workspace gives these public templates
   mode 600 and Kong logs permission errors, run
   `chmod 644 supabase/templates/confirmation.html supabase/templates/recovery.html`
   and restart **local** GoTrue with `docker restart supabase_auth_ExamLab`.
   Never change permissions on keys or environment files.
   Container overrides can be lost when the stack restarts.

Before a hosted rollout set the HTTPS Site URL and matching APP_ORIGIN,
allowlist only the exact two callback paths on it, install both templates,
disable link rewriting, require email confirmation and recent authentication
for password changes, and match the local 12-character minimum, one-hour
link expiry and 60-second resend interval. Configure and test approved SMTP.
