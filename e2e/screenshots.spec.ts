import { test, type Page } from "@playwright/test";
import { freshDemo } from "./helpers";

/**
 * Captures docs/screenshots/<name>.png for the README at 390x844 (2x).
 * Not a test of behaviour; run with `npm run screenshots`.
 */
const SHOTS: { name: string; path: string; prepare?: (page: Page) => Promise<void> }[] = [
  { name: "people", path: "/" },
  { name: "profile", path: "/people/p_jake" },
  { name: "capture", path: "/capture" },
  { name: "nudge", path: "/people/p_jake/nudge" },
  { name: "map", path: "/map", prepare: (p) => p.waitForTimeout(1500) },
  { name: "timeline", path: "/timeline", prepare: (p) => p.getByRole("radio", { name: "Month" }).click() },
  { name: "network", path: "/network" },
  { name: "intro", path: "/intro/p_priya/p_marcus" },
  { name: "recap", path: "/recap" },
  { name: "gather", path: "/gather" },
  { name: "add-me", path: "/add-me" },
  { name: "add-public", path: "/add/abe" },
  { name: "privacy", path: "/privacy" },
  { name: "reminders", path: "/settings/reminders" },
  { name: "mixer", path: "/mixer" },
  { name: "welcome", path: "/", prepare: async (p) => {
      await p.getByRole("button", { name: "Settings and demo menu" }).click();
      await p.getByRole("button", { name: "Replay intro and sign-in" }).click();
    } },
  { name: "login", path: "/", prepare: async (p) => {
      await p.getByRole("button", { name: "Settings and demo menu" }).click();
      await p.getByRole("button", { name: "Replay intro and sign-in" }).click();
      await p.getByRole("button", { name: "Skip" }).click();
    } },
];

for (const shot of SHOTS) {
  test(`screenshot ${shot.name}`, async ({ page }) => {
    await freshDemo(page);
    await page.goto(shot.path);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(400); // fonts + skeleton → content
    await shot.prepare?.(page);
    await page.screenshot({ path: `docs/screenshots/${shot.name}.png`, fullPage: false });
  });
}
