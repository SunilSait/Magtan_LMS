import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.pw.ts",
  workers: 1,
  timeout: 120000,
  expect: { timeout: 30000 },
  use: {
    baseURL: "http://127.0.0.1:3102",
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    },
  },
  webServer: {
    command:
      "npm run dev -- --host 127.0.0.1 --mode e2e --port 3102 --strictPort --bypass-lock",
    url: "http://127.0.0.1:3102",
    timeout: 120000,
  },
});
