import { test, expect, type Page } from "@playwright/test";
async function fits(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
}
for (const width of [360, 390, 768, 1024, 1440]) {
  test("Public and guest layouts " + width, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await expect(page.locator("article")).toHaveCount(4);
    await fits(page);
    await page.screenshot({
      caret: "initial",
      path: info.outputPath("home.png"),
      fullPage: true,
    });
    await page.getByRole("link", { name: "How it works" }).click();
    await expect(page).toHaveURL(/#workflow$/);
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    if (width < 1024) {
      await menu.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await menu.click();
    }
    await expect(
      page.getByRole("link", { name: "Home", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await page.getByRole("link", { name: "Exams", exact: true }).click();
    await expect(page.getByRole("searchbox")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await fits(page);
    if (width < 1024) await menu.click();
    await page.getByRole("button", { name: "Dark theme" }).click();
    await page
      .getByRole("combobox", { name: "Language" })
      .selectOption("or-IN");
    await expect(page.locator("html")).toHaveAttribute("lang", "or-IN");
    await expect(page.locator("html")).toHaveClass("dark");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "ପରୀକ୍ଷା ଖୋଜନ୍ତୁ",
    );
    await fits(page);
    await page.screenshot({
      caret: "initial",
      path: info.outputPath("odia.png"),
      fullPage: true,
    });
    await page.goto("/dashboard");
    await expect(page.locator("html")).toHaveAttribute("lang", "or-IN");
    await fits(page);
    await page.screenshot({
      caret: "initial",
      path: info.outputPath("shell.png"),
    });
    await expect(page).toHaveURL(/login\?next=\/dashboard$/);
    await expect(page.locator("main h1")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test("Search, filter, history and detail navigation", async ({ page }) => {
  await page.goto("/exams");
  await expect(
    page.getByRole("button", { name: "System theme" }),
  ).toHaveAttribute("aria-pressed", "true");
  const search = page.getByRole("searchbox");
  await search.pressSequentially("  aSo");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "OAVS" }).click();
  await expect(page.getByText("No exams match these filters.")).toBeVisible();
  await page.getByText("Clear filters").click();
  await expect(cards).toHaveCount(4);
  for (const name of ["OPSC", "OSSC", "OSSSC", "OAVS"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(cards).toHaveCount(1);
    await cards.getByRole("link").click();
    await expect(page.getByText(/pending verification/)).toBeVisible();
    await expect(
      page.locator('header a[aria-current="location"]'),
    ).toBeVisible();
    await page.goBack();
    await expect(cards).toHaveCount(1);
  }
  await page.getByRole("button", { name: "All", exact: true }).click();
  await search.fill("ସାମାଜିକ");
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(search).toHaveValue("ସାମାଜିକ");
  await cards.getByRole("link").click();
  await page.getByText("View all exams").click();
  await expect(cards).toHaveCount(4);
});
test("All public link destinations and missing exam", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const links = await page
    .locator("a")
    .evaluateAll((anchors) =>
      anchors.map((a) => (a as HTMLAnchorElement).href),
    );
  for (const href of new Set(links)) {
    const url = new URL(href);
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
    if (url.hash)
      expect(await response.text()).toContain('id="' + url.hash.slice(1) + '"');
  }
  const response = await page.goto("/exams/unknown");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("Page not found")).toBeVisible();
});

test("Keyboard, account navigation and language retention", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.getByRole("link", { name: "Register", exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("Create your account");
  await page.getByRole("link", { name: "Exams", exact: true }).click();
  await page.getByRole("searchbox").fill("CGL");
  await expect(page).toHaveURL(/q=CGL/);
  await page.getByRole("combobox").selectOption("or-IN");
  await expect(page.locator("html")).toHaveAttribute("lang", "or-IN");
  await expect(page.getByRole("searchbox")).toHaveValue("CGL");
  await page.getByRole("combobox").selectOption("en-IN");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-IN");
  await page.getByRole("link", { name: "Content integrity" }).click();
  await expect(page.locator("#integrity")).toBeVisible();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/login\?next=\/dashboard$/);
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL("/");
});
