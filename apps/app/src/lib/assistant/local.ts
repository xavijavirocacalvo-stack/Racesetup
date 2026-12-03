import { prisma } from "@/lib/db";
import { glossary, optionLabel, WEATHER, TRACK_CONDITION } from "@/lib/resources/fields";
import { diffRecords, missingImportant } from "@/lib/analysis/setups";
import { sessionStats } from "@/lib/analysis/laps";
import { formatDate, formatDelta, formatLap, formatNumber } from "@/lib/format";
import { isAdjustmentRequest, SAFETY_NOTICE } from "./safety";
import type { AssistantProvider, AssistantRequest, AssistantResponse, Block } from "./types";

const PROVIDER = "local-rules-v1";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function respond(title: string, blocks: Block[], sources: string[], followUps?: AssistantResponse["followUps"]): AssistantResponse {
  return { title, blocks, sources, provider: PROVIDER, followUps };
}

function fmtValue(v: unknown, unit?: string, options?: { value: string; label: string }[]) {
  if (v == null || v === "") return "—";
  if (options) return optionLabel(options, v);
  if (typeof v === "number") return formatNumber(v, unit);
  if (v instanceof Date) return formatDate(v);
  return String(v);
}

/* ───────────── Explicar parámetros ───────────── */
export function explain(term?: string): AssistantResponse {
  const g = glossary();
  if (!term?.trim()) {
    return respond("Parámetros que puedo explicarte", [
      { type: "text", text: "Escribe el nombre de un parámetro (por ejemplo «rebote», «SAG», «precarga» o «avance») o elige uno:" },
      { type: "list", items: [...new Set(g.map((x) => x.label))].slice(0, 30) },
    ], ["Glosario interno de RACESETUP"]);
  }
  const q = norm(term);
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  const scored = g
    .map((x) => {
      const hay = norm(`${x.label} ${x.help}`);
      const label = norm(x.label);
      const score = words.reduce((a, w) => a + (label.includes(w) ? 3 : hay.includes(w) ? 1 : 0), 0);
      return { x, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!scored.length) {
    return respond("No encuentro ese parámetro", [
      { type: "text", text: `No tengo una explicación para «${term}». Prueba con: SAG, precarga, compresión, rebote, altura de horquilla, distancia entre ejes, lanzamiento, avance o presión en frío.` },
    ], ["Glosario interno de RACESETUP"]);
  }
  const top = scored.filter((s) => s.score >= scored[0].score - 1).slice(0, 4);
  const seen = new Set<string>();
  const blocks: Block[] = [];
  for (const { x } of top) {
    if (seen.has(x.label)) continue;
    seen.add(x.label);
    blocks.push({ type: "text", text: `**${x.label}**${x.unit ? ` (${x.unit})` : ""}: ${x.help}` });
  }
  blocks.push({ type: "notice", tone: "info", text: "Son explicaciones generales. Cada fabricante define rangos y procedimientos propios: consulta el manual de tu suspensión." });
  return respond(`Qué significa: ${term}`, blocks, ["Glosario interno de RACESETUP"]);
}

/* ───────────── Diferencias entre setups ───────────── */
export async function diffSetups(userId: string, idA?: string, idB?: string): Promise<AssistantResponse> {
  if (!idA || !idB) {
    return respond("Elige dos setups", [{ type: "text", text: "Selecciona dos configuraciones de suspensión para resumir sus diferencias." }], []);
  }
  const [a, b] = await Promise.all([
    prisma.suspensionSetup.findFirst({ where: { id: idA, userId }, include: { motorcycle: true } }),
    prisma.suspensionSetup.findFirst({ where: { id: idB, userId }, include: { motorcycle: true } }),
  ]);
  if (!a || !b) return respond("No encuentro esos setups", [{ type: "text", text: "Alguno de los setups no existe en tu cuenta." }], []);
  const diffs = diffRecords("setups", a as unknown as Record<string, unknown>, b as unknown as Record<string, unknown>);
  const changed = diffs.filter((d) => d.changed && d.field.name !== "notes");
  const blocks: Block[] = [];
  if (a.motorcycleId !== b.motorcycleId) blocks.push({ type: "notice", tone: "warning", text: "Los setups pertenecen a motos distintas: la comparación solo tiene valor orientativo." });
  if (!changed.length) {
    blocks.push({ type: "text", text: `«${a.name}» y «${b.name}» tienen los mismos valores registrados.` });
  } else {
    blocks.push({ type: "text", text: `Hay ${changed.length} parámetro(s) distintos entre «${a.name}» (${formatDate(a.date)}) y «${b.name}» (${formatDate(b.date)}):` });
    blocks.push({
      type: "table",
      head: ["Parámetro", "A", "B", "Diferencia"],
      rows: changed.map((d) => [
        d.field.label,
        fmtValue(d.a, d.field.unit),
        fmtValue(d.b, d.field.unit),
        d.delta != null ? `${d.delta > 0 ? "+" : ""}${formatNumber(d.delta)}${d.field.unit ? ` ${d.field.unit}` : ""}` : d.a == null ? "añadido en B" : d.b == null ? "sin dato en B" : "cambiado",
      ]),
    });
    const groups = [...new Set(changed.map((d) => d.field.group).filter(Boolean))];
    blocks.push({ type: "text", text: `Zonas modificadas: ${groups.join(", ")}.` });
  }
  const onlyOne = diffs.filter((d) => (d.a == null) !== (d.b == null) && d.field.important);
  if (onlyOne.length) blocks.push({ type: "notice", tone: "info", text: `Hay parámetros importantes registrados solo en uno de los setups (${onlyOne.map((d) => d.field.label).join(", ")}). Completa ambos para que la comparación sea fiable.` });
  if (a.notes || b.notes) blocks.push({ type: "list", items: [a.notes ? `Observaciones A: ${a.notes}` : "A sin observaciones", b.notes ? `Observaciones B: ${b.notes}` : "B sin observaciones"] });
  blocks.push({ type: "notice", tone: "safety", text: "Este resumen describe diferencias registradas; no indica qué configuración es mejor ni qué cambiar." });
  return respond("Diferencias entre setups", blocks, [`Setup «${a.name}»`, `Setup «${b.name}»`]);
}

/* ───────────── Registros incompletos ───────────── */
export async function incomplete(userId: string): Promise<AssistantResponse> {
  const [motos, setups, tires, trackdays] = await Promise.all([
    prisma.motorcycle.findMany({ where: { userId } }),
    prisma.suspensionSetup.findMany({ where: { userId }, include: { motorcycle: { select: { brand: true, model: true } } } }),
    prisma.tire.findMany({ where: { userId, status: { not: "RETIRADO" } } }),
    prisma.trackday.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 50,
      include: { circuit: true, ridingSessions: { include: { _count: { select: { laps: true } } } } },
    }),
  ]);
  const issues: string[] = [];
  for (const m of motos) {
    const miss = missingImportant("motorcycles", m as unknown as Record<string, unknown>);
    if (miss.length) issues.push(`Moto ${m.brand} ${m.model}: falta ${miss.map((f) => f.label.toLowerCase()).join(", ")}.`);
  }
  for (const s of setups) {
    const miss = missingImportant("setups", s as unknown as Record<string, unknown>);
    if (miss.length) issues.push(`Setup «${s.name}»: faltan ${miss.length} parámetros importantes (${miss.slice(0, 4).map((f) => f.label).join(", ")}${miss.length > 4 ? "…" : ""}).`);
  }
  for (const t of tires) {
    const miss = missingImportant("tires", t as unknown as Record<string, unknown>);
    if (miss.length) issues.push(`Neumático ${t.brand} ${t.model}: falta ${miss.map((f) => f.label.toLowerCase()).join(", ")}.`);
  }
  for (const td of trackdays) {
    const label = `Jornada ${td.circuit.name} (${formatDate(td.date)})`;
    const miss = missingImportant("trackdays", td as unknown as Record<string, unknown>);
    if (miss.length) issues.push(`${label}: falta ${miss.map((f) => f.label.toLowerCase()).join(", ")}.`);
    if (!td.ridingSessions.length) issues.push(`${label}: no tiene tandas registradas.`);
    for (const s of td.ridingSessions) {
      if (!s._count.laps) issues.push(`${label}, tanda ${s.number}: sin tiempos.`);
      const missS = missingImportant("sessions", s as unknown as Record<string, unknown>);
      if (missS.length) issues.push(`${label}, tanda ${s.number}: sin ${missS.map((f) => f.label.toLowerCase()).join(", ")}.`);
    }
  }
  const total = motos.length + setups.length + tires.length + trackdays.length;
  if (!total) return respond("Aún no hay datos", [{ type: "text", text: "Todavía no has registrado motos, setups, neumáticos ni jornadas." }], []);
  const blocks: Block[] = issues.length
    ? [
        { type: "text", text: `He revisado ${total} registros y encontrado ${issues.length} aspecto(s) mejorable(s):` },
        { type: "list", items: issues.slice(0, 60) },
        ...(issues.length > 60 ? [{ type: "text", text: `…y ${issues.length - 60} más.` } as Block] : []),
        { type: "notice", tone: "info", text: "Cuanto más completos sean los registros, más útiles serán las comparaciones y los informes." },
      ]
    : [{ type: "text", text: `He revisado ${total} registros: todos tienen completos los datos importantes. ¡Buen trabajo!` }];
  return respond("Registros incompletos", blocks, [`${motos.length} motos`, `${setups.length} setups`, `${tires.length} neumáticos activos`, `${trackdays.length} jornadas recientes`]);
}

