// Captura pantallas REALES de la app (cuenta demo con datos ficticios) para la web comercial.
// Requisitos: app en marcha (APP_URL) y seed con SEED_DEMO=1.  Uso: node scripts/capture-screenshots.mjs
import { chromium } from "playwright";
import path from "node:path";
import { mkdirSync } from "node:fs";

const APP = process.env.APP_URL ?? "http://localhost:3000";
const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../apps/web/public/capturas");
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
async function session(viewport, dsf) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dsf, isMobile: viewport.width < 600, hasTouch: viewport.width < 600 });
  const p = await ctx.newPage();
  await p.goto(`${APP}/login`);
  await p.fill("#email", "demo@racesetup.local");
  await p.fill("#password", process.env.DEMO_PASSWORD ?? "DemoRacesetup2026");
  await p.click("form button");
  await p.waitForURL(/\/app/);
  return p;
}
const p = await session({ width: 1440, height: 900 }, 1);
const shot = async (name, url, prep) => {
  if (url) await p.goto(APP + url);
  if (prep) await prep(p);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/${name}.png` });
  console.log("✔", name);
};
await shot("panel", "/app");
await shot("tiempos", "/app/tiempos", (pg) => pg.evaluate(() => window.scrollTo(0, 300)));
await shot("comparador", "/app/comparador");
await p.goto(`${APP}/app/jornadas`);
await p.locator("table a").nth(2).click();
await p.waitForURL(/jornadas\/\w+/);
await p.locator("table a").first().click();
await p.waitForURL(/tandas\/\w+/);
await shot("tanda", null);
await p.goto(`${APP}/app/suspension`);
await p.locator("table a").first().click();
await p.waitForURL(/suspension\/\w+/);
await shot("setup", null);
await shot("asistente", "/app/asistente", async (pg) => {
  await pg.getByRole("button", { name: "Resumen de jornada" }).click();
  await pg.locator("select[aria-label=Jornada]").selectOption({ index: 1 });
  await pg.getByRole("button", { name: "Resumir" }).click();
  await pg.getByText("Datos usados").waitFor();
  await pg.evaluate(() => window.scrollTo(0, 0));
});

const m = await session({ width: 412, height: 892 }, 2);
const mshot = async (name, url, prep) => {
  if (url) await m.goto(APP + url);
  if (prep) await prep(m);
  await m.waitForTimeout(300);
  await m.screenshot({ path: `${out}/${name}.png` });
  console.log("✔", name);
};
await mshot("movil-panel", "/app");
await m.goto(`${APP}/app/jornadas`);
await m.locator("table a").nth(2).click();
await m.waitForURL(/jornadas\/\w+/);
await m.locator("table a").first().click();
await m.waitForURL(/tandas\/\w+/);
await mshot("movil-tanda", null);
await mshot("movil-setup", "/app/nuevo/setups", async (pg) => {
  await pg.fill("#f-name", "Base Jerez seco");
  await pg.getByRole("button", { name: "Qué es Rebote horquilla" }).click();
  await pg.locator("#f-forkRebound").scrollIntoViewIfNeeded();
  await pg.evaluate(() => window.scrollBy(0, 120));
});
await browser.close();
