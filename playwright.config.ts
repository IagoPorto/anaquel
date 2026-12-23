import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests run the built app (`npm run build` first) against a fresh library
 * of placeholder books, made by `npm run seed` in a temporary folder.
 */
const root = process.env.ANAQUEL_E2E_DIR ?? fs.mkdtempSync(path.join(os.tmpdir(), "anaquel-e2e-"));
process.env.ANAQUEL_E2E_DIR = root;
const port = 4398;

export default defineConfig({
  testDir: "e2e",
  globalTeardown: "./e2e/teardown.ts",
  // The tests share one library, and one of them takes a book off the shelf.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `node scripts/seed.mjs "${path.join(root, "books")}" && node dist/server/entry.mjs`,
    url: `http://127.0.0.1:${port}/healthz`,
    reuseExistingServer: false,
    env: {
      HOST: "127.0.0.1",
      PORT: String(port),
      LIBRARY_DIR: path.join(root, "books"),
      DATA_DIR: path.join(root, "data"),
      ANAQUEL_USER: "",
      ANAQUEL_PASSWORD: "",
      SMTP_HOST: "",
      KINDLE_EMAILS: "",
    },
  },
});
