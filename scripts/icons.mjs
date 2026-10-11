/**
 * Renders public/icons/icon.svg to the PNG sizes the manifest needs.
 * Run: npm run icons   (needs Playwright's Chromium: npx playwright install chromium)
 */
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const svg = await readFile(new URL("../public/icons/icon.svg", import.meta.url), "utf8");
const targets = [
  { file: "icon-192.png", size: 192, pad: 0 },
  { file: "icon-512.png", size: 512, pad: 0 },
  { file: "apple-touch-icon.png", size: 180, pad: 0 },
  // Maskable icons get cropped to a circle/squircle: keep the artwork in the safe zone.
  { file: "icon-maskable-512.png", size: 512, pad: 0.1 },
];

const browser = await chromium.launch({ channel: "chromium" });
const page = await browser.newPage();
for (const t of targets) {
  const inner = Math.round(t.size * (1 - 2 * t.pad));
  await page.setViewportSize({ width: t.size, height: t.size });
  await page.setContent(
    `<body style="margin:0;background:#0B7A6B;display:grid;place-items:center;width:${t.size}px;height:${t.size}px">
       <div style="width:${inner}px;height:${inner}px">${svg.replace(/width="512" height="512"/, 'width="100%" height="100%"')}</div>
     </body>`,
  );
  const png = await page.screenshot({ omitBackground: false, clip: { x: 0, y: 0, width: t.size, height: t.size } });
  await writeFile(new URL(`../public/icons/${t.file}`, import.meta.url), png);
  console.log(`wrote public/icons/${t.file}`);
}
await browser.close();
