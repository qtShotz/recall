/**
 * Reports, for every screen, how much taller its content is than the
 * 390x844 phone viewport (0 = fits without scrolling). Run against a
 * server on :3100 (npm run start -- -p 3100):  node scripts/measure-fit.mjs
 */
import { chromium } from "@playwright/test";

const ROUTES = [
  "/", "/people/p_jake", "/people/p_jake/nudge", "/capture", "/mixer", "/map", "/timeline", "/network",
  "/intro/p_priya/p_marcus", "/recap", "/gather", "/add-me", "/add/abe", "/privacy", "/settings/reminders",
  "/notifications",
];

const browser = await chromium.launch({ channel: "chromium" });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.addInitScript(() =>
  localStorage.setItem("recall.v1", JSON.stringify({ seeded: false, settings: { welcomeSeenAt: "2026-01-01T00:00:00.000Z" } })),
);
const rows = [];
for (const route of ROUTES) {
  await page.goto(`http://localhost:3100${route}`);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  rows.push(
    await page.evaluate((route) => {
      const scroller = document.querySelector("[data-phone-frame] > div");
      const overflowX = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      return { route, over: Math.max(0, scroller.scrollHeight - scroller.clientHeight), overflowX };
    }, route),
  );
}
console.table(rows);
await browser.close();