/* ───────────── Resumen de jornada ───────────── */
export async function daySummary(userId: string, trackdayId?: string): Promise<AssistantResponse> {
  const td = await prisma.trackday.findFirst({
    where: { userId, ...(trackdayId ? { id: trackdayId } : {}) },
    orderBy: { date: "desc" },
    include: {
      circuit: true,
      motorcycle: true,
      ridingSessions: { orderBy: { number: "asc" }, include: { laps: true, setup: true, frontTire: true, rearTire: true } },
    },
  });
  if (!td) return respond("Sin jornadas", [{ type: "text", text: "No hay ninguna jornada registrada todavía." }], []);
  const blocks: Block[] = [];
  const cond = [
    td.weather ? optionLabel(WEATHER, td.weather) : null,
    td.trackCondition ? `pista ${optionLabel(TRACK_CONDITION, td.trackCondition).toLowerCase()}` : null,
    td.ambientTempC != null ? `${formatNumber(td.ambientTempC)} °C ambiente` : null,
    td.trackTempC != null ? `${formatNumber(td.trackTempC)} °C en pista` : null,
  ].filter(Boolean);
  blocks.push({
    type: "text",
    text: `Jornada en **${td.circuit.name}** el ${formatDate(td.date, { dateStyle: "full" })}${td.motorcycle ? ` con la ${td.motorcycle.brand} ${td.motorcycle.model}` : ""}. ${cond.length ? `Condiciones: ${cond.join(", ")}.` : "No se registraron condiciones meteorológicas."}`,
  });
  const allLaps = td.ridingSessions.flatMap((s) => s.laps);
  const overall = sessionStats(allLaps);
  if (!td.ridingSessions.length) {
    blocks.push({ type: "notice", tone: "info", text: "No hay tandas registradas en esta jornada." });
  } else {
    blocks.push({
      type: "table",
      head: ["Tanda", "Vueltas", "Mejor", "Media", "Desv.", "Setup", "Presión F/R (frío)"],
      rows: td.ridingSessions.map((s) => {
        const st = sessionStats(s.laps);
        return [
          s.name || `Tanda ${s.number}`,
          `${st.validCount}/${st.lapCount}`,
          formatLap(st.bestMs),
          formatLap(st.avgMs),
          st.stdDevMs != null ? formatLap(st.stdDevMs) : "—",
          s.setup?.name ?? "—",
          `${s.frontPressureCold ?? "—"} / ${s.rearPressureCold ?? "—"}`,
        ];
      }),
    });
    const facts: string[] = [];
    if (overall.bestMs != null) {
      const bestSession = td.ridingSessions.find((s) => s.laps.some((l) => l.timeMs === overall.bestMs && l.valid));
      facts.push(`Mejor vuelta del día: ${formatLap(overall.bestMs)}${bestSession ? ` (tanda ${bestSession.number}, vuelta ${overall.bestLap})` : ""}.`);
    }
    if (overall.theoreticalBestMs != null && overall.bestMs != null && overall.theoreticalBestMs < overall.bestMs) {
      facts.push(`Suma de mejores sectores del día: ${formatLap(overall.theoreticalBestMs)} (${formatDelta(overall.theoreticalBestMs - overall.bestMs)} respecto a la mejor vuelta real).`);
    }
    const bests = td.ridingSessions.map((s) => sessionStats(s.laps).bestMs).filter((x): x is number => x != null);
    if (bests.length >= 2) {
      const first = bests[0];
      const last = bests[bests.length - 1];
      facts.push(`Entre la primera y la última tanda con tiempos, la mejor vuelta varió ${formatDelta(last - first)} s.`);
    }
    for (let i = 1; i < td.ridingSessions.length; i++) {
      const prev = td.ridingSessions[i - 1];
      const cur = td.ridingSessions[i];
      if (prev.setupId && cur.setupId && prev.setupId !== cur.setupId && prev.setup && cur.setup) {
        const changed = diffRecords("setups", prev.setup as unknown as Record<string, unknown>, cur.setup as unknown as Record<string, unknown>).filter((d) => d.changed && d.field.name !== "notes");
        facts.push(`Entre la tanda ${prev.number} y la ${cur.number} cambiaste de setup («${prev.setup.name}» → «${cur.setup.name}»): ${changed.length ? changed.map((d) => d.field.label.toLowerCase()).join(", ") : "sin diferencias de valores"}.`);
      }
      for (const [k, label] of [["frontPressureCold", "presión delantera en frío"], ["rearPressureCold", "presión trasera en frío"]] as const) {
        if (prev[k] != null && cur[k] != null && prev[k] !== cur[k]) facts.push(`Tanda ${cur.number}: ${label} registrada ${formatNumber(prev[k])} → ${formatNumber(cur[k])} bar.`);
      }
    }
    if (facts.length) blocks.push({ type: "list", items: facts });
    const notes = td.ridingSessions.filter((s) => s.notes).map((s) => `Tanda ${s.number}: ${s.notes}`);
    if (td.notes) notes.unshift(`General: ${td.notes}`);
    if (notes.length) {
      blocks.push({ type: "text", text: "Tus observaciones:" });
      blocks.push({ type: "list", items: notes });
    }
  }
  blocks.push({ type: "notice", tone: "safety", text: "Resumen generado exclusivamente a partir de los datos registrados. Las variaciones de tiempo pueden deberse a muchos factores (tráfico, temperatura, ritmo, estado del piloto) y no implican relación causa-efecto con los ajustes." });
  return respond(`Resumen de jornada · ${td.circuit.name}`, blocks, [`Jornada ${formatDate(td.date)}`, `${td.ridingSessions.length} tandas`, `${allLaps.length} vueltas`]);
}

