import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { FIELDS, MOTO_CATEGORIES, optionLabel, TRACK_CONDITION, WEATHER, TIRE_POSITION } from "@/lib/resources/fields";
import { diffRecords } from "@/lib/analysis/setups";
import { sessionStats } from "@/lib/analysis/laps";
import { formatDate, formatDelta, formatLap, formatNumber } from "@/lib/format";
import { Report } from "./pdf-kit";

const v = (x: unknown, unit?: string) => (x == null || x === "" ? "—" : typeof x === "number" ? formatNumber(x, unit) : x instanceof Date ? formatDate(x) : String(x));

function setupSections(r: Report, setup: Record<string, unknown>) {
  const fields = FIELDS.setups.filter((f) => !["motorcycleId", "name", "date", "notes"].includes(f.name));
  const groups = [...new Set(fields.map((f) => f.group))];
  for (const g of groups) {
    r.heading(g ?? "");
    r.keyValues(fields.filter((f) => f.group === g).map((f) => [f.label, v(setup[f.name], f.unit)]), 3);
  }
}

export async function setupReport(userId: string, id: string) {
  const s = await prisma.suspensionSetup.findFirst({ where: { id, userId }, include: { motorcycle: { include: { components: true } } } });
  if (!s) throw new ApiError(404, "No encontrado.");
  const r = await Report.create("Ficha de setup", `${s.motorcycle.brand} ${s.motorcycle.model} · ${formatDate(s.date)}`);
  r.heading("Identificación");
  r.keyValues([
    ["Setup", s.name],
    ["Fecha", formatDate(s.date)],
    ["Moto", `${s.motorcycle.brand} ${s.motorcycle.model}`],
    ["Año", v(s.motorcycle.year)],
    ["Cilindrada", v(s.motorcycle.displacement, "cc")],
    ["Categoría", optionLabel(MOTO_CATEGORIES, s.motorcycle.category)],
  ]);
  const susp = s.motorcycle.components.filter((c) => /horquilla|amortiguador|muelle|cartucho/i.test(c.type));
  if (susp.length) {
    r.heading("Componentes de suspensión");
    r.table(["Tipo", "Marca", "Modelo", "Notas"], susp.map((c) => [c.type, c.brand ?? "—", c.model ?? "—", c.notes ?? ""]), [2, 2, 3, 4]);
  }
  setupSections(r, s as unknown as Record<string, unknown>);
  r.paragraph("Hidráulicos expresados en clics desde totalmente cerrado, salvo que se indique otra cosa en observaciones.", 8);
  r.heading("Observaciones");
  r.paragraph(s.notes || "Sin observaciones.");
  r.notesBox("Notas del mecánico");
  return { bytes: await r.save(), filename: `racesetup-setup-${slug(s.name)}.pdf` };
}

export async function compareReport(userId: string, idA: string, idB: string) {
  const [a, b] = await Promise.all([
    prisma.suspensionSetup.findFirst({ where: { id: idA, userId }, include: { motorcycle: true } }),
    prisma.suspensionSetup.findFirst({ where: { id: idB, userId }, include: { motorcycle: true } }),
  ]);
  if (!a || !b) throw new ApiError(404, "No encontrado.");
  const r = await Report.create("Comparativa de setups", `${a.name}  vs  ${b.name}`);
  r.heading("Setups comparados");
  r.keyValues([
    ["A", a.name], ["Fecha A", formatDate(a.date)], ["Moto A", `${a.motorcycle.brand} ${a.motorcycle.model}`],
    ["B", b.name], ["Fecha B", formatDate(b.date)], ["Moto B", `${b.motorcycle.brand} ${b.motorcycle.model}`],
  ]);
  const diffs = diffRecords("setups", a as unknown as Record<string, unknown>, b as unknown as Record<string, unknown>).filter((d) => d.field.name !== "notes");
  const changed = diffs.filter((d) => d.changed);
  r.heading(`Parámetros (${changed.length} modificados)`);
  r.table(
    ["Grupo", "Parámetro", "A", "B", "Diferencia"],
    diffs.map((d) => [
      d.field.group ?? "",
      d.field.label,
      v(d.a, d.field.unit),
      v(d.b, d.field.unit),
      d.changed ? (d.delta != null ? `${d.delta > 0 ? "+" : ""}${formatNumber(d.delta)}` : "cambiado") : "=",
    ]),
    [2, 4, 2, 2, 2],
  );
  r.heading("Observaciones");
  r.paragraph(`A: ${a.notes || "sin observaciones"}`);
  r.paragraph(`B: ${b.notes || "sin observaciones"}`);
  r.notesBox("Notas del mecánico", 90);
  return { bytes: await r.save(), filename: `racesetup-comparativa-${slug(a.name)}-vs-${slug(b.name)}.pdf` };
}

