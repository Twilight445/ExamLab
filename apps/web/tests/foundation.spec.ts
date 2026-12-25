import { test, expect } from "@playwright/test";
for (const width of [360, 768, 1440]) {
  test("Theme, fonts and layout at " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).toHaveClass("dark");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.goto("/design-system");
    await expect(page.locator('p[lang="or-IN"]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() =>
        Array.from(document.fonts).some(
          (f) => f.family.includes("Oriya") && f.status === "loaded",
        ),
      ),
    ).toBe(true);
    for (const theme of ["light", "dark"]) {
      await page.getByRole("button", { name: theme + " theme" }).click();
      await page.reload();
      await expect(
        page.getByRole("button", { name: theme + " theme" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("html")).toHaveClass(theme);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.screenshot({
        path: test.info().outputPath(theme + ".png"),
        fullPage: true,
      });
    }
    expect(errors).toEqual([]);
  });
}
test("Keyboard tabs, dialog focus and controls", async ({ page }) => {
  await page.goto("/design-system");
  await page.getByRole("tab", { name: "Buttons" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Overlays" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel")).toBeFocused();
  await page.keyboard.press("Tab");
  const open = page.getByRole("button", { name: "Open dialog" });
  await expect(open).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  const toggle = page.getByRole("switch");
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toBeChecked();
  await page.getByRole("tab", { name: "Buttons" }).click();
  await page.getByText("Show toast").click();
  await expect(page.getByText("Sample saved")).toBeVisible();
});
