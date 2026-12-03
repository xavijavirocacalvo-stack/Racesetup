// Renderiza las creatividades de marketing (PNG) desde plantillas HTML con la identidad RACESETUP.
// Uso: node scripts/render-marketing.mjs   (requiere capturas en apps/web/public/capturas)
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const fm = (p) => `file://${root}/node_modules/@fontsource/${p}`;
const shot = (n) => `file://${root}/apps/web/public/capturas/${n}.png`;
const MARK = readFileSync(`${root}/packages/brand/assets/logo-mark.svg`, "utf8").replace(/width="512" height="512"/, 'width="100%" height="100%"');
const build = path.join(root, "marketing/.build");
mkdirSync(build, { recursive: true });

const CSS = `
@font-face{font-family:BC;font-weight:800;font-style:italic;src:url(${fm("barlow-condensed/files/barlow-condensed-latin-800-italic.woff2")})}
@font-face{font-family:BC;font-weight:700;src:url(${fm("barlow-condensed/files/barlow-condensed-latin-700-normal.woff2")})}
@font-face{font-family:IN;font-weight:400;src:url(${fm("inter/files/inter-latin-400-normal.woff2")})}
@font-face{font-family:IN;font-weight:600;src:url(${fm("inter/files/inter-latin-600-normal.woff2")})}
@font-face{font-family:JB;src:url(${fm("jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2")})}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#111315;color:#fff;font-family:IN,sans-serif;overflow:hidden}
.c{position:relative;overflow:hidden;background:#111315;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:40px 40px}
.d{font-family:BC;font-weight:800;font-style:italic;text-transform:uppercase;line-height:.88;letter-spacing:-.01em}
.h{font-family:BC;font-weight:700;text-transform:uppercase;letter-spacing:.02em}
.ch{font-family:JB;text-transform:uppercase;letter-spacing:.22em;color:#B7F000}
.l{color:#B7F000}.g{color:#9AA0A6}
.kerb{height:10px;background:repeating-linear-gradient(90deg,#B7F000 0 28px,#111315 28px 56px)}
.logo{display:flex;align-items:center;gap:14px}.logo .m{width:56px;height:56px}
.logo .w{font-family:BC;font-weight:800;font-style:italic;font-size:46px}
.shot{border:2px solid #4A4F55;border-radius:14px;overflow:hidden;box-shadow:0 40px 80px -20px rgba(0,0,0,.8),0 0 0 1px rgba(183,240,0,.15)}
.shot img{display:block;width:100%}
.phone{border:3px solid #4A4F55;border-radius:46px;padding:12px;background:#0B0C0D;box-shadow:0 40px 90px -20px rgba(0,0,0,.9)}
.phone img{display:block;width:100%;border-radius:34px}
.pill{display:inline-block;background:#B7F000;color:#111315;font-family:BC;font-weight:700;text-transform:uppercase;padding:10px 22px;border-radius:6px}
`;
const logo = (s = 1) => `<div class="logo" style="transform:scale(${s});transform-origin:left center"><div class="m">${MARK}</div><div class="w">RACE<span class="l">SETUP</span></div></div>`;
const trace = (w, h, op = 1) => `<svg width="${w}" height="${h}" viewBox="0 0 1200 160" preserveAspectRatio="none" style="opacity:${op}"><polyline fill="none" stroke="#34383D" stroke-width="1" points="0,80 1200,80"/><polyline fill="none" stroke="#B7F000" stroke-width="4" points="0,130 70,128 140,100 200,40 250,34 320,88 380,136 450,138 500,84 560,30 610,26 680,82 750,128 820,126 880,60 940,40 1000,44 1060,104 1120,132 1200,130"/><polyline fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="6 7" points="0,136 70,134 140,110 200,52 250,44 320,98 380,142 450,144 500,94 560,42 610,36 680,92 750,134 820,134 880,72 940,50 1000,54 1060,112 1120,138 1200,136"/></svg>`;

const T = [];
const add = (out, w, h, body) => T.push({ out, w, h, body });

// ── Web / OG ──
add("apps/web/public/og.png", 1200, 630, `<div class="c" style="width:1200px;height:630px;padding:64px">${logo()}<div class="d" style="font-size:112px;margin-top:70px">Cada vuelta<br><span class="l">cuenta.</span></div><div class="g" style="font-size:26px;margin-top:26px;max-width:560px">Setups, neumáticos, jornadas y tiempos para pilotos de circuito.</div><div style="position:absolute;right:-60px;top:120px;width:620px" class="shot"><img src="${shot("tiempos")}"></div><div style="position:absolute;left:0;bottom:0;width:100%" class="kerb"></div></div>`);
add("marketing/assets/web/og.png", 1200, 630, T[0].body);

// ── Logotipos ──
add("marketing/assets/logo/logo-horizontal-dark.png", 1600, 400, `<div style="width:1600px;height:400px;background:#111315;display:flex;align-items:center;justify-content:center">${logo(3)}</div>`.replace('transform-origin:left center', 'transform-origin:center'));
add("marketing/assets/logo/logo-mark-1024.png", 1024, 1024, `<div style="width:1024px;height:1024px">${MARK}</div>`);
add("marketing/assets/logo/logo-stacked.png", 1080, 1080, `<div class="c" style="width:1080px;height:1080px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px"><div style="width:320px;height:320px">${MARK}</div><div class="d" style="font-size:150px">RACE<span class="l">SETUP</span></div><div class="ch" style="font-size:22px">Cuaderno técnico · Circuito</div></div>`);

