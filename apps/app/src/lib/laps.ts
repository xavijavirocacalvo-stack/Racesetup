import { z } from "zod";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { buildSchema } from "@/lib/resources/schema";
import { applyMapping, guessMapping, parseCsv, MAX_IMPORT_BYTES, type ColumnMapping } from "@/lib/telemetry/csv";

async function ownedSession(userId: string, sessionId: string) {
  const s = await prisma.ridingSession.findFirst({ where: { id: sessionId, userId } });
  if (!s) throw new ApiError(404, "Tanda no encontrada.");
  return s;
}

const lapItem = buildSchema("laps", "create").omit({ sessionId: true });

type LapInput = { lapNumber: number; timeMs: number; sectorsMs?: number[]; valid?: boolean; notes?: string | null };

export async function addLaps(userId: string, sessionId: string, input: unknown) {
  await ownedSession(userId, sessionId);
  const body = z.object({ laps: z.array(z.unknown()).min(1).max(500), replace: z.boolean().optional() }).parse(input);
  const laps = body.laps.map((l, i) => {
    const r = lapItem.safeParse(l);
    if (!r.success) throw new ApiError(400, `Vuelta ${i + 1}: ${r.error.issues[0]?.message ?? "datos no válidos"}`);
    return r.data as LapInput;
  });
  return prisma.$transaction(async (tx) => {
    if (body.replace) await tx.lap.deleteMany({ where: { sessionId, userId } });
    await tx.lap.createMany({
      data: laps.map((l) => ({
        userId,
        sessionId,
        lapNumber: l.lapNumber,
        timeMs: l.timeMs,
        sectorsMs: l.sectorsMs ?? [],
        valid: l.valid ?? true,
        notes: l.notes ?? null,
        source: "MANUAL" as const,
      })),
    });
    return tx.lap.count({ where: { sessionId, userId } });
  });
}

const importSchema = z.object({
  csv: z.string().max(MAX_IMPORT_BYTES, "Archivo demasiado grande (máx. 1 MB)"),
  mapping: z
    .object({
      time: z.number().int().min(0),
      lap: z.number().int().min(0).nullable().optional(),
      sectors: z.array(z.number().int().min(0)).max(10).optional(),
      valid: z.number().int().min(0).nullable().optional(),
    })
    .optional(),
  commit: z.boolean().optional(),
  replace: z.boolean().optional(),
});

export async function importLaps(userId: string, sessionId: string, input: unknown) {
  await ownedSession(userId, sessionId);
  const body = importSchema.parse(input);
  const parsed = parseCsv(body.csv);
  if (!parsed.headers.length) throw new ApiError(400, "El archivo está vacío.");
  const mapping: ColumnMapping | null = body.mapping ?? guessMapping(parsed.headers);
  if (!mapping) {
    return {
      headers: parsed.headers,
      sample: parsed.rows.slice(0, 5),
      mapping: null,
      laps: [],
      total: 0,
      errors: [{ line: 1, message: "No se ha detectado la columna de tiempo. Indica el mapeo de columnas." }],
      committed: 0,
    };
  }
  const max = parsed.headers.length - 1;
  for (const i of [mapping.time, mapping.lap ?? 0, mapping.valid ?? 0, ...(mapping.sectors ?? [])]) {
    if (i > max) throw new ApiError(400, "El mapeo de columnas no coincide con el archivo.");
  }
  const result = applyMapping(parsed, mapping);
  let committed = 0;
  if (body.commit) {
    if (!result.laps.length) throw new ApiError(400, "No hay vueltas válidas para importar.");
    await prisma.$transaction(async (tx) => {
      if (body.replace) await tx.lap.deleteMany({ where: { sessionId, userId } });
      const r = await tx.lap.createMany({ data: result.laps.map((l) => ({ ...l, userId, sessionId, source: "IMPORT" as const })) });
      committed = r.count;
    });
  }
  return {
    headers: parsed.headers,
    sample: parsed.rows.slice(0, 5),
    mapping,
    laps: result.laps.slice(0, 200),
    total: result.laps.length,
    errors: result.errors.slice(0, 50),
    committed,
  };
}
