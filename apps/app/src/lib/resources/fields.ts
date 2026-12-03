/**
 * Definición declarativa de los campos de cada entidad.
 * Es la fuente única para: formularios, validación (zod), etiquetas, unidades,
 * explicaciones de cada parámetro (que también usa el asistente) y el comparador.
 */

export type FieldType = "text" | "textarea" | "number" | "int" | "select" | "date" | "ref" | "boolean" | "laptime" | "sectors";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  unit?: string;
  help?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  maxLength?: number;
  placeholder?: string;
  options?: { value: string; label: string }[];
  ref?: string; // clave de recurso referenciado
  group?: string;
  /** Campo relevante para detectar registros incompletos */
  important?: boolean;
  /** Ocultar en listados/comparador */
  hidden?: boolean;
};

export const MOTO_CATEGORIES = [
  { value: "PITBIKE", label: "Pitbike" },
  { value: "SUPERMOTARD", label: "Supermotard" },
  { value: "SUPERSPORT", label: "Supersport" },
  { value: "SUPERBIKE", label: "Superbike" },
  { value: "NAKED", label: "Naked" },
  { value: "CIRCUITO", label: "Moto preparada para circuito" },
  { value: "OTRA", label: "Otra" },
];

export const WEATHER = [
  { value: "SOLEADO", label: "Soleado" },
  { value: "NUBLADO", label: "Nublado" },
  { value: "LLUVIA", label: "Lluvia" },
  { value: "MIXTO", label: "Variable" },
  { value: "VIENTO", label: "Viento" },
  { value: "CALOR_EXTREMO", label: "Calor extremo" },
  { value: "FRIO", label: "Frío" },
];

export const TRACK_CONDITION = [
  { value: "SECA", label: "Seca" },
  { value: "HUMEDA", label: "Húmeda" },
  { value: "MOJADA", label: "Mojada" },
  { value: "MIXTA", label: "Mixta" },
];

export const TIRE_STATUS = [
  { value: "NUEVO", label: "Nuevo" },
  { value: "EN_USO", label: "En uso" },
  { value: "USADO", label: "Usado (reserva)" },
  { value: "RETIRADO", label: "Retirado" },
];

export const TIRE_POSITION = [
  { value: "FRONT", label: "Delantero" },
  { value: "REAR", label: "Trasero" },
];

export const COMPONENT_TYPES = [
  "Horquilla",
  "Amortiguador",
  "Muelle delantero",
  "Muelle trasero",
  "Cartuchos",
  "Amortiguador de dirección",
  "Frenos",
  "Bomba de freno",
  "Pastillas",
  "Discos",
  "Llantas",
  "Escape",
  "Centralita / mapa",
  "Transmisión",
  "Semimanillares",
  "Estriberas",
  "Basculante",
  "Tijas",
  "Carenado",
  "Otro",
].map((v) => ({ value: v, label: v }));

const CLICK_HELP = "Se cuentan en clics desde totalmente cerrado (girando en sentido horario hasta el tope).";

