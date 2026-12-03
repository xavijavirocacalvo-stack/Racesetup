import { describe, expect, it } from "vitest";
import { formatDelta, formatLap, parseLap, parseSectors } from "@/lib/format";

describe("tiempos de vuelta", () => {
  it("parsea formatos habituales", () => {
    expect(parseLap("1:42.345")).toBe(102345);
    expect(parseLap("1:42,345")).toBe(102345);
    expect(parseLap("1.42.345")).toBe(102345);
    expect(parseLap("01:42.3")).toBe(102300);
    expect(parseLap("102.345")).toBe(102345);
    expect(parseLap("52.1")).toBe(52100);
    expect(parseLap("2:05")).toBe(125000);
  });
  it("rechaza entradas inválidas", () => {
    for (const v of ["", "abc", "1:72.000", "1:2:3:4", "-5"]) expect(parseLap(v)).toBeNull();
  });
  it("formatea y es reversible", () => {
    expect(formatLap(102345)).toBe("1:42.345");
    expect(formatLap(52100)).toBe("52.100");
    expect(parseLap(formatLap(98765))).toBe(98765);
    expect(formatDelta(-345)).toBe("−0.345");
    expect(formatDelta(1200)).toBe("+1.200");
  });
  it("parsea sectores", () => {
    expect(parseSectors("31.2; 35.4; 35.7")).toEqual([31200, 35400, 35700]);
    expect(parseSectors("31.2 35.4")).toEqual([31200, 35400]);
    expect(parseSectors("31.2; xx")).toBeNull();
  });
});
