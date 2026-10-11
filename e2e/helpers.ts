import type { Page } from "@playwright/test";

/** The localStorage key the local store persists under (src/services/local/repositories.ts). */
export const STORAGE_KEY = "recall.v1";

/**
 * Start every test from a fresh, seeded notebook with the welcome already
 * seen and no MOCK badges, so flows are deterministic. `seeded: false`
 * makes the store load the demo data on first open; the settings here
 * survive that seed (see LocalStore.freshSettings).
 */
export async function freshDemo(page: Page, settings: Record<string, unknown> = {}) {
  await page.addInitScript(
    ({ key, settings }) => {
      if (window.localStorage.getItem("__recall_e2e_init")) return;
      window.localStorage.setItem(
        key,
        JSON.stringify({ seeded: false, settings: { welcomeSeenAt: "2026-01-01T00:00:00.000Z", ...settings } }),
      );
      window.localStorage.setItem("__recall_e2e_init", "1");
    },
    { key: STORAGE_KEY, settings },
  );
}
