import { prisma } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { PageHeader, Panel, Stat } from "@/components/ui";

export const metadata = { title: "Estado" };

export default async function AdminHome() {
  const t0 = Date.now();
  let dbOk = true;
  try { await prisma.$queryRaw`SELECT 1`; } catch { dbOk = false; }
  const latency = Date.now() - t0;
  const since30 = new Date(Date.now() - 30 * 864e5);
  const [users, active30, newUsers30, trackdays, laps, setups, openErrors, unread, dbSize, settings, audit] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { lastLoginAt: { gte: since30 } } }),
    prisma.user.count({ where: { createdAt: { gte: since30 } } }),
    prisma.trackday.count(),
    prisma.lap.count(),
    prisma.suspensionSetup.count(),
    prisma.errorLog.count({ where: { resolved: false } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    prisma.$queryRaw<{ size: bigint }[]>`SELECT pg_database_size(current_database()) AS size`.catch(() => [{ size: BigInt(0) }]),
    getSettings(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const mb = Number(dbSize[0]?.size ?? 0) / 1024 / 1024;
  const mem = process.memoryUsage();
  return (
    <>
      <PageHeader channel="Plataforma" title="Estado de la plataforma" subtitle={`Generado ${formatDate(new Date(), { dateStyle: "medium", timeStyle: "medium" })}`} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Base de datos" value={dbOk ? "OK" : "ERROR"} hint={`${latency} ms`} accent={dbOk} />
        <Stat label="Tamaño BD" value={`${formatNumber(mb, undefined, 1)} MB`} hint="Plan gratuito típico: 500 MB" />
        <Stat label="Errores abiertos" value={openErrors} />
        <Stat label="Mensajes sin atender" value={unread} />
        <Stat label="Usuarios" value={users} hint={`${newUsers30} nuevos en 30 días`} />
        <Stat label="Activos 30 días" value={active30} />
        <Stat label="Jornadas / setups" value={`${trackdays} / ${setups}`} />
        <Stat label="Vueltas" value={formatNumber(laps)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Entorno" channel="Runtime">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <dt className="text-graphite-300">Node.js</dt><dd className="num">{process.version}</dd>
            <dt className="text-graphite-300">Entorno</dt><dd className="num">{process.env.NODE_ENV}</dd>
            <dt className="text-graphite-300">Uptime instancia</dt><dd className="num">{Math.round(process.uptime() / 60)} min</dd>
            <dt className="text-graphite-300">Memoria (RSS)</dt><dd className="num">{Math.round(mem.rss / 1048576)} MB</dd>
            <dt className="text-graphite-300">Registro</dt><dd>{settings.registrationOpen ? "Abierto" : "Cerrado"}</dd>
            <dt className="text-graphite-300">Mantenimiento</dt><dd>{settings.maintenanceMode ? "Activo" : "No"}</dd>
            <dt className="text-graphite-300">Asistente</dt><dd>Local (sin coste)</dd>
            <dt className="text-graphite-300">Email</dt><dd>{process.env.SMTP_HOST ? "SMTP configurado" : "Sin SMTP (modo registro)"}</dd>
          </dl>
        </Panel>
        <Panel title="Actividad reciente" channel="Auditoría" pad={false}>
          <ul className="divide-y divide-graphite-700 text-sm">
            {audit.map((a) => <li key={a.id} className="flex justify-between gap-3 px-4 py-2.5"><span className="num text-xs text-lime">{a.action}</span><span className="text-xs text-graphite-300">{formatDate(a.createdAt, { dateStyle: "short", timeStyle: "short" })}</span></li>)}
          </ul>
        </Panel>
      </div>
    </>
  );
}
