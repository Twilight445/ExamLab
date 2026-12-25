import { defineConfig } from "@playwright/test";
const baseURL = "http://localhost:3000";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "pnpm dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
