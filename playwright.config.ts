import { defineConfig } from "@playwright/test";

/**
 * Two projects:
 *  - smoke:       the main flows (npm run test:e2e). Runs in CI after the build.
 *  - screenshots: captures docs/screenshots/*.png at phone size (npm run screenshots).
 *
 * Both run against a production build on port 3100 so Next's prerendering
 * is exercised too. `npm run build` first.
 */
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    // The full Chromium build (npx playwright install chromium), not the headless shell.
    channel: "chromium",
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "smoke", testMatch: /smoke\.spec\.ts/ },
    // No cold-open splash in the screenshots: reduced motion zeroes it.
    { name: "screenshots", testMatch: /screenshots\.spec\.ts/, use: { contextOptions: { reducedMotion: "reduce" } } },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
