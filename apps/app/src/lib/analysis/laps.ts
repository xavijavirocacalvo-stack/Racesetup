/** Análisis estadístico de vueltas. Funciones puras, sin efectos ni datos inventados. */

export type LapLike = { lapNumber: number; timeMs: number; sectorsMs?: number[]; valid?: boolean };

export type SessionStats = {
  lapCount: number;
  validCount: number;
  bestMs: number | null;
  bestLap: number | null;
  avgMs: number | null;
  medianMs: number | null;
  stdDevMs: number | null;
  /** Media de vueltas válidas dentro del 107 % de la mejor (excluye vueltas lentas/tráfico) */
  consistencyMs: number | null;
  bestSectorsMs: number[];
  theoreticalBestMs: number | null;
  sectorCount: number;
};

export function sessionStats(laps: LapLike[]): SessionStats {
  const valid = laps.filter((l) => l.valid !== false && l.timeMs > 0);
  const times = valid.map((l) => l.timeMs);
  const best = times.length ? Math.min(...times) : null;
  const bestLap = best != null ? valid.find((l) => l.timeMs === best)!.lapNumber : null;
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  const sorted = [...times].sort((a, b) => a - b);
  const median = sorted.length ? (sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2) : null;
  const std = times.length > 1 && avg != null ? Math.sqrt(times.reduce((a, t) => a + (t - avg) ** 2, 0) / (times.length - 1)) : null;
  const within = best != null ? times.filter((t) => t <= best * 1.07) : [];
  const consistency = within.length > 1 ? Math.sqrt(within.reduce((a, t, _, arr) => {
    const m = arr.reduce((x, y) => x + y, 0) / arr.length;
    return a + (t - m) ** 2;
  }, 0) / (within.length - 1)) : null;

  // Sectores: solo se consideran vueltas con el número de sectores más habitual.
  const counts = new Map<number, number>();
  for (const l of valid) if (l.sectorsMs?.length) counts.set(l.sectorsMs.length, (counts.get(l.sectorsMs.length) ?? 0) + 1);
  const sectorCount = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
  const bestSectors: number[] = [];
  if (sectorCount) {
    for (let i = 0; i < sectorCount; i++) {
      const vals = valid.filter((l) => l.sectorsMs?.length === sectorCount).map((l) => l.sectorsMs![i]);
      bestSectors.push(Math.min(...vals));
    }
  }
  const theoretical = bestSectors.length ? bestSectors.reduce((a, b) => a + b, 0) : null;

  return {
    lapCount: laps.length,
    validCount: valid.length,
    bestMs: best,
    bestLap,
    avgMs: avg != null ? Math.round(avg) : null,
    medianMs: median != null ? Math.round(median) : null,
    stdDevMs: std != null ? Math.round(std) : null,
    consistencyMs: consistency != null ? Math.round(consistency) : null,
    bestSectorsMs: bestSectors,
    theoreticalBestMs: theoretical,
    sectorCount,
  };
}

export type SessionComparison = {
  a: SessionStats;
  b: SessionStats;
  bestDeltaMs: number | null;
  avgDeltaMs: number | null;
  consistencyDeltaMs: number | null;
  sectorDeltasMs: (number | null)[];
  /** Diferencias objetivas en formato texto, sin interpretación mecánica. */
  findings: string[];
};

export function compareSessions(a: LapLike[], b: LapLike[], fmt: (ms: number) => string): SessionComparison {
  const sa = sessionStats(a);
  const sb = sessionStats(b);
  const d = (x: number | null, y: number | null) => (x != null && y != null ? y - x : null);
  const sectorDeltas: (number | null)[] = [];
  const n = Math.max(sa.bestSectorsMs.length, sb.bestSectorsMs.length);
  for (let i = 0; i < n; i++) sectorDeltas.push(d(sa.bestSectorsMs[i] ?? null, sb.bestSectorsMs[i] ?? null));
  const findings: string[] = [];
  const bd = d(sa.bestMs, sb.bestMs);
  if (bd != null) findings.push(bd < 0 ? `La mejor vuelta de B es ${fmt(-bd)} s más rápida que la de A.` : bd > 0 ? `La mejor vuelta de A es ${fmt(bd)} s más rápida que la de B.` : "Ambas tandas tienen la misma mejor vuelta.");
  const ad = d(sa.avgMs, sb.avgMs);
  if (ad != null && ad !== 0) findings.push(`El ritmo medio (vueltas válidas) es ${fmt(Math.abs(ad))} s ${ad < 0 ? "mejor en B" : "mejor en A"}.`);
  const cd = d(sa.consistencyMs, sb.consistencyMs);
  if (cd != null && cd !== 0) findings.push(`La dispersión de tiempos es ${cd < 0 ? "menor en B" : "menor en A"} (${fmt(Math.abs(cd))} s de diferencia en desviación).`);
  sectorDeltas.forEach((sd, i) => {
    if (sd != null && Math.abs(sd) >= 50) findings.push(`Sector ${i + 1}: el mejor parcial ${sd < 0 ? "de B" : "de A"} es ${fmt(Math.abs(sd))} s más rápido.`);
  });
  if (sa.validCount < 3 || sb.validCount < 3) findings.push("Alguna de las tandas tiene menos de 3 vueltas válidas: las comparaciones de ritmo son poco representativas.");
  return { a: sa, b: sb, bestDeltaMs: bd, avgDeltaMs: ad, consistencyDeltaMs: cd, sectorDeltasMs: sectorDeltas, findings };
}
