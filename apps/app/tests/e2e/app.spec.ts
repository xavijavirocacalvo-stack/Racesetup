import { expect, test, type Page } from "@playwright/test";

const stamp = Date.now();
const user = { name: "Piloto E2E", email: `e2e-${stamp}@test.local`, password: "ClaveSegura2026" };

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("form button");
  await page.waitForURL(/\/app/);
}

test.describe.serial("flujo completo de piloto", () => {
  test("registro y panel vacío", async ({ page }) => {
    await page.goto("/registro");
    await page.fill("#name", user.name);
    await page.fill("#email", user.email);
    await page.fill("#password", user.password);
    await page.fill("#password2", user.password);
    await page.check("input[name=acceptTerms]");
    await page.click("form button");
    await page.waitForURL(/\/app/);
    await expect(page.getByText("Primeros pasos")).toBeVisible();
  });

  test("moto, setup con ayudas, circuito, jornada, tanda y vueltas", async ({ page }) => {
    await login(page, user.email, user.password);
    await page.goto("/app/nuevo/motorcycles");
    await page.fill("#f-brand", "Kawasaki");
    await page.fill("#f-model", "ZX-6R");
    await page.fill("#f-year", "2020");
    await page.fill("#f-displacement", "636");
    await page.selectOption("#f-category", "SUPERSPORT");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Kawasaki ZX-6R" })).toBeVisible();

    await page.goto("/app/nuevo/setups");
    await page.fill("#f-name", "Base E2E");
    await page.getByRole("button", { name: "Qué es Rebote horquilla" }).click();
    await expect(page.getByText("Freno hidráulico mientras la horquilla vuelve a extenderse")).toBeVisible();
    await page.fill("#f-forkRebound", "9");
    await page.fill("#f-shockRebound", "12");
    await page.fill("#f-forkPreload", "5,5");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Base E2E" })).toBeVisible();
    // Validación: valor fuera de rango
    await page.goto("/app/nuevo/setups");
    await page.fill("#f-name", "Malo");
    await page.fill("#f-forkRebound", "999");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await expect(page.getByText("Rebote horquilla: máximo 60")).toBeVisible();

    await page.goto("/app/nuevo/circuits");
    await page.fill("#f-name", "Circuito E2E");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await page.waitForURL(/\/app\/circuitos/);

    await page.goto("/app/nuevo/trackdays");
    await page.locator("#f-circuitId").selectOption({ label: "Circuito E2E" });
    await page.fill("#f-trackTempC", "36");
    await page.selectOption("#f-weather", "SOLEADO");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await page.waitForURL(/\/app\/jornadas\/\w+/);
    await page.getByRole("link", { name: "Añadir tanda" }).click();
    await page.locator("#f-setupId").selectOption({ index: 1 });
    await page.fill("#f-rearPressureCold", "1,5");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await page.waitForURL(/\/app\/tandas\/\w+/);

    await page.fill("#lap-entry", "1:50.100 x\n1:45.200  34.1 36.0 35.1\n1:44.800 33.9 35.9 35.0\n1:45.050");
    await page.getByRole("button", { name: /Guardar 4 vuelta/ }).click();
    await expect(page.getByText("4 vuelta(s) guardada(s).")).toBeVisible();
    await expect(page.locator("text=1:44.800").first()).toBeVisible();

    // Importación CSV
    const csv = "lap;time;s1;s2;s3\n5;1:44.600;33.8;35.8;35.0\n6;1:44.700;33.9;35.8;35.0\n";
    await page.locator("input[type=file]").setInputFiles({ name: "tiempos.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
    await page.getByRole("button", { name: "Importar 2 vueltas" }).click();
    await expect(page.getByText("2 vuelta(s) importada(s).")).toBeVisible();

    // PDF de jornada
    await page.getByRole("link", { name: "← Jornada" }).click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Descargar PDF" }).click()]);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);

    // Resumen del asistente
    await page.getByRole("button", { name: "Generar resumen de la jornada" }).click();
    await expect(page.getByText("Mejor vuelta del día: 1:44.600")).toBeVisible();
  });

  test("comparador y asistente", async ({ page }) => {
    await login(page, user.email, user.password);
    await page.goto("/app/suspension");
    await page.getByRole("link", { name: "Base E2E" }).click();
    await page.getByRole("link", { name: "Duplicar" }).click();
    await page.fill("#f-shockRebound", "10");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Base E2E (copia)" })).toBeVisible();
    await page.goto("/app/comparador");
    await expect(page.getByText("1 parámetros modificados")).toBeVisible();
    await page.getByRole("button", { name: "Resumir diferencias" }).click();
    await expect(page.getByRole("cell", { name: "Rebote amortiguador" }).last()).toBeVisible();

    await page.goto("/app/asistente");
    await page.fill("input[aria-label='Pregunta al asistente']", "¿Cuántos clics de rebote pongo?");
    await page.keyboard.press("Enter");
    await expect(page.getByText("No puedo recomendar ajustes")).toBeVisible();
    await page.fill("input[aria-label='Pregunta al asistente']", "¿Qué es el SAG?");
    await page.keyboard.press("Enter");
    await expect(page.getByText(/SAG delantero con piloto/).first()).toBeVisible();
  });

  test("un usuario normal no accede a administración", async ({ page }) => {
    await login(page, user.email, user.password);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/app$/);
    const r = await page.request.get("/api/v1/admin/settings");
    expect(r.status()).toBe(403);
  });

  test("aislamiento por HTTP y protección CSRF", async ({ page, browser }) => {
    await login(page, user.email, user.password);
    const mine = await (await page.request.get("/api/v1/motorcycles")).json();
    const motoId = mine.items[0].id;
    // Mutación sin el mismo origen → 403
    const csrf = await page.request.patch(`/api/v1/motorcycles/${motoId}`, { data: { brand: "X" }, headers: { Origin: "https://evil.example" } });
    expect(csrf.status()).toBe(403);
    // Segundo usuario
    const other = await browser.newContext();
    const p2 = await other.newPage();
    const base = test.info().project.use.baseURL!;
    const reg = await p2.request.post("/api/v1/auth/register", { data: { name: "Otro", email: `otro-${stamp}@test.local`, password: "ClaveSegura2026", acceptTerms: true }, headers: { Origin: base } });
    expect(reg.status()).toBe(201);
    expect((await p2.request.get(`/api/v1/motorcycles/${motoId}`)).status()).toBe(404);
    expect((await p2.request.delete(`/api/v1/motorcycles/${motoId}`, { headers: { Origin: base } })).status()).toBe(404);
    expect((await (await p2.request.get("/api/v1/motorcycles")).json()).items).toHaveLength(0);
    expect((await p2.request.get(`/app/motos/${motoId}`)).status()).toBe(404);
    await other.close();
    // Sin sesión → 401
    const anon = await browser.newContext();
    expect((await anon.request.get("/api/v1/motorcycles")).status()).toBe(401);
    await anon.close();
  });

  test("exportación y cierre de sesión", async ({ page }) => {
    await login(page, user.email, user.password);
    const r = await page.request.get("/api/v1/me/export");
    const data = await r.json();
    expect(data.format).toBe("racesetup-export");
    expect(JSON.stringify(data)).not.toContain("passwordHash");
    await page.goto("/app/perfil");
    await page.getByRole("button", { name: "Cerrar sesión" }).first().click();
    await page.waitForURL(/\/login/);
    await page.goto("/app");
    await expect(page).toHaveURL(/\/login/);
  });

  test("eliminación de cuenta", async ({ page }) => {
    await login(page, user.email, user.password);
    await page.goto("/app/perfil");
    page.on("dialog", (d) => d.accept());
    await page.fill("#del-pw", user.password);
    await page.fill("#del-confirm", "ELIMINAR");
    await page.getByRole("button", { name: "Eliminar mi cuenta y mis datos" }).click();
    await page.waitForURL(/\/login/);
    await page.fill("#email", user.email);
    await page.fill("#password", user.password);
    await page.click("form button");
    await expect(page.getByText("Email o contraseña incorrectos.")).toBeVisible();
  });
});

test("PWA: manifest, service worker e iconos", async ({ request }) => {
  const m = await (await request.get("/manifest.webmanifest")).json();
  expect(m.display).toBe("standalone");
  expect(m.icons.some((i: { purpose: string }) => i.purpose === "maskable")).toBe(true);
  for (const u of ["/sw.js", "/offline.html", "/icons/icon-512.png", "/icons/maskable-512.png"]) expect((await request.get(u)).status()).toBe(200);
  const h = await request.get("/login");
  expect(h.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h.headers()["x-frame-options"]).toBe("DENY");
});

test("administración con cuenta admin", async ({ page }) => {
  await login(page, "admin@racesetup.local", "AdminRacesetup2026");
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Estado de la plataforma" })).toBeVisible();
  await page.goto("/admin/usuarios");
  await expect(page.getByText("demo@racesetup.local")).toBeVisible();
  await page.goto("/admin/configuracion");
  await expect(page.getByText("Modo mantenimiento")).toBeVisible();
});

test("navegación móvil @mobile", async ({ page }) => {
  await login(page, "demo@racesetup.local", "DemoRacesetup2026");
  await page.getByRole("button", { name: "Más" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Neumáticos" }).click();
  await expect(page).toHaveURL(/neumaticos/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
