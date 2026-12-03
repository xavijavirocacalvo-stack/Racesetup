// Genera los iconos PNG de la PWA y favicons a partir del SVG de marca (Playwright/Chromium).
// Uso: node scripts/generate-icons.mjs
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const mark = readFileSync(path.join(root, "packages/brand/assets/logo-mark.svg"), "utf8");
const maskable = readFileSync(path.join(root, "packages/brand/assets/logo-mark-maskable.svg"), "utf8");

const targets = [
  ["apps/app/public/icons/icon-192.png", mark, 192],
  ["apps/app/public/icons/icon-512.png", mark, 512],
  ["apps/app/public/icons/maskable-512.png", maskable, 512],
  ["apps/app/public/icons/apple-touch-icon.png", maskable, 180],
  ["apps/web/public/icons/icon-192.png", mark, 192],
  ["apps/web/public/icons/apple-touch-icon.png", maskable, 180],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [out, svg, size] of targets) {
  mkdirSync(path.dirname(path.join(root, out)), { recursive: true });
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`)}</body></html>`);
  await page.locator("svg").screenshot({ path: path.join(root, out), omitBackground: true });
  console.log("✔", out);
}
await browser.close();
