/**
 * Política de seguridad del asistente.
 * El asistente analiza y explica datos registrados. NUNCA prescribe ajustes mecánicos.
 */

export const SAFETY_NOTICE =
  "RACESETUP no recomienda valores ni cambios de ajuste mecánico. Cualquier modificación de suspensión, geometría, presiones o neumáticos debe validarla un técnico cualificado y respetar las indicaciones del fabricante.";

const ADJUSTMENT_PATTERNS = [
  /\b(que|cuant[oa]s?)\b.*\b(clics?|vueltas|precarga|presion|bar|psi|mm|muelle)\b.*\b(pongo|poner|meto|meter|subo|subir|bajo|bajar|quito|quitar|necesito|debo|deberia|recomiendas?)\b/i,
  /\b(recomienda(me)?|recomiendas?|aconsejas?|sugiere(me)?|sugieres)\b.*\b(ajuste|reglaje|setup|presion|clics?|precarga|suspension|muelle|geometria)\b/i,
  /\b(como|que)\b.*\b(ajusto|regulo|reglo|configuro|cambio)\b.*\b(suspension|horquilla|amortiguador|presion|precarga|rebote|compresion|geometria)\b/i,
  /\b(ajusta|cambia|sube|baja)(me)?\b.*\b(rebote|compresion|precarga|presion|horquilla|amortiguador)\b/i,
  /\b(mejor|optim[oa]|ideal)\b.*\b(setup|reglaje|presion|ajuste)\b/i,
];

// Se normaliza (sin tildes) porque \b de JS no trata las vocales acentuadas como letras.
const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function isAdjustmentRequest(text: string | undefined): boolean {
  if (!text) return false;
  const t = normalize(text);
  return ADJUSTMENT_PATTERNS.some((r) => r.test(t));
}

/** Filtro de salida para proveedores generativos futuros: bloquea frases imperativas de ajuste. */
const OUTPUT_BLOCKLIST = /\b(sube|baja|quita|anade|pon|cierra|abre)\s+(\d+|unos?|dos|tres)\s*(clics?|vueltas|mm|bar|psi)\b/i;
export function violatesOutputPolicy(text: string): boolean {
  return OUTPUT_BLOCKLIST.test(normalize(text));
}