/* ───────────── Interpretar históricos ───────────── */
export async function history(userId: string, circuitId?: string): Promise<AssistantResponse> {
  const trackdays = await prisma.trackday.findMany({
    where: { userId, ...(circuitId ? { circuitId } : {}) },
    orderBy: { date: "asc" },
    include: { circuit: true, ridingSessions: { include: { laps: true, setup: { select: { name: true } } } } },
  });
  if (!trackdays.length) return respond("Sin histórico", [{ type: "text", text: "No hay jornadas suficientes para analizar un histórico." }], []);
  const byCircuit = new Map<string, typeof trackdays>();
  for (const t of trackdays) byCircuit.set(t.circuit.name, [...(byCircuit.get(t.circuit.name) ?? []), t]);
  const blocks: Block[] = [];
  for (const [name, list] of byCircuit) {
    const rows = list.map((t) => {
      const st = sessionStats(t.ridingSessions.flatMap((s) => s.laps));
      return { t, st };
    });
    const withTimes = rows.filter((r) => r.st.bestMs != null);
    blocks.push({ type: "text", text: `**${name}** — ${list.length} jornada(s), ${withTimes.length} con tiempos.` });
    blocks.push({
      type: "table",
      head: ["Fecha", "Mejor", "Media", "Pista °C", "Setups usados"],
      rows: rows.map(({ t, st }) => [
        formatDate(t.date),
        formatLap(st.bestMs),
        formatLap(st.avgMs),
        t.trackTempC != null ? formatNumber(t.trackTempC) : "—",
        [...new Set(t.ridingSessions.map((s) => s.setup?.name).filter(Boolean))].join(", ") || "—",
      ]),
    });
    if (withTimes.length >= 2) {
      const first = withTimes[0];
      const last = withTimes[withTimes.length - 1];
      const best = withTimes.reduce((a, b) => (b.st.bestMs! < a.st.bestMs! ? b : a));
      const facts = [
        `Récord personal registrado: ${formatLap(best.st.bestMs)} el ${formatDate(best.t.date)}.`,
        `Variación entre la primera (${formatDate(first.t.date)}) y la última jornada con tiempos (${formatDate(last.t.date)}): ${formatDelta(last.st.bestMs! - first.st.bestMs!)} s en mejor vuelta.`,
      ];
      const temps = withTimes.map((r) => r.t.trackTempC).filter((x): x is number => x != null);
      if (temps.length >= 2 && Math.max(...temps) - Math.min(...temps) >= 10) {
        facts.push(`La temperatura de pista ha variado ${formatNumber(Math.max(...temps) - Math.min(...temps))} °C entre jornadas: tenlo en cuenta al comparar tiempos.`);
      }
      if (temps.length < withTimes.length) facts.push("Algunas jornadas no tienen temperatura de pista registrada, lo que limita la comparación.");
      blocks.push({ type: "list", items: facts });
    }
  }
  blocks.push({ type: "notice", tone: "safety", text: "Estos datos muestran evolución, no causas. Un cambio de tiempos no demuestra que un ajuste sea mejor o peor." });
  return respond(circuitId ? "Histórico del circuito" : "Histórico de jornadas", blocks, [`${trackdays.length} jornadas`]);
}

