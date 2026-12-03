import { describe, expect, it } from "vitest";
import { applyMapping, guessMapping, parseCsv, RACESETUP_CSV_TEMPLATE } from "@/lib/telemetry/csv";

describe("importación CSV", () => {
  it("lee el formato RACESETUP", () => {
    const p = parseCsv(RACESETUP_CSV_TEMPLATE);
    const m = guessMapping(p.headers)!;
    expect(m).toMatchObject({ time: 1, lap: 0, sectors: [2, 3, 4], valid: 5 });
    const r = applyMapping(p, m);
    expect(r.errors).toEqual([]);
    expect(r.laps[1]).toEqual({ lapNumber: 2, timeMs: 105230, sectorsMs: [33050, 36120, 36060], valid: true });
  });
  it("lee CSV genérico con coma, comillas y cabeceras en español", () => {
    const p = parseCsv('Vuelta,"Tiempo",Notas\n1,"1:50.100","salida"\n2,1:46.900,ok\n3,basura,\n');
    const m = guessMapping(p.headers)!;
    const r = applyMapping(p, m);
    expect(r.laps.map((l) => l.timeMs)).toEqual([110100, 106900]);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0].line).toBe(4);
  });
  it("no adivina si no hay columna de tiempo", () => {
    expect(guessMapping(["a", "b"])).toBeNull();
  });
  it("respeta un mapeo manual", () => {
    const p = parseCsv("x;y\nfoo;1:40.000\n");
    expect(applyMapping(p, { time: 1 }).laps[0].timeMs).toBe(100000);
  });
});
