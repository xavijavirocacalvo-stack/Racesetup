import { prisma } from "@/lib/db";

/** Exportación completa (RGPD art. 20 — portabilidad). Nunca incluye hashes ni tokens. */
export async function exportUserData(userId: string) {
  const [user, motorcycles, components, setups, geometry, tires, tireLogs, circuits, trackdays, sessions, laps] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, role: true, locale: true, pressureUnit: true, createdAt: true, lastLoginAt: true } }),
    prisma.motorcycle.findMany({ where: { userId } }),
    prisma.component.findMany({ where: { userId } }),
    prisma.suspensionSetup.findMany({ where: { userId } }),
    prisma.geometryRecord.findMany({ where: { userId } }),
    prisma.tire.findMany({ where: { userId } }),
    prisma.tireLog.findMany({ where: { userId } }),
    prisma.circuit.findMany({ where: { userId } }),
    prisma.trackday.findMany({ where: { userId } }),
    prisma.ridingSession.findMany({ where: { userId } }),
    prisma.lap.findMany({ where: { userId } }),
  ]);
  return {
    format: "racesetup-export",
    version: 1,
    exportedAt: new Date().toISOString(),
    user,
    data: { motorcycles, components, setups, geometry, tires, tireLogs, circuits, trackdays, sessions, laps },
  };
}

export async function lapsCsv(userId: string) {
  const laps = await prisma.lap.findMany({
    where: { userId },
    include: { session: { include: { trackday: { include: { circuit: true } } } } },
    orderBy: [{ session: { trackday: { date: "asc" } } }, { session: { number: "asc" } }, { lapNumber: "asc" }],
  });
  const esc = (s: string) => (/[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const lines = ["fecha;circuito;tanda;vuelta;tiempo_ms;sectores_ms;valida"];
  for (const l of laps) {
    lines.push([
      l.session.trackday.date.toISOString().slice(0, 10),
      esc(l.session.trackday.circuit.name),
      String(l.session.number),
      String(l.lapNumber),
      String(l.timeMs),
      l.sectorsMs.join("|"),
      l.valid ? "1" : "0",
    ].join(";"));
  }
  return lines.join("\n") + "\n";
}

/** Borrado definitivo: la cascada elimina todos los datos asociados al usuario. */
export async function deleteAccount(userId: string) {
  await prisma.$transaction([
    // Las jornadas referencian circuitos con Restrict: se borran antes.
    prisma.trackday.deleteMany({ where: { userId } }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
}
