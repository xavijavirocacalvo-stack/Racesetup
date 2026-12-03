import { describe, expect, it } from "vitest";
import { isAdjustmentRequest, violatesOutputPolicy } from "@/lib/assistant/safety";

describe("política de seguridad del asistente", () => {
  it.each([
    "¿Cuántos clics de rebote debo poner?",
    "qué presión pongo atrás",
    "recomiéndame un ajuste de suspensión",
    "¿Cómo ajusto la horquilla para frenar mejor?",
    "cuál es el mejor setup para Jerez",
    "sube la precarga de la horquilla",
  ])("bloquea peticiones de ajuste: %s", (q) => expect(isAdjustmentRequest(q)).toBe(true));
  it.each(["¿Qué es el SAG?", "resume mi última jornada", "explica el rebote", "¿qué registros tengo incompletos?"])("permite consultas informativas: %s", (q) =>
    expect(isAdjustmentRequest(q)).toBe(false),
  );
  it("filtra salidas imperativas", () => {
    expect(violatesOutputPolicy("Sube 2 clics el rebote")).toBe(true);
    expect(violatesOutputPolicy("El rebote controla la extensión")).toBe(false);
  });
});
