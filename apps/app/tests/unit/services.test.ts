import { beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { createResource, deleteResource, getResourceItem, listResource, updateResource } from "@/lib/resources/service";
import { authenticate, registerUser, requestPasswordReset, resetPassword } from "@/lib/auth/service";
import { createSession, userFromToken } from "@/lib/auth/session";
import { addLaps, importLaps } from "@/lib/laps";
import { localProvider } from "@/lib/assistant/local";
import { setupReport, trackdayReport, compareReport, tireReport } from "@/lib/reports/reports";
import { deleteAccount, exportUserData, lapsCsv } from "@/lib/account";
import { rateLimit } from "@/lib/rate-limit";
import { ApiError } from "@/lib/api-error";

let A: string, B: string;
const ids: Record<string, string> = {};

beforeAll(async () => {
  const a = await registerUser({ name: "Ana", email: `ana-${Date.now()}@test.local`, password: "Contrasena123", acceptTerms: true });
  const b = await registerUser({ name: "Bea", email: `bea-${Date.now()}@test.local`, password: "Contrasena123", acceptTerms: true });
  A = a.id;
  B = b.id;
  ids.moto = (await createResource(A, "motorcycles", { brand: "Honda", model: "CBR600RR", year: "2019", displacement: "599", category: "SUPERSPORT" })).id;
  ids.circuit = (await createResource(A, "circuits", { name: "Circuito Test", sectors: 3 })).id;
  ids.setup1 = (await createResource(A, "setups", { motorcycleId: ids.moto, name: "Base", forkRebound: "9", shockRebound: "10", forkPreload: "6,5" })).id;
  ids.setup2 = (await createResource(A, "setups", { motorcycleId: ids.moto, name: "Cambio", forkRebound: "9", shockRebound: "8", forkPreload: "6,5" })).id;
  ids.tire = (await createResource(A, "tires", { position: "REAR", brand: "X", model: "Y", status: "EN_USO" })).id;
  ids.td = (await createResource(A, "trackdays", { circuitId: ids.circuit, motorcycleId: ids.moto, date: "2026-05-01", trackTempC: "35", weather: "SOLEADO" })).id;
  ids.s1 = (await createResource(A, "sessions", { trackdayId: ids.td, number: 1, setupId: ids.setup1, rearTireId: ids.tire, rearPressureCold: "1,5" })).id;
  ids.s2 = (await createResource(A, "sessions", { trackdayId: ids.td, number: 2, setupId: ids.setup2, rearPressureCold: "1.45" })).id;
});

describe("validación declarativa", () => {
  it("convierte números con coma decimal y descarta claves desconocidas", async () => {
    const s = await getResourceItem(A, "setups", ids.setup1);
    expect(s.forkPreload).toBe(6.5);
    const m = await createResource(A, "motorcycles", { brand: "a", model: "b", category: "NAKED", userId: B, id: "hack", role: "ADMIN" });
    expect(m.userId).toBe(A);
    expect(m.id).not.toBe("hack");
  });
  it("rechaza valores fuera de rango y obligatorios vacíos", async () => {
    await expect(createResource(A, "setups", { motorcycleId: ids.moto, name: "x", forkRebound: 500 })).rejects.toThrow();
    await expect(createResource(A, "motorcycles", { brand: "", model: "b", category: "NAKED" })).rejects.toThrow();
    await expect(createResource(A, "motorcycles", { brand: "a", model: "b", category: "COCHE" })).rejects.toThrow();
  });
});

describe("aislamiento entre usuarios", () => {
  it("B no ve los datos de A", async () => {
    expect(await listResource(B, "motorcycles")).toHaveLength(0);
    expect(await listResource(B, "setups")).toHaveLength(0);
    await expect(getResourceItem(B, "motorcycles", ids.moto)).rejects.toMatchObject({ status: 404 });
  });
  it("B no puede modificar ni borrar datos de A", async () => {
    await expect(updateResource(B, "motorcycles", ids.moto, { brand: "Hack" })).rejects.toMatchObject({ status: 404 });
    await expect(deleteResource(B, "setups", ids.setup1)).rejects.toMatchObject({ status: 404 });
    expect((await getResourceItem(A, "motorcycles", ids.moto)).brand).toBe("Honda");
  });
  it("B no puede enlazar sus registros a ids de A", async () => {
    await expect(createResource(B, "setups", { motorcycleId: ids.moto, name: "x" })).rejects.toBeInstanceOf(ApiError);
    const bc = await createResource(B, "circuits", { name: "B circ" });
    await expect(createResource(B, "trackdays", { circuitId: bc.id, motorcycleId: ids.moto, date: "2026-01-01" })).rejects.toMatchObject({ status: 400 });
    await expect(createResource(B, "sessions", { trackdayId: ids.td, number: 1 })).rejects.toMatchObject({ status: 400 });
  });
  it("B no puede añadir ni importar vueltas en tandas de A", async () => {
    await expect(addLaps(B, ids.s1, { laps: [{ lapNumber: 1, timeMs: "1:40.000" }] })).rejects.toMatchObject({ status: 404 });
    await expect(importLaps(B, ids.s1, { csv: "lap;time\n1;1:40.000", commit: true })).rejects.toMatchObject({ status: 404 });
  });
  it("B no puede generar informes ni análisis con datos de A", async () => {
    await expect(setupReport(B, ids.setup1)).rejects.toMatchObject({ status: 404 });
    await expect(trackdayReport(B, ids.td)).rejects.toMatchObject({ status: 404 });
    const r = await localProvider.answer({ intent: "diff", setupA: ids.setup1, setupB: ids.setup2 }, B);
    expect(r.title).toBe("No encuentro esos setups");
    const d = await localProvider.answer({ intent: "daySummary", trackdayId: ids.td }, B);
    expect(d.title).toBe("Sin jornadas");
  });
  it("recurso desconocido devuelve 404", async () => {
    await expect(listResource(A, "users")).rejects.toMatchObject({ status: 404 });
  });
});

describe("vueltas", () => {
  it("añade vueltas manuales y por importación", async () => {
    expect(await addLaps(A, ids.s1, { laps: [{ lapNumber: 1, timeMs: "1:50.000", valid: false }, { lapNumber: 2, timeMs: "1:45.300", sectorsMs: "34.1; 36.0; 35.2" }, { lapNumber: 3, timeMs: "1:44.900", sectorsMs: "34.0 35.8 35.1" }] })).toBe(3);
    const preview = await importLaps(A, ids.s2, { csv: "lap;time;s1;s2;s3\n1;1:44.500;33.9;35.6;35.0\n2;1:44.800;34.0;35.7;35.1\n" });
    expect(preview.committed).toBe(0);
    expect(preview.total).toBe(2);
    const done = await importLaps(A, ids.s2, { csv: "lap;time;s1;s2;s3\n1;1:44.500;33.9;35.6;35.0\n2;1:44.800;34.0;35.7;35.1\n", commit: true });
    expect(done.committed).toBe(2);
    await expect(addLaps(A, ids.s1, { laps: [{ lapNumber: 4, timeMs: "abc" }] })).rejects.toBeInstanceOf(ApiError);
  });
});

describe("asistente local", () => {
  it("explica parámetros desde el glosario", async () => {
    const r = await localProvider.answer({ intent: "free", question: "¿Qué es el rebote?" }, A);
    expect(JSON.stringify(r.blocks)).toMatch(/Rebote/);
  });
  it("se niega a recomendar ajustes", async () => {
    const r = await localProvider.answer({ intent: "free", question: "¿Cuántos clics de rebote debo poner atrás?" }, A);
    expect(r.title).toBe("No puedo recomendar ajustes");
  });
  it("resume diferencias reales entre setups", async () => {
    const r = await localProvider.answer({ intent: "diff", setupA: ids.setup1, setupB: ids.setup2 }, A);
    const table = r.blocks.find((b) => b.type === "table");
    expect(table && table.type === "table" && table.rows.map((x) => x[0])).toEqual(["Rebote amortiguador"]);
  });
  it("genera resumen de jornada basado en datos", async () => {
    const r = await localProvider.answer({ intent: "daySummary", trackdayId: ids.td }, A);
    const txt = JSON.stringify(r.blocks);
    expect(txt).toContain("1:44.500");
    expect(txt).toContain("cambiaste de setup");
    expect(txt).toContain("1,5 → 1,45");
  });
  it("detecta registros incompletos", async () => {
    const r = await localProvider.answer({ intent: "incomplete" }, A);
    expect(JSON.stringify(r.blocks)).toMatch(/Setup «Base»: faltan/);
  });
  it("interpreta el histórico", async () => {
    const r = await localProvider.answer({ intent: "history" }, A);
    expect(JSON.stringify(r.blocks)).toContain("Circuito Test");
  });
});

describe("informes PDF", () => {
  it("genera PDFs válidos", async () => {
    for (const r of [await setupReport(A, ids.setup1), await trackdayReport(A, ids.td), await compareReport(A, ids.setup1, ids.setup2), await tireReport(A)]) {
      expect(Buffer.from(r.bytes).subarray(0, 5).toString()).toBe("%PDF-");
      expect(r.bytes.length).toBeGreaterThan(1500);
    }
  });
});

describe("autenticación", () => {
  it("login correcto, incorrecto y sesión por token", async () => {
    const u = await prisma.user.findUniqueOrThrow({ where: { id: A } });
    await expect(authenticate(u.email, "mala-clave-1")).rejects.toMatchObject({ status: 401 });
    await expect(authenticate("noexiste@x.com", "Contrasena123")).rejects.toMatchObject({ status: 401 });
    const ok = await authenticate(u.email.toUpperCase(), "Contrasena123");
    expect(ok.id).toBe(A);
    const { token } = await createSession(A);
    expect((await userFromToken(token))?.id).toBe(A);
    expect(await userFromToken("invalido")).toBeNull();
  });
  it("rechaza registro duplicado y contraseñas débiles", async () => {
    const u = await prisma.user.findUniqueOrThrow({ where: { id: A } });
    await expect(registerUser({ name: "Dup", email: u.email, password: "Contrasena123", acceptTerms: true })).rejects.toMatchObject({ status: 409 });
    await expect(registerUser({ name: "Weak", email: "weak@test.local", password: "corta", acceptTerms: true })).rejects.toMatchObject({ status: 400 });
    await expect(registerUser({ name: "NoTerms", email: "nt@test.local", password: "Contrasena123", acceptTerms: false })).rejects.toThrow();
  });
  it("recuperación de contraseña: token de un solo uso que cierra sesiones", async () => {
    const u = await prisma.user.findUniqueOrThrow({ where: { id: B } });
    const { token: sess } = await createSession(B);
    const token = await requestPasswordReset(u.email, "http://localhost:3000");
    expect(token).toBeTruthy();
    await resetPassword(token, "NuevaClave456");
    expect(await userFromToken(sess)).toBeNull();
    await expect(resetPassword(token, "OtraClave789")).rejects.toMatchObject({ status: 400 });
    expect((await authenticate(u.email, "NuevaClave456")).id).toBe(B);
    expect(await requestPasswordReset("nadie@nada.com", "http://x")).toBeUndefined();
  });
  it("usuarios suspendidos no pueden entrar", async () => {
    const u = await prisma.user.findUniqueOrThrow({ where: { id: B } });
    const { token } = await createSession(B);
    await prisma.user.update({ where: { id: B }, data: { status: "SUSPENDED" } });
    await expect(authenticate(u.email, "NuevaClave456")).rejects.toMatchObject({ status: 403 });
    expect(await userFromToken(token)).toBeNull();
    await prisma.user.update({ where: { id: B }, data: { status: "ACTIVE" } });
  });
});

describe("limitador de peticiones", () => {
  it("bloquea al superar el límite", async () => {
    const key = `t:${Date.now()}`;
    for (let i = 0; i < 3; i++) expect(await rateLimit(key, 3, 60)).toBe(true);
    expect(await rateLimit(key, 3, 60)).toBe(false);
  });
});

describe("cuenta", () => {
  it("exporta solo datos propios y sin secretos", async () => {
    const e = await exportUserData(A);
    expect(JSON.stringify(e)).not.toContain("passwordHash");
    expect(JSON.stringify(e)).not.toContain("scrypt$");
    expect(e.data.laps.length).toBe(5);
    expect(e.data.laps.every((l) => l.userId === A)).toBe(true);
    expect((await lapsCsv(A)).split("\n")[1]).toContain("Circuito Test");
  });
  it("elimina cuenta y todos sus datos", async () => {
    await deleteAccount(A);
    expect(await prisma.user.findUnique({ where: { id: A } })).toBeNull();
    for (const m of ["motorcycle", "suspensionSetup", "trackday", "ridingSession", "lap", "circuit", "tire"] as const) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(await (prisma as any)[m].count({ where: { userId: A } })).toBe(0);
    }
  });
});
