import { prisma } from "@/lib/db";
import { sessionStats } from "@/lib/analysis/laps";

export async function bestByCircuit(userId: string) {
  return prisma.$queryRaw<{ circuitId: string; name: string; timeMs: number; date: Date; trackdayId: string; laps: bigint }[]>`
    SELECT DISTINCT ON (c.id) c.id AS "circuitId", c.name, l."timeMs", t.date, t.id AS "trackdayId",
      (SELECT COUNT(*) FROM "Lap" l2 JOIN "RidingSession" s2 ON s2.id = l2."sessionId" JOIN "Trackday" t2 ON t2.id = s2."trackdayId" WHERE t2."circuitId" = c.id AND l2."userId" = ${userId}) AS laps
    FROM "Lap" l
    JOIN "RidingSession" s ON s.id = l."sessionId"
    JOIN "Trackday" t ON t.id = s."trackdayId"
    JOIN "Circuit" c ON c.id = t."circuitId"
    WHERE l."userId" = ${userId} AND l.valid = true AND c."userId" = ${userId}
    ORDER BY c.id, l."timeMs" ASC`;
}

export async function trackdaysWithStats(userId: string, take = 50, where: object = {}) {
  const tds = await prisma.trackday.findMany({
    where: { userId, ...where },
    orderBy: { date: "desc" },
    take,
    include: { circuit: true, motorcycle: true, ridingSessions: { select: { id: true, laps: { select: { lapNumber: true, timeMs: true, valid: true, sectorsMs: true } } } } },
  });
  return tds.map((t) => ({ ...t, stats: sessionStats(t.ridingSessions.flatMap((s) => s.laps)) }));
}