/* ───────────── Pregunta libre (enrutado por palabras clave) ───────────── */
function routeQuestion(q: string): AssistantRequest {
  const n = norm(q);
  if (/(incomplet|falta|sin rellenar|vacio|completar)/.test(n)) return { intent: "incomplete" };
  if (/(resumen|resume|resumir).*(jornada|dia|trackday|tandas?)|ultima jornada|como fue/.test(n)) return { intent: "daySummary" };
  if (/(historic|evolucion|progreso|record|he mejorado|mejorado)/.test(n)) return { intent: "history" };
  if (/(diferencia|compar)/.test(n) && /(setup|reglaje|configuracion)/.test(n)) return { intent: "diff" };
  const term = n.replace(/^(que es|que significa|explica(me)?|para que sirve|define|que son)\s+(el|la|los|las)?\s*/, "").replace(/[?¿!.]/g, "").trim();
  return { intent: "explain", term };
}

export const localProvider: AssistantProvider = {
  id: PROVIDER,
  async answer(req, userId) {
    if (isAdjustmentRequest(req.question)) {
      return respond("No puedo recomendar ajustes", [
        { type: "notice", tone: "safety", text: SAFETY_NOTICE },
        { type: "text", text: "Lo que sí puedo hacer con tus datos:" },
        { type: "list", items: ["Explicar qué hace cada parámetro.", "Resumir qué cambió entre dos setups.", "Mostrarte la evolución de tus tiempos y condiciones.", "Detectar registros incompletos para que la información que lleves al técnico sea completa."] },
      ], [], [
        { label: "Explicar parámetros", request: { intent: "explain" } },
        { label: "Resumen última jornada", request: { intent: "daySummary" } },
      ]);
    }
    const r = req.intent === "free" ? { ...routeQuestion(req.question ?? ""), ...pick(req) } : req;
    switch (r.intent) {
      case "explain":
        return explain(r.term ?? req.question);
      case "diff":
        return diffSetups(userId, r.setupA, r.setupB);
      case "incomplete":
        return incomplete(userId);
      case "daySummary":
        return daySummary(userId, r.trackdayId);
      case "history":
        return history(userId, r.circuitId);
      default:
        return explain(req.question);
    }
  },
};

function pick(req: AssistantRequest): Partial<AssistantRequest> {
  const out: Partial<AssistantRequest> = {};
  if (req.setupA) out.setupA = req.setupA;
  if (req.setupB) out.setupB = req.setupB;
  if (req.trackdayId) out.trackdayId = req.trackdayId;
  if (req.circuitId) out.circuitId = req.circuitId;
  return out;
}

