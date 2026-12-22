import { defineConfig, devices } from "@playwright/test";

/** Tests run against the built site in out/, the same files that go live. */
export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: "http://localhost:4173", channel: process.env.PW_CHANNEL },
  webServer: { command: "serve out -l 4173", port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"] },
  ],
});
