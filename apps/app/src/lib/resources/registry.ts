import { FIELDS } from "./fields";

export type ResourceConfig = {
  key: string;
  model: string;
  label: string;
  plural: string;
  /** Filtros permitidos por query string (?motorcycleId=...) */
  filters: string[];
  orderBy: object | object[];
  include?: object;
};

export const RESOURCES: Record<string, ResourceConfig> = {
  motorcycles: {
    key: "motorcycles", model: "motorcycle", label: "Moto", plural: "Motos", filters: ["category"],
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { setups: true, trackdays: true, components: true, geometry: true } } },
  },
  components: {
    key: "components", model: "component", label: "Componente", plural: "Componentes", filters: ["motorcycleId"],
    orderBy: { createdAt: "desc" },
  },
  setups: {
    key: "setups", model: "suspensionSetup", label: "Setup", plural: "Setups", filters: ["motorcycleId"],
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: { motorcycle: { select: { id: true, brand: true, model: true, nickname: true } }, _count: { select: { ridingSessions: true } } },
  },
  geometry: {
    key: "geometry", model: "geometryRecord", label: "Medición de geometría", plural: "Geometría", filters: ["motorcycleId"],
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: { motorcycle: { select: { id: true, brand: true, model: true, nickname: true } } },
  },
  tires: {
    key: "tires", model: "tire", label: "Neumático", plural: "Neumáticos", filters: ["motorcycleId", "status", "position"],
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { motorcycle: { select: { id: true, brand: true, model: true, nickname: true } }, _count: { select: { logs: true } } },
  },
  tireLogs: {
    key: "tireLogs", model: "tireLog", label: "Registro de neumático", plural: "Historial de neumáticos", filters: ["tireId"],
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: { tire: { select: { id: true, brand: true, model: true, position: true } } },
  },
  circuits: {
    key: "circuits", model: "circuit", label: "Circuito", plural: "Circuitos", filters: [],
    orderBy: { name: "asc" },
    include: { _count: { select: { trackdays: true } } },
  },
  trackdays: {
    key: "trackdays", model: "trackday", label: "Jornada", plural: "Jornadas", filters: ["circuitId", "motorcycleId"],
    orderBy: [{ date: "desc" }],
    include: {
      circuit: { select: { id: true, name: true } },
      motorcycle: { select: { id: true, brand: true, model: true, nickname: true } },
      _count: { select: { ridingSessions: true } },
    },
  },
  sessions: {
    key: "sessions", model: "ridingSession", label: "Tanda", plural: "Tandas", filters: ["trackdayId", "setupId"],
    orderBy: [{ number: "asc" }],
    include: {
      setup: { select: { id: true, name: true } },
      frontTire: { select: { id: true, brand: true, model: true } },
      rearTire: { select: { id: true, brand: true, model: true } },
      _count: { select: { laps: true } },
    },
  },
  laps: {
    key: "laps", model: "lap", label: "Vuelta", plural: "Vueltas", filters: ["sessionId"],
    orderBy: [{ lapNumber: "asc" }],
  },
};

export function getResource(key: string): ResourceConfig | null {
  return Object.prototype.hasOwnProperty.call(RESOURCES, key) ? RESOURCES[key] : null;
}

/** Campos de tipo referencia → recurso referenciado (para validar propiedad). */
export function refFields(resource: string): Record<string, string> {
  return Object.fromEntries((FIELDS[resource] ?? []).filter((f) => f.type === "ref" && f.ref).map((f) => [f.name, f.ref!]));
}
