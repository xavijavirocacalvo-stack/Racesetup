/** Rutas de la interfaz por recurso (listado / detalle). */
export const ROUTES: Record<string, { list: string; detail?: (id: string) => string; after?: (item: Record<string, string>) => string }> = {
  motorcycles: { list: "/app/motos", detail: (id) => `/app/motos/${id}` },
  components: { list: "/app/motos", after: (i) => `/app/motos/${i.motorcycleId}` },
  setups: { list: "/app/suspension", detail: (id) => `/app/suspension/${id}` },
  geometry: { list: "/app/geometria", after: () => "/app/geometria" },
  tires: { list: "/app/neumaticos", detail: (id) => `/app/neumaticos/${id}` },
  tireLogs: { list: "/app/neumaticos", after: (i) => `/app/neumaticos/${i.tireId}` },
  circuits: { list: "/app/circuitos", after: () => "/app/circuitos" },
  trackdays: { list: "/app/jornadas", detail: (id) => `/app/jornadas/${id}` },
  sessions: { list: "/app/jornadas", detail: (id) => `/app/tandas/${id}`, after: (i) => `/app/tandas/${i.id}` },
  laps: { list: "/app/tiempos", after: (i) => `/app/tandas/${i.sessionId}` },
};

export function afterSavePath(resource: string, item: Record<string, string>) {
  const r = ROUTES[resource];
  if (!r) return "/app";
  if (r.after) return r.after(item);
  if (r.detail) return r.detail(item.id);
  return r.list;
}
