// Exercise only the disposable seeded local Data API with its public key.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const status = execFileSync("supabase", ["status", "-o", "env"], {
  encoding: "utf8",
});
const apikey = status.match(/^PUBLISHABLE_KEY="?(sb_publishable_[\w-]+)/m)?.[1];
// CLI omits the key for a local stack without GoTrue. Exercise anonymous RLS either way.
async function read(path, schema = "public") {
  return fetch("http://127.0.0.1:54321/rest/v1/" + path, {
    headers: { ...(apikey ? { apikey } : {}), "Accept-Profile": schema },
    redirect: "error",
  });
}
const visible = await read("exam_families?select=slug,exam_authorities(code)");
assert.equal(visible.status, 200);
assert.equal((await visible.json()).length, 3);
for (const name of [
  "profiles",
  "question_versions",
  "question_answer_keys",
  "question_explanations",
  "audit_logs",
  "user_roles",
]) {
  const response = await read(name + "?limit=0");
  assert.ok(
    [401, 403, 404].includes(response.status),
    name + " unexpected response " + response.status,
  );
}
assert.equal((await read("question_answer_keys", "private")).status, 406);
assert.ok(
  [400, 401, 403, 404].includes(
    (await read("question_options?select=*,question_answer_keys(*)")).status,
  ),
);
console.log("Anonymous catalog and protected API boundaries verified");
