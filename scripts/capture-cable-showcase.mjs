import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "scripts", "screenshots");
fs.mkdirSync(outDir, { recursive: true });

const base = process.env.BASE_URL || "http://localhost:3001";
const widths = [390, 768, 1440, 1920, 2560];

const browser = await chromium.launch();
for (const width of widths) {
  const page = await browser.newPage({
    viewport: { width, height: Math.min(1200, width) },
  });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const cable = page.locator(".cableShowcase");
  await cable.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);
  await page.screenshot({
    path: path.join(outDir, `cable-after-${width}.png`),
    fullPage: false,
  });
  const story = page.locator(".companyBand");
  await story.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(outDir, `story-after-${width}.png`),
    fullPage: false,
  });
  await page.close();
}
await browser.close();
console.log("Saved screenshots to", outDir);