import { parseLap } from "@/lib/format";

/**
 * Importación de tiempos desde CSV.
 *
 * RACESETUP NO declara compatibilidad con ningún dispositivo comercial concreto.
 * Se admite:
 *  1) Formato propio RACESETUP CSV v1 (cabeceras: lap,time,s1,s2,...,valid).
 *  2) Cualquier CSV/TSV genérico con una columna de vuelta y otra de tiempo, mediante
 *     mapeo de columnas indicado por el usuario (muchas herramientas permiten exportar así).
 */

export type ColumnMapping = { lap?: number | null; time: number; sectors?: number[]; valid?: number | null };

export type ParsedCsv = { headers: string[]; rows: string[][]; delimiter: string };

export type ImportedLap = { lapNumber: number; timeMs: number; sectorsMs: number[]; valid: boolean };

export type ImportResult = { laps: ImportedLap[]; errors: { line: number; message: string }[] };

export const MAX_IMPORT_BYTES = 1_000_000;
export const MAX_IMPORT_LAPS = 1000;

function detectDelimiter(line: string): string {
  const candidates = [";", ",", "\t", "|"];
  return candidates.map((d) => [d, line.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];
}

function splitLine(line: string, d: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q;
    } else if (c === d && !q) { out.push(cur.trim()); cur = ""; } else cur += c;
  }
  out.push(cur.trim());
  return out;
}

export function parseCsv(text: string): ParsedCsv {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#"));
  if (!lines.length) return { headers: [], rows: [], delimiter: "," };
  const delimiter = detectDelimiter(lines[0]);
  const headers = splitLine(lines[0], delimiter);
  const rows = lines.slice(1).map((l) => splitLine(l, delimiter));
  return { headers, rows, delimiter };
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

/** Sugiere un mapeo a partir de nombres de cabecera habituales. El usuario siempre puede corregirlo. */
export function guessMapping(headers: string[]): ColumnMapping | null {
  const h = headers.map(norm);
  const find = (names: string[]) => {
    const i = h.findIndex((x) => names.includes(x));
    return i >= 0 ? i : null;
  };
  const time = find(["time", "laptime", "tiempo", "tiempovuelta", "lap_time", "tiempodevuelta"]);
  if (time == null) return null;
  const lap = find(["lap", "vuelta", "lapnumber", "numvuelta", "n", "no"]);
  const sectors = h.map((x, i) => (/^(s|sector|sec|split|parcial)\d+$/.test(x) ? i : -1)).filter((i) => i >= 0);
  const valid = find(["valid", "valida", "ok"]);
  return { time, lap, sectors, valid };
}

export function applyMapping(parsed: ParsedCsv, mapping: ColumnMapping): ImportResult {
  const laps: ImportedLap[] = [];
  const errors: { line: number; message: string }[] = [];
  parsed.rows.forEach((row, idx) => {
    const line = idx + 2;
    if (laps.length >= MAX_IMPORT_LAPS) {
      if (laps.length === MAX_IMPORT_LAPS && !errors.some((e) => e.message.includes("máximo"))) errors.push({ line, message: `Se ha alcanzado el máximo de ${MAX_IMPORT_LAPS} vueltas.` });
      return;
    }
    const timeMs = parseLap(row[mapping.time] ?? "");
    if (timeMs == null || timeMs < 1000 || timeMs > 3_600_000) {
      errors.push({ line, message: `Tiempo no reconocido: "${row[mapping.time] ?? ""}"` });
      return;
    }
    const lapRaw = mapping.lap != null ? Number(String(row[mapping.lap]).replace(/[^\d]/g, "")) : NaN;
    const lapNumber = Number.isFinite(lapRaw) && lapRaw > 0 && lapRaw < 1000 ? lapRaw : laps.length + 1;
    const sectorsMs: number[] = [];
    let sectorError = false;
    for (const si of mapping.sectors ?? []) {
      const raw = row[si];
      if (raw == null || raw === "") continue;
      const v = parseLap(raw);
      if (v == null) sectorError = true;
      else sectorsMs.push(v);
    }
    if (sectorError) errors.push({ line, message: "Algún sector no es válido; se ha importado la vuelta sin sectores." });
    const validRaw = mapping.valid != null ? norm(row[mapping.valid] ?? "") : "";
    const valid = !["0", "no", "false", "n", "invalida", "invalid"].includes(validRaw);
    laps.push({ lapNumber, timeMs, sectorsMs: sectorError ? [] : sectorsMs, valid });
  });
  return { laps, errors };
}

export const RACESETUP_CSV_TEMPLATE = "lap;time;s1;s2;s3;valid\n1;1:48.512;34.101;37.002;37.409;1\n2;1:45.230;33.050;36.120;36.060;1\n";
