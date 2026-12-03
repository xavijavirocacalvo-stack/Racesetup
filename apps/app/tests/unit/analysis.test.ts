import { describe, expect, it } from "vitest";
import { compareSessions, sessionStats } from "@/lib/analysis/laps";
import { diffRecords, missingImportant } from "@/lib/analysis/setups";
import { formatLap } from "@/lib/format";

const laps = [
  { lapNumber: 1, timeMs: 110000, sectorsMs: [36000, 38000, 36000], valid: false },
  { lapNumber: 2, timeMs: 105000, sectorsMs: [34000, 36000, 35000], valid: true },
  { lapNumber: 3, timeMs: 104000, sectorsMs: [34500, 35000, 34500], valid: true },
  { lapNumber: 4, timeMs: 106000, sectorsMs: [33500, 37000, 35500], valid: true },
];

describe("estadísticas de tanda", () => {
  it("calcula mejor vuelta, media y mejores sectores excluyendo vueltas no válidas", () => {
    const s = sessionStats(laps);
    expect(s.bestMs).toBe(104000);
    expect(s.bestLap).toBe(3);
    expect(s.validCount).toBe(3);
    expect(s.avgMs).toBe(105000);
    expect(s.bestSectorsMs).toEqual([33500, 35000, 34500]);
    expect(s.theoreticalBestMs).toBe(103000);
    expect(s.stdDevMs).toBe(1000);
  });
  it("maneja tandas vacías", () => {
    const s = sessionStats([]);
    expect(s.bestMs).toBeNull();
    expect(s.theoreticalBestMs).toBeNull();
  });
  it("compara tandas e identifica diferencias", () => {
    const b = laps.map((l) => ({ ...l, timeMs: l.timeMs - 500, sectorsMs: l.sectorsMs.map((x, i) => (i === 1 ? x - 500 : x)) }));
    const c = compareSessions(laps, b, (ms) => formatLap(ms));
    expect(c.bestDeltaMs).toBe(-500);
    expect(c.sectorDeltasMs).toEqual([0, -500, 0]);
    expect(c.findings[0]).toContain("B es 0.500 s más rápida");
  });
});

describe("diferencias de setups", () => {
  it("detecta parámetros cambiados con su delta", () => {
    const d = diffRecords("setups", { forkRebound: 9, shockRebound: 10, notes: "a" }, { forkRebound: 9, shockRebound: 8, notes: "b" });
    const changed = d.filter((x) => x.changed).map((x) => x.field.name);
    expect(changed).toContain("shockRebound");
    expect(changed).not.toContain("forkRebound");
    expect(d.find((x) => x.field.name === "shockRebound")!.delta).toBe(-2);
  });
  it("lista campos importantes vacíos", () => {
    const m = missingImportant("motorcycles", { brand: "X", model: "Y", year: null });
    expect(m.map((f) => f.name)).toEqual(expect.arrayContaining(["year", "displacement"]));
  });
});