// ── Promocionales 1080x1080 ──
const promo = (n, title, sub, img) => add(`marketing/assets/promo/promo-${n}.png`, 1080, 1080, `<div class="c" style="width:1080px;height:1080px;padding:70px">${logo(.8)}<div class="d" style="font-size:118px;margin-top:50px">${title}</div><div class="g" style="font-size:30px;margin-top:24px;max-width:860px">${sub}</div><div class="shot" style="position:absolute;left:70px;right:-200px;bottom:-140px">${`<img src="${shot(img)}">`}</div></div>`);
promo(1, `Tu moto.<br>Tus datos.<br><span class="l">Cada vuelta cuenta.</span>`, "", "panel");
promo(2, `¿Qué cambiaste<br><span class="l">la última vez?</span>`, "El comparador de setups te lo dice en un segundo.", "comparador");
promo(3, `Del cronómetro<br>a la <span class="l">gráfica</span>`, "Pega tus tiempos o importa un CSV. Mejor vuelta, media, consistencia y sectores.", "tiempos");

// ── Instagram 1080x1350 (carrusel y posts) ──
const ig = (n, ch, title, body, inner) => add(`marketing/assets/instagram/ig-${String(n).padStart(2, "0")}.png`, 1080, 1350, `<div class="c" style="width:1080px;height:1350px;padding:80px"><div style="display:flex;justify-content:space-between;align-items:center">${logo(.75)}<div class="ch" style="font-size:20px">${ch}</div></div><div class="d" style="font-size:112px;margin-top:70px">${title}</div>${body ? `<div class="g" style="font-size:32px;line-height:1.4;margin-top:30px;max-width:900px">${body}</div>` : ""}${inner}<div class="kerb" style="position:absolute;left:0;right:0;bottom:0"></div></div>`);
ig(1, "01 / 06", `Deja la libreta<br><span class="l">en el box</span>`, "Setups, neumáticos, jornadas y tiempos. Todo en tu móvil.", `<div class="phone" style="position:absolute;width:420px;right:80px;bottom:-260px">${`<img src="${shot("movil-panel")}">`}</div>`);
ig(2, "02 / 06", `Suspensión<br><span class="l">con explicación</span>`, "Cada parámetro incluye qué es y cómo se mide. Sin jerga innecesaria.", `<div class="phone" style="position:absolute;width:420px;right:80px;bottom:-200px"><img src="${shot("movil-setup")}"></div>`);
ig(3, "03 / 06", `Tus tiempos,<br><span class="l">por sectores</span>`, "Mejor vuelta, media, consistencia y suma de mejores sectores.", `<div class="phone" style="position:absolute;width:420px;right:80px;bottom:-240px"><img src="${shot("movil-tanda")}"></div>`);
ig(4, "04 / 06", `Compara<br><span class="l">dos setups</span>`, "Parámetros modificados, diferencias y evolución histórica.", `<div class="shot" style="position:absolute;left:80px;right:-260px;bottom:-60px"><img src="${shot("comparador")}"></div>`);
ig(5, "05 / 06", `Un PDF<br>para tu <span class="l">mecánico</span>`, "Informe de jornada, ficha de setup, comparativa y neumáticos. Compártelo desde el móvil.", `<div class="shot" style="position:absolute;left:80px;right:-260px;bottom:-60px"><img src="${shot("setup")}"></div>`);
ig(6, "06 / 06", `Un asistente<br>que <span class="l">no inventa</span>`, "Explica, resume y detecta lo que falta. Nunca te dice qué ajuste poner: eso es cosa de tu técnico.", `<div class="pill" style="position:absolute;left:80px;bottom:110px;font-size:40px">Crea tu cuenta gratis</div>`);

// ── TikTok / Reels 1080x1920 (portadas y escenas clave) ──
const tk = (n, top, title, sub, inner) => add(`marketing/assets/tiktok/tiktok-${String(n).padStart(2, "0")}.png`, 1080, 1920, `<div class="c" style="width:1080px;height:1920px;padding:120px 80px">${logo(.8)}<div class="ch" style="font-size:24px;margin-top:60px">${top}</div><div class="d" style="font-size:150px;margin-top:24px">${title}</div><div class="g" style="font-size:38px;line-height:1.35;margin-top:30px">${sub}</div>${inner}</div>`);
tk(1, "Serie · El box digital", `¿Qué clics<br>llevabas<br><span class="l">en marzo?</span>`, "Si no lo sabes, este vídeo es para ti.", `<div class="phone" style="position:absolute;width:520px;left:280px;bottom:-200px"><img src="${shot("movil-panel")}"></div>`);
tk(2, "Tutorial · 30 segundos", `Mete tus<br>tiempos<br><span class="l">en 10 s</span>`, "Una vuelta por línea. Sectores opcionales.", `<div class="phone" style="position:absolute;width:520px;left:280px;bottom:-260px"><img src="${shot("movil-tanda")}"></div>`);
tk(3, "Antes vs después", `Libreta<br>vs <span class="l">RACESETUP</span>`, "Mismo trackday. Distinta forma de llegar al box.", `<div style="position:absolute;left:0;right:0;bottom:380px">${trace(1080, 260)}</div><div class="pill" style="position:absolute;left:80px;bottom:160px;font-size:48px">Pruébala gratis</div>`);

const browser = await chromium.launch();
const page = await browser.newPage();
for (const t of T) {
  const file = path.join(build, "tpl.html");
  writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${t.body}</body></html>`);
  await page.setViewportSize({ width: t.w, height: t.h });
  await page.goto(`file://${file}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const out = path.join(root, t.out);
  mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: t.w, height: t.h } });
  console.log("✔", t.out);
}
await browser.close();