export async function trackdayReport(userId: string, id: string) {
  const td = await prisma.trackday.findFirst({
    where: { id, userId },
    include: {
      circuit: true,
      motorcycle: true,
      ridingSessions: { orderBy: { number: "asc" }, include: { laps: { orderBy: { lapNumber: "asc" } }, setup: true, frontTire: true, rearTire: true } },
    },
  });
  if (!td) throw new ApiError(404, "No encontrado.");
  const r = await Report.create("Informe de jornada", `${td.circuit.name} · ${formatDate(td.date)}`);
  r.heading("Jornada");
  r.keyValues([
    ["Circuito", td.circuit.name],
    ["Fecha", formatDate(td.date, { dateStyle: "long" })],
    ["Moto", td.motorcycle ? `${td.motorcycle.brand} ${td.motorcycle.model}` : "—"],
    ["Meteorología", td.weather ? optionLabel(WEATHER, td.weather) : "—"],
    ["Pista", td.trackCondition ? optionLabel(TRACK_CONDITION, td.trackCondition) : "—"],
    ["Organizador", v(td.organizer)],
    ["Temp. ambiente", v(td.ambientTempC, "°C")],
    ["Temp. pista", v(td.trackTempC, "°C")],
    ["Tandas", String(td.ridingSessions.length)],
  ]);
  const all = sessionStats(td.ridingSessions.flatMap((s) => s.laps));
  r.heading("Resumen de tiempos");
  r.table(
    ["Tanda", "Vueltas", "Mejor", "Media", "Mediana", "Desv.", "Teórica", "Setup"],
    td.ridingSessions.map((s) => {
      const st = sessionStats(s.laps);
      return [s.name || `Tanda ${s.number}`, `${st.validCount}/${st.lapCount}`, formatLap(st.bestMs), formatLap(st.avgMs), formatLap(st.medianMs), st.stdDevMs != null ? formatLap(st.stdDevMs) : "—", formatLap(st.theoreticalBestMs), s.setup?.name ?? "—"];
    }),
    [2.2, 1.2, 1.4, 1.4, 1.4, 1.2, 1.4, 2.6],
    { monoCols: [2, 3, 4, 5, 6] },
  );
  r.paragraph(`Mejor vuelta del día: ${formatLap(all.bestMs)}. Suma de mejores sectores: ${formatLap(all.theoreticalBestMs)}.`, 9);
  for (const s of td.ridingSessions) {
    r.heading(`${s.name || `Tanda ${s.number}`}${s.startTime ? ` · ${s.startTime}` : ""}`);
    r.keyValues([
      ["Setup", s.setup?.name ?? "—"],
      ["Neumático del.", s.frontTire ? `${s.frontTire.brand} ${s.frontTire.model}` : "—"],
      ["Neumático tras.", s.rearTire ? `${s.rearTire.brand} ${s.rearTire.model}` : "—"],
      ["Presión del. frío/cal.", `${v(s.frontPressureCold)} / ${v(s.frontPressureHot)} bar`],
      ["Presión tras. frío/cal.", `${v(s.rearPressureCold)} / ${v(s.rearPressureHot)} bar`],
      ["Temp. pista", v(s.trackTempC ?? td.trackTempC, "°C")],
    ]);
    const st = sessionStats(s.laps);
    if (s.laps.length) {
      const maxSectors = Math.max(0, ...s.laps.map((l) => l.sectorsMs.length));
      const head = ["Vuelta", "Tiempo", "Dif. mejor", ...Array.from({ length: maxSectors }, (_, i) => `S${i + 1}`), "Válida"];
      const best = s.laps.findIndex((l) => l.valid && l.timeMs === st.bestMs);
      r.table(
        head,
        s.laps.map((l) => [String(l.lapNumber), formatLap(l.timeMs), st.bestMs != null ? formatDelta(l.timeMs - st.bestMs) : "—", ...Array.from({ length: maxSectors }, (_, i) => formatLap(l.sectorsMs[i])), l.valid ? "Sí" : "No"]),
        undefined,
        { monoCols: [1, 2, 3, 4, 5, 6, 7], highlightRow: best >= 0 ? best : undefined },
      );
    } else r.paragraph("Sin tiempos registrados.", 9);
    if (s.notes) r.paragraph(`Observaciones: ${s.notes}`, 9);
  }
  const setups = [...new Map(td.ridingSessions.filter((s) => s.setup).map((s) => [s.setup!.id, s.setup!])).values()];
  for (const s of setups) {
    r.newPage();
    r.heading(`Setup utilizado: ${s.name}`);
    setupSections(r, s as unknown as Record<string, unknown>);
    if (s.notes) r.paragraph(`Observaciones: ${s.notes}`);
  }
  if (td.notes) {
    r.heading("Observaciones de la jornada");
    r.paragraph(td.notes);
  }
  r.notesBox("Notas del mecánico");
  return { bytes: await r.save(), filename: `racesetup-jornada-${slug(td.circuit.name)}-${td.date.toISOString().slice(0, 10)}.pdf` };
}

export async function tireReport(userId: string) {
  const tires = await prisma.tire.findMany({ where: { userId }, include: { logs: { orderBy: { date: "asc" } }, motorcycle: true }, orderBy: [{ status: "asc" }, { createdAt: "desc" }] });
  const r = await Report.create("Informe de neumáticos", `${tires.length} neumáticos registrados`);
  r.heading("Inventario");
  r.table(
    ["Pos.", "Marca / modelo", "Medida", "Compuesto", "Estado", "Desgaste", "Moto"],
    tires.map((t) => [optionLabel(TIRE_POSITION, t.position), `${t.brand} ${t.model}`, t.size ?? "—", t.compound ?? "—", t.status.replace("_", " ").toLowerCase(), v(t.wearPercent, "%"), t.motorcycle ? `${t.motorcycle.brand} ${t.motorcycle.model}` : "—"]),
    [1.2, 3, 2, 1.6, 1.5, 1.3, 2.6],
  );
  for (const t of tires.filter((x) => x.logs.length)) {
    r.heading(`Historial · ${t.brand} ${t.model} (${optionLabel(TIRE_POSITION, t.position)})`);
    r.table(["Fecha", "Frío (bar)", "Caliente (bar)", "Temp. °C", "Desgaste", "Vueltas", "Notas"], t.logs.map((l) => [formatDate(l.date), v(l.pressureCold), v(l.pressureHot), v(l.temperatureC), v(l.wearPercent, "%"), v(l.laps), l.notes ?? ""]), [1.8, 1.3, 1.5, 1.2, 1.2, 1.1, 3.5]);
  }
  return { bytes: await r.save(), filename: "racesetup-neumaticos.pdf" };
}

function slug(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "informe";
}