export const FIELDS: Record<string, FieldDef[]> = {
  motorcycles: [
    { name: "brand", label: "Marca", type: "text", required: true, maxLength: 60, placeholder: "Yamaha", important: true },
    { name: "model", label: "Modelo", type: "text", required: true, maxLength: 80, placeholder: "YZF-R6", important: true },
    { name: "nickname", label: "Alias", type: "text", maxLength: 60, placeholder: "La de carreras" },
    { name: "year", label: "Año", type: "int", min: 1950, max: 2100, important: true },
    { name: "displacement", label: "Cilindrada", type: "int", unit: "cc", min: 0, max: 3000, important: true },
    { name: "category", label: "Categoría", type: "select", options: MOTO_CATEGORIES, required: true },
    { name: "weightKg", label: "Peso en orden de marcha", type: "number", unit: "kg", min: 0, max: 500, help: "Peso de la moto con fluidos. Útil para relacionar muelles y SAG." },
    { name: "notes", label: "Notas", type: "textarea", maxLength: 4000 },
  ],
  components: [
    { name: "motorcycleId", label: "Moto", type: "ref", ref: "motorcycles", required: true },
    { name: "type", label: "Tipo de componente", type: "select", options: COMPONENT_TYPES, required: true },
    { name: "brand", label: "Marca", type: "text", maxLength: 60 },
    { name: "model", label: "Modelo / referencia", type: "text", maxLength: 100 },
    { name: "installedAt", label: "Fecha de montaje", type: "date" },
    { name: "notes", label: "Notas", type: "textarea", maxLength: 2000 },
  ],
  setups: [
    { name: "motorcycleId", label: "Moto", type: "ref", ref: "motorcycles", required: true, group: "General" },
    { name: "name", label: "Nombre del setup", type: "text", required: true, maxLength: 100, placeholder: "Base Jerez seco", group: "General" },
    { name: "date", label: "Fecha", type: "date", group: "General" },
    { name: "forkSpringRate", label: "Muelle horquilla", type: "number", unit: "N/mm", min: 0, max: 50, step: 0.05, group: "Horquilla", important: true,
      help: "Dureza del muelle de la horquilla. Un muelle más duro se hunde menos con la misma carga. Suele venir grabado en el muelle." },
    { name: "forkPreload", label: "Precarga horquilla", type: "number", unit: "mm", min: -50, max: 50, step: 0.5, group: "Horquilla", important: true,
      help: "Compresión inicial del muelle. Cambia la altura en reposo y el SAG, pero NO la dureza del muelle. Anota si lo mides en mm o en vueltas visibles." },
    { name: "forkCompression", label: "Compresión horquilla", type: "number", unit: "clics", min: 0, max: 60, step: 1, group: "Horquilla", important: true,
      help: `Freno hidráulico mientras la horquilla se hunde (al frenar, en baches). ${CLICK_HELP}` },
    { name: "forkCompressionHigh", label: "Compresión alta velocidad (horq.)", type: "number", unit: "clics/vueltas", min: 0, max: 60, step: 0.25, group: "Horquilla",
      help: "Solo en horquillas con doble regulación: controla impactos rápidos (pianos, baches secos)." },
    { name: "forkRebound", label: "Rebote horquilla", type: "number", unit: "clics", min: 0, max: 60, step: 1, group: "Horquilla", important: true,
      help: `Freno hidráulico mientras la horquilla vuelve a extenderse. ${CLICK_HELP}` },
    { name: "forkOilLevel", label: "Nivel de aceite", type: "number", unit: "mm", min: 0, max: 300, step: 1, group: "Horquilla",
      help: "Cámara de aire medida desde el borde de la botella sin muelle. Influye sobre todo al final del recorrido." },
    { name: "forkHeight", label: "Altura de horquilla", type: "number", unit: "mm", min: -20, max: 40, step: 0.5, group: "Horquilla", important: true,
      help: "Cuánto sobresalen las botellas por encima de la tija superior. Modifica la altura delantera y por tanto la geometría." },
    { name: "shockSpringRate", label: "Muelle amortiguador", type: "number", unit: "N/mm", min: 0, max: 250, step: 0.5, group: "Amortiguador", important: true,
      help: "Dureza del muelle trasero. Se elige según el peso de moto + piloto." },
    { name: "shockPreload", label: "Precarga amortiguador", type: "number", unit: "mm", min: -30, max: 40, step: 0.5, group: "Amortiguador", important: true,
      help: "Compresión inicial del muelle trasero. Ajusta el SAG y la altura trasera en reposo, no la dureza." },
    { name: "shockCompression", label: "Compresión amortiguador", type: "number", unit: "clics", min: 0, max: 60, step: 1, group: "Amortiguador", important: true,
      help: `Freno hidráulico cuando el amortiguador se comprime (aceleración, baches). ${CLICK_HELP}` },
    { name: "shockCompressionHigh", label: "Compresión alta velocidad (amort.)", type: "number", unit: "clics/vueltas", min: 0, max: 60, step: 0.25, group: "Amortiguador",
      help: "Solo en amortiguadores con doble regulación: controla impactos rápidos." },
    { name: "shockRebound", label: "Rebote amortiguador", type: "number", unit: "clics", min: 0, max: 60, step: 1, group: "Amortiguador", important: true,
      help: `Freno hidráulico mientras el amortiguador vuelve a extenderse. ${CLICK_HELP}` },
    { name: "shockLength", label: "Longitud amortiguador", type: "number", unit: "mm", min: 0, max: 600, step: 0.5, group: "Amortiguador",
      help: "Distancia entre anclajes, si tu amortiguador permite regularla. Cambia la altura trasera." },
    { name: "sagFrontStatic", label: "SAG delantero estático", type: "number", unit: "mm", min: 0, max: 150, step: 0.5, group: "SAG",
      help: "Cuánto se hunde la horquilla solo con el peso de la moto, desde totalmente extendida." },
    { name: "sagFrontRider", label: "SAG delantero con piloto", type: "number", unit: "mm", min: 0, max: 150, step: 0.5, group: "SAG", important: true,
      help: "Hundimiento delantero con el piloto equipado en posición de conducción." },
    { name: "sagRearStatic", label: "SAG trasero estático", type: "number", unit: "mm", min: 0, max: 150, step: 0.5, group: "SAG",
      help: "Cuánto se hunde la parte trasera solo con el peso de la moto." },
    { name: "sagRearRider", label: "SAG trasero con piloto", type: "number", unit: "mm", min: 0, max: 150, step: 0.5, group: "SAG", important: true,
      help: "Hundimiento trasero con el piloto equipado en posición de conducción." },
    { name: "rearRideHeight", label: "Altura trasera", type: "number", unit: "mm", min: 0, max: 1500, step: 0.5, group: "Alturas",
      help: "Medida trasera según tu propia referencia (p. ej. eje a colín). Usa siempre el mismo punto para poder comparar." },
    { name: "notes", label: "Observaciones", type: "textarea", maxLength: 6000, group: "Observaciones" },
  ],
  geometry: [
    { name: "motorcycleId", label: "Moto", type: "ref", ref: "motorcycles", required: true, group: "General" },
    { name: "date", label: "Fecha de medición", type: "date", group: "General" },
    { name: "label", label: "Etiqueta", type: "text", maxLength: 100, placeholder: "Tras cambiar tijas", group: "General" },
    { name: "forkProtrusion", label: "Altura de horquilla", type: "number", unit: "mm", min: -20, max: 40, step: 0.5, group: "Alturas", important: true,
      help: "Botellas sobresaliendo por encima de la tija superior." },
    { name: "rearRideHeight", label: "Altura trasera", type: "number", unit: "mm", min: 0, max: 1500, step: 0.5, group: "Alturas", important: true,
      help: "Medida desde tu punto de referencia fijo. Anota en notas de medición cuál es." },
    { name: "wheelbase", label: "Distancia entre ejes", type: "number", unit: "mm", min: 800, max: 1800, step: 1, group: "Chasis", important: true,
      help: "Distancia entre el eje delantero y el trasero. Varía con la posición del eje trasero y la cadena." },
    { name: "rakeDeg", label: "Lanzamiento", type: "number", unit: "°", min: 15, max: 40, step: 0.1, group: "Chasis",
      help: "Ángulo de la pipa de dirección respecto a la vertical. Solo si lo has medido o lo da el fabricante." },
    { name: "trail", label: "Avance", type: "number", unit: "mm", min: 0, max: 200, step: 0.5, group: "Chasis",
      help: "Distancia en el suelo entre la prolongación del eje de dirección y el punto de contacto del neumático." },
    { name: "swingarmLength", label: "Longitud de basculante", type: "number", unit: "mm", min: 0, max: 900, step: 0.5, group: "Chasis",
      help: "Del eje del basculante al eje de la rueda trasera." },
    { name: "pivotHeight", label: "Altura del eje del basculante", type: "number", unit: "mm", min: 0, max: 800, step: 0.5, group: "Chasis",
      help: "Solo en chasis con pivote regulable. Indica tu referencia en notas." },
    { name: "rearAxlePosition", label: "Posición del eje trasero", type: "number", unit: "mm", min: -50, max: 100, step: 0.5, group: "Transmisión",
      help: "Posición del eje respecto a la marca de referencia del tensor." },
    { name: "frontSprocket", label: "Piñón", type: "int", unit: "dientes", min: 8, max: 25, group: "Transmisión" },
    { name: "rearSprocket", label: "Corona", type: "int", unit: "dientes", min: 20, max: 70, group: "Transmisión" },
    { name: "chainLinks", label: "Eslabones de cadena", type: "int", min: 60, max: 160, group: "Transmisión" },
    { name: "measurementNotes", label: "Cómo y dónde se midió", type: "textarea", maxLength: 3000, group: "Observaciones",
      help: "Describe puntos de referencia, herramienta y condiciones. Sin esto, las comparaciones pierden valor." },
    { name: "notes", label: "Observaciones", type: "textarea", maxLength: 4000, group: "Observaciones" },
  ],
  tires: [
    { name: "position", label: "Posición", type: "select", options: TIRE_POSITION, required: true },
    { name: "brand", label: "Marca", type: "text", required: true, maxLength: 60, important: true },
    { name: "model", label: "Modelo", type: "text", required: true, maxLength: 80, important: true },
    { name: "size", label: "Medida", type: "text", maxLength: 40, placeholder: "120/70 ZR17", important: true },
    { name: "compound", label: "Compuesto", type: "text", maxLength: 40, placeholder: "Medio / SC1…" },
    { name: "dotCode", label: "DOT / lote", type: "text", maxLength: 30, help: "Código de fabricación del flanco (semana y año)." },
    { name: "motorcycleId", label: "Montado en", type: "ref", ref: "motorcycles" },
    { name: "status", label: "Estado", type: "select", options: TIRE_STATUS, required: true },
    { name: "wearPercent", label: "Desgaste estimado", type: "number", unit: "%", min: 0, max: 100, step: 1,
      help: "Estimación visual del desgaste (0 % = nuevo). Útil para seguir la evolución, no sustituye la revisión del fabricante." },
    { name: "mountedAt", label: "Fecha de montaje", type: "date" },
    { name: "notes", label: "Notas", type: "textarea", maxLength: 3000 },
  ],
  tireLogs: [
    { name: "tireId", label: "Neumático", type: "ref", ref: "tires", required: true },
    { name: "date", label: "Fecha", type: "date" },
    { name: "pressureCold", label: "Presión en frío", type: "number", unit: "bar", min: 0, max: 5, step: 0.01, important: true,
      help: "Presión medida antes de rodar o con el neumático a temperatura ambiente / calentadores (indícalo en notas)." },
    { name: "pressureHot", label: "Presión en caliente", type: "number", unit: "bar", min: 0, max: 5, step: 0.01,
      help: "Presión medida justo al salir de pista." },
    { name: "temperatureC", label: "Temperatura del neumático", type: "number", unit: "°C", min: -20, max: 150, step: 1 },
    { name: "wearPercent", label: "Desgaste", type: "number", unit: "%", min: 0, max: 100, step: 1 },
    { name: "laps", label: "Vueltas acumuladas", type: "int", min: 0, max: 100000 },
    { name: "notes", label: "Notas", type: "textarea", maxLength: 2000 },
  ],
  circuits: [
    { name: "name", label: "Nombre", type: "text", required: true, maxLength: 100 },
    { name: "location", label: "Localidad", type: "text", maxLength: 100 },
    { name: "country", label: "País", type: "text", maxLength: 60 },
    { name: "lengthM", label: "Longitud", type: "int", unit: "m", min: 100, max: 30000 },
    { name: "sectors", label: "Número de sectores", type: "int", min: 1, max: 10, help: "Cuántos parciales registras por vuelta." },
    { name: "notes", label: "Notas", type: "textarea", maxLength: 4000 },
  ],
  trackdays: [
    { name: "circuitId", label: "Circuito", type: "ref", ref: "circuits", required: true },
    { name: "date", label: "Fecha", type: "date", required: true },
    { name: "motorcycleId", label: "Moto", type: "ref", ref: "motorcycles", important: true },
    { name: "organizer", label: "Organizador", type: "text", maxLength: 100 },
    { name: "ambientTempC", label: "Temperatura ambiente", type: "number", unit: "°C", min: -30, max: 60, step: 0.5, important: true },
    { name: "trackTempC", label: "Temperatura de pista", type: "number", unit: "°C", min: -30, max: 90, step: 0.5, important: true },
    { name: "weather", label: "Meteorología", type: "select", options: WEATHER, important: true },
    { name: "trackCondition", label: "Estado de la pista", type: "select", options: TRACK_CONDITION },
    { name: "notes", label: "Observaciones", type: "textarea", maxLength: 6000 },
  ],
  sessions: [
    { name: "trackdayId", label: "Jornada", type: "ref", ref: "trackdays", required: true, hidden: true },
    { name: "number", label: "Nº de tanda", type: "int", min: 1, max: 99, required: true },
    { name: "name", label: "Nombre", type: "text", maxLength: 60, placeholder: "Tanda 1 / Clasificación" },
    { name: "startTime", label: "Hora de salida", type: "text", maxLength: 5, placeholder: "10:30" },
    { name: "setupId", label: "Setup de suspensión", type: "ref", ref: "setups", important: true },
    { name: "frontTireId", label: "Neumático delantero", type: "ref", ref: "tires", important: true },
    { name: "rearTireId", label: "Neumático trasero", type: "ref", ref: "tires", important: true },
    { name: "frontPressureCold", label: "Presión del. en frío", type: "number", unit: "bar", min: 0, max: 5, step: 0.01, important: true },
    { name: "frontPressureHot", label: "Presión del. en caliente", type: "number", unit: "bar", min: 0, max: 5, step: 0.01 },
    { name: "rearPressureCold", label: "Presión tras. en frío", type: "number", unit: "bar", min: 0, max: 5, step: 0.01, important: true },
    { name: "rearPressureHot", label: "Presión tras. en caliente", type: "number", unit: "bar", min: 0, max: 5, step: 0.01 },
    { name: "ambientTempC", label: "Temperatura ambiente", type: "number", unit: "°C", min: -30, max: 60, step: 0.5 },
    { name: "trackTempC", label: "Temperatura de pista", type: "number", unit: "°C", min: -30, max: 90, step: 0.5 },
    { name: "weather", label: "Meteorología", type: "select", options: WEATHER },
    { name: "trackCondition", label: "Estado de la pista", type: "select", options: TRACK_CONDITION },
    { name: "notes", label: "Sensaciones y observaciones", type: "textarea", maxLength: 6000 },
  ],
  laps: [
    { name: "sessionId", label: "Tanda", type: "ref", ref: "sessions", required: true, hidden: true },
    { name: "lapNumber", label: "Vuelta", type: "int", min: 0, max: 999, required: true },
    { name: "timeMs", label: "Tiempo", type: "laptime", required: true, placeholder: "1:42.345" },
    { name: "sectorsMs", label: "Sectores", type: "sectors", placeholder: "31.2; 35.4; 35.7" },
    { name: "valid", label: "Vuelta válida", type: "boolean", help: "Desmarca vueltas de salida/entrada a boxes o con incidencias para excluirlas de las estadísticas." },
    { name: "notes", label: "Notas", type: "text", maxLength: 300 },
  ],
};

export function fieldMap(resource: string): Record<string, FieldDef> {
  return Object.fromEntries((FIELDS[resource] ?? []).map((f) => [f.name, f]));
}

export function optionLabel(options: { value: string; label: string }[] | undefined, value: unknown) {
  return options?.find((o) => o.value === value)?.label ?? (value == null ? "—" : String(value));
}

/** Glosario plano para el asistente: todas las explicaciones de parámetros. */
export function glossary(): { key: string; resource: string; label: string; unit?: string; help: string }[] {
  const out: { key: string; resource: string; label: string; unit?: string; help: string }[] = [];
  for (const [resource, fields] of Object.entries(FIELDS)) {
    for (const f of fields) if (f.help) out.push({ key: `${resource}.${f.name}`, resource, label: f.label, unit: f.unit, help: f.help });
  }
  return out;
}
