/** Configuración pública de la web comercial. */
export const SITE = {
  name: "RACESETUP",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://racesetup.example",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  description: "Cuaderno técnico digital para pilotos de moto en circuito: setups de suspensión, geometría, neumáticos, jornadas, tiempos por vuelta, comparador e informes PDF.",
  // Datos del titular: DEBEN completarse antes de publicar (no se inventan datos legales).
  legal: {
    owner: "[NOMBRE O RAZÓN SOCIAL DEL TITULAR]",
    taxId: "[NIF/CIF]",
    address: "[DOMICILIO]",
    email: "[EMAIL DE CONTACTO]",
    registry: "[DATOS REGISTRALES, si procede]",
    hosting: "[PROVEEDOR DE HOSTING]",
  },
};

/**
 * Comercio: preparado para una futura integración de pagos, DESACTIVADO.
 * No existe pasarela, checkout ni cuenta comercial. Activarlo requerirá:
 *  - proveedor de pagos, condiciones de contratación, política de reembolsos y fiscalidad;
 *  - un módulo de suscripciones en la app (ver docs/ARCHITECTURE.md · «Monetización futura»).
 */
export const COMMERCE = { paymentsEnabled: false as const, plans: [] as never[] };
