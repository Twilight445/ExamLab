import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
const origin = "http://127.0.0.1:3000";
const mail = "http://127.0.0.1:54324/api/v1/";
test.skip(
  process.env.LOCAL_AUTH_TESTS !== "1",
  "Requires local Supabase Auth, Mailpit and disposable database",
);

async function emailLink(address: string, path: string) {
  let link = "";
  await expect
    .poll(
      async () => {
        const { messages } = await (await fetch(mail + "messages")).json();
        for (const item of messages) {
          if (item.To[0].Address !== address) continue;
          const { HTML } = await (
            await fetch(mail + "message/" + item.ID)
          ).json();
          const href = HTML.match(/href="([^"]+)"/)?.[1];
          if (href?.startsWith(origin + path + "#token_hash=")) {
            link = href;
            return true;
          }
        }
        return false;
      },
      { timeout: 15000 },
    )
    .toBe(true);
  return link;
}
function localSql(statement: string) {
  return execFileSync(
    "docker",
    [
      "exec",
      "-i",
      "supabase_db_ExamLab",
      "psql",
      "-U",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
      "-At",
    ],
    { input: statement, encoding: "utf8" },
  ).trim();
}
const submit = (page: Page) =>
  page.locator("main button[type=submit]").first().click();
test("same-origin, guest boundaries and invalid requests", async ({
  request,
  page,
}) => {
  for (const path of [
    "profile",
    "settings",
    "onboarding",
    "mock",
    "dashboard",
    "dashboard/exams",
    "dashboard/discover",
    "dashboard/exams/opsc-aso",
    "dashboard/exams/osssc-recruitment/demo-a",
  ]) {
    await page.goto("/" + path);
    await expect(page).toHaveURL(origin + "/login?next=/" + path);
  }
  expect((await request.get("/api/staff/access")).status()).toBe(401);
  expect(
    (
      await request.post("/api/student/targets", {
        headers: { Origin: origin },
        data: { examId: crypto.randomUUID(), selected: true },
      })
    ).status(),
  ).toBe(401);
  const post = (op: string, data: object, from = origin) =>
    request.post("/api/account/" + op, { headers: { Origin: from }, data });
  expect((await post("settings", {})).status()).toBe(401);
  expect((await post("logout", {}, "https://example.invalid")).status()).toBe(
    403,
  );
  expect((await post("register", { email: "bad" })).status()).toBe(400);
  expect((await post("confirm", { token: "bad" })).status()).toBe(400);
  expect(
    (
      await post("reset", {
        token: crypto.randomUUID(),
        password: crypto.randomUUID(),
      })
    ).status(),
  ).toBe(400);
  await page.goto("/auth/confirm");
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "invalid",
  );
});
test("Mailpit signup, profile, permissions, logout and recovery", async ({
  page,
  context,
}, info) => {
  test.setTimeout(120000);
  const email = crypto.randomUUID() + "@example.invalid",
    password = crypto.randomUUID(),
    replacement = crypto.randomUUID();
  const post = (op: string, data: object) =>
    context.request.post("/api/account/" + op, {
      headers: { Origin: origin },
      data,
    });
  const access = async () =>
    (await context.request.get("/api/staff/access")).status();
  async function login(secret: string) {
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(secret);
    await submit(page);
  }
  await page.goto("/register");
  await page.setViewportSize({ width: 360, height: 830 });
  await expect(page.locator("main button[type=submit]")).toBeEnabled();
  await page.screenshot({
    caret: "initial",
    path: info.outputPath("register.png"),
  });
  await page.locator("#name").fill("Synthetic Student");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.locator("#password")).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await submit(page);
  await expect(page).toHaveURL(/verify-email$/);
  const oldLink = await emailLink(email, "/auth/confirm");
  localSql(
    "update auth.users set confirmation_sent_at=now()-interval '2 hours' where email='" +
      email +
      "'",
  );
  expect(
    (await post("confirm", { token: oldLink.split("=")[1] })).status(),
  ).toBe(400);
  await page.locator("#email").fill(email);
  await submit(page);
  await expect(page.locator("main button[type=submit]")).toBeDisabled();
  await expect(page.locator("main [role=status]")).toBeVisible();
  const confirmation = await emailLink(email, "/auth/confirm");
  expect(confirmation !== oldLink).toBe(true);
  expect((await post("login", { email, password })).status()).toBe(401);
  await page.goto(confirmation);
  await expect.poll(() => new URL(page.url()).hash.length).toBe(0);
  await submit(page);
  await expect(page.getByRole("status").first()).toContainText(
    "Email verified",
  );
  expect(
    (await post("confirm", { token: confirmation.split("=")[1] })).status(),
  ).toBe(400);
  expect(
    (
      await post("register", {
        email,
        password,
        name: "Duplicate",
        role: "admin",
      })
    ).status(),
  ).toBe(200);
  await page.goto("/login?next=//example.invalid");
  await login(crypto.randomUUID());
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "Check your email",
  );
  await login(password);
  await expect(page).toHaveURL(/onboarding\?next=\/dashboard$/);
  await page.locator("#display").fill("Reader");
  await submit(page);
  await expect(page.getByText(/No verified exams/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/No verified exams/)).toBeVisible();
  await submit(page);
  await expect(
    page.getByRole("heading", { name: "Preferences saved" }),
  ).toBeVisible();
  await submit(page);
  await expect(page).toHaveURL(/dashboard$/);
  expect(await access()).toBe(403);
  await expect(page.locator("main h1")).toHaveText("Welcome, Reader");
  await expect(
    page.getByText("Complete a mock to see your score here."),
  ).toBeVisible();
  await page.goto("/mock");
  const clickMock = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await clickMock("Start mock");
  await page.getByLabel("Mahanadi").check();
  await clickMock("Flag for review");
  await expect(page.getByText("Remove flag")).toBeVisible();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Mahanadi")).toBeChecked();
  await clickMock("Submit mock");
  await clickMock("Confirm submission");
  await expect(page.getByText("Score 1/20")).toBeVisible();
  await expect(page.getByText("Correct answer: Mahanadi")).toBeVisible();
  await clickMock("Retake mock");
  await expect(page.getByLabel("Mahanadi")).not.toBeChecked();
  await page.goto("/dashboard");
  await expect(
    page.getByRole("region", { name: "Recent mock scores" }).getByText("1/20"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Manage exams" }).click();
  await expect(page).toHaveURL(origin + "/dashboard/exams");
  await expect(page.getByText(/No verified exams/)).toBeVisible();
  await page
    .locator("main")
    .getByRole("link", { name: "Explore exams" })
    .click();
  await expect(page.locator("main article")).toHaveCount(4);
  await page
    .locator('main a[href="/dashboard/exams/osssc-recruitment"]')
    .click();
  await expect(page.locator("main h1")).toHaveText("OSSSC Recruitment");
  await expect(page.getByText(/Multiple recruitment exams/)).toBeVisible();
  await expect(page.locator("main button")).toHaveCount(0);
  await page.goto("/dashboard/exams/osssc-recruitment/demo-a");
  await expect(page.getByText("Page not found")).toBeVisible();
  const changeTarget = async (data: object, from = origin) =>
    (
      await context.request.post("/api/student/targets", {
        headers: { Origin: from },
        data,
      })
    ).status();
  expect(await changeTarget({ examId: "bad", selected: true })).toBe(400);
  const demo = {
    examId: "20000000-0000-4000-8000-000000000001",
    selected: true,
  };
  expect(await changeTarget(demo, "https://example.invalid")).toBe(403);
  expect(await changeTarget(demo)).toBe(404);
  await page.goto("/dashboard");
  await expect(page.getByText(/No verified exams/)).toBeVisible();
  const uid = localSql("select id from auth.users where email='" + email + "'");
  expect(uid).toMatch(/^[0-9a-f-]{36}$/);
  try {
    localSql(
      "insert into private.user_roles(user_id,role_name) values('" +
        uid +
        "','editor')",
    );
    expect(await access()).toBe(200);
  } finally {
    localSql(
      "delete from private.user_roles where user_id='" +
        uid +
        "' and role_name='editor'",
    );
  }
  expect(await access()).toBe(403);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
    if (width >= 1024) {
      const button = page.getByRole("button", { name: "Toggle sidebar" });
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await button.click();
      await expect(page.locator("aside a[aria-current]")).toBeVisible();
    } else {
      await expect(page.locator(".bottom-nav a[aria-current]")).toBeVisible();
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      await expect(
        page.getByRole("dialog").getByText("Saved questions"),
      ).toBeVisible();
      await page.keyboard.press("Escape");
    }
  }
  await page.getByRole("button", { name: "Profile" }).click();
  await page.getByRole("menuitem", { name: "Profile" }).click();
  await expect(page.getByText("Reader")).toBeVisible();
  await page.goto("/settings");
  expect(
    (await post("settings", { name: " ", locale: "en-IN" })).status(),
  ).toBe(400);
  await page.locator("#display").fill("Updated");
  await page.locator("#locale").selectOption("or-IN");
  await submit(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "or-IN");
  await expect(page.locator("#display")).toHaveValue("Updated");
  await page.locator("#locale").selectOption("en-IN");
  await submit(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-IN");
  const second = await context.newPage();
  await second.goto("/profile");
  await expect(second.getByText("Updated")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(origin + "/");
  await expect(second).toHaveURL(/login\?next=\/profile/);
  await second.close();
  await page.goto("/forgot-password");
  await page.locator("#email").fill(email);
  await submit(page);
  await expect(page.getByRole("status").first()).toContainText("eligible");
  const stale = await emailLink(email, "/reset-password");
  localSql(
    "update auth.users set recovery_sent_at=now()-interval '2 hours' where email='" +
      email +
      "'",
  );
  expect(
    (
      await post("reset", { token: stale.split("=")[1], password: replacement })
    ).status(),
  ).toBe(400);
  expect((await post("forgot", { email })).status()).toBe(200);
  const recovery = await emailLink(email, "/reset-password");
  expect(recovery !== stale).toBe(true);
  await page.goto(recovery);
  await page.locator("#password").fill(replacement);
  await submit(page);
  await expect(page.getByRole("status").first()).toContainText(
    "Password updated",
  );
  expect(
    (await post("reset", { password, token: recovery.split("=")[1] })).status(),
  ).toBe(400);
  expect((await post("login", { email, password })).status()).toBe(401);
  await page.goto("/settings");
  await login(replacement);
  await expect(page).toHaveURL(origin + "/settings");
  // Advance just the SDK expiry hint, keeping the provider's signed JWT intact.
  const chunks = async () =>
    (await context.cookies())
      .filter((c) => /-auth-token(\.\d+)?$/.test(c.name))
      .sort((a, b) => a.name.localeCompare(b.name));
  const parts = await chunks();
  if (!parts.length) throw new Error("Missing session");
  const encoded = parts.map((c) => c.value).join("");
  const value = JSON.parse(
    Buffer.from(encoded.slice(7), "base64url").toString(),
  );
  value.expires_at = 1;
  const expired =
    "base64-" + Buffer.from(JSON.stringify(value)).toString("base64url");
  let start = 0;
  await context.addCookies(
    parts.map((c) => {
      const value = expired.slice(start, start + c.value.length);
      start += c.value.length;
      return { ...c, value };
    }),
  );
  await page.goto("/register");
  await expect(page).toHaveURL(origin + "/dashboard");
  const refreshed = (await chunks()).map((c) => c.value).join("");
  expect(Boolean(refreshed) && refreshed !== expired).toBe(true);
  localSql("delete from auth.sessions where user_id='" + uid + "'");
  await page.goto("/profile");
  await expect(page).toHaveURL(/login\?next=\/profile/);
});
