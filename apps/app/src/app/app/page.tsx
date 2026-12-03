import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { bestByCircuit, trackdaysWithStats } from "@/lib/queries";
import { formatDate, formatLap, formatNumber } from "@/lib/format";
import { optionLabel, TIRE_POSITION, TIRE_STATUS, WEATHER } from "@/lib/resources/fields";
import { Empty, Icon, Panel, Stat, type IconName } from "@/components/ui";

export const metadata = { title: "Panel" };

const QUICK: { href: string; label: string; icon: IconName }[] = [
  { href: "/app/nuevo/trackdays", label: "Nueva jornada", icon: "flag" },
  { href: "/app/nuevo/setups", label: "Nuevo setup", icon: "suspension" },
  { href: "/app/nuevo/tires", label: "Nuevo neumático", icon: "tire" },
  { href: "/app/comparador", label: "Comparar setups", icon: "compare" },
  { href: "/app/asistente", label: "Asistente", icon: "assistant" },
  { href: "/app/informes", label: "Informes PDF", icon: "report" },
];

export default async function Dashboard() {
  const user = await requireUser();
  const uid = user.id;
  const [motos, setupsCount, trackdayCount, lapCount, recentTds, recentSetups, tires, bests, announcements] = await Promise.all([
    prisma.motorcycle.count({ where: { userId: uid } }),
    prisma.suspensionSetup.count({ where: { userId: uid } }),
    prisma.trackday.count({ where: { userId: uid } }),
    prisma.lap.count({ where: { userId: uid } }),
    trackdaysWithStats(uid, 4),
    prisma.suspensionSetup.findMany({ where: { userId: uid }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 4, include: { motorcycle: true } }),
    prisma.tire.findMany({ where: { userId: uid, status: { in: ["NUEVO", "EN_USO", "USADO"] } }, orderBy: [{ status: "asc" }, { updatedAt: "desc" }], include: { motorcycle: true } }),
    bestByCircuit(uid),
    prisma.contentBlock.findMany({ where: { kind: "announcement", published: true }, orderBy: { createdAt: "desc" }, take: 2 }),
  ]);
  const inUse = tires.filter((t) => t.status === "EN_USO");
  const isNew = motos + trackdayCount + setupsCount === 0;
  const hour = Number(new Intl.DateTimeFormat("es-ES", { hour: "numeric", timeZone: "Europe/Madrid" }).format(new Date()));
  const greet = hour < 14 ? "Buenos días" : hour < 21 ? "Buenas tardes" : "Buenas noches";

  return (
    <>
      <header className="mb-6">
        <p className="channel-lime mb-2">CH01 · Panel de control</p>
        <h1 className="page-title">
          {greet}, <span className="text-lime">{user.name.split(" ")[0]}</span>
        </h1>
      </header>

      {announcements.map((a) => (
        <div key={a.id} className="mb-4 rounded border border-lime/30 bg-lime/5 px-4 py-3 text-sm">
          <strong className="text-lime">{a.title}.</strong> <span className="text-graphite-200">{a.body}</span>
        </div>
      ))}

      {isNew && (
        <Panel title="Primeros pasos" channel="Puesta a punto" className="mb-6">
          <ol className="grid gap-3 sm:grid-cols-3">
            {[
              ["1", "Añade tu moto", "Marca, modelo, categoría y componentes.", "/app/nuevo/motorcycles"],
              ["2", "Registra tu setup base", "Horquilla, amortiguador, SAG y alturas.", "/app/nuevo/setups"],
              ["3", "Crea tu primera jornada", "Circuito, condiciones, tandas y tiempos.", "/app/nuevo/circuits"],
            ].map(([n, t, d, href]) => (
              <li key={n}>
                <Link href={href} className="group block h-full rounded border border-graphite-700 p-4 transition-colors hover:border-lime">
                  <span className="num text-3xl font-semibold text-lime">{n}</span>
                  <p className="mt-1 font-semibold group-hover:text-lime">{t}</p>
                  <p className="text-sm text-graphite-300">{d}</p>
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Motos" value={motos} />
        <Stat label="Setups" value={setupsCount} />
        <Stat label="Jornadas" value={trackdayCount} />
        <Stat label="Vueltas registradas" value={formatNumber(lapCount)} accent />
      </div>

      <nav aria-label="Accesos rápidos" className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className="panel group flex flex-col items-center gap-2 px-2 py-3 text-center text-xs font-semibold text-graphite-200 transition-colors hover:border-lime hover:text-lime">
            <Icon name={q.icon} className="h-6 w-6" />
            {q.label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Últimas jornadas" channel="Trackdays" actions={<Link href="/app/jornadas" className="btn-ghost btn-sm">Ver todas</Link>} pad={false}>
          {recentTds.length ? (
            <ul className="divide-y divide-graphite-700">
              {recentTds.map((t) => (
                <li key={t.id}>
                  <Link href={`/app/jornadas/${t.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.02] sm:px-5">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{t.circuit.name}</p>
                      <p className="text-xs text-graphite-300">
                        {formatDate(t.date)} · {t.weather ? optionLabel(WEATHER, t.weather) : "—"}
                        {t.trackTempC != null && ` · pista ${formatNumber(t.trackTempC)} °C`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="num font-semibold text-lime">{formatLap(t.stats.bestMs)}</p>
                      <p className="channel">{t.stats.lapCount} vueltas</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4"><Empty title="Sin jornadas" href="/app/nuevo/trackdays" cta="Crear jornada" /></div>
          )}
        </Panel>

        <Panel title="Mejores tiempos" channel="Récords personales" actions={<Link href="/app/tiempos" className="btn-ghost btn-sm">Tiempos</Link>} pad={false}>
          {bests.length ? (
            <table className="table-rs">
              <thead><tr><th>Circuito</th><th>Mejor vuelta</th><th className="hidden sm:table-cell">Fecha</th></tr></thead>
              <tbody>
                {bests.sort((a, b) => a.name.localeCompare(b.name)).map((b) => (
                  <tr key={b.circuitId}>
                    <td className="font-semibold"><Link href={`/app/jornadas/${b.trackdayId}`} className="hover:text-lime">{b.name}</Link></td>
                    <td className="num text-lime">{formatLap(b.timeMs)}</td>
                    <td className="hidden text-graphite-300 sm:table-cell">{formatDate(b.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="p-5 text-sm text-graphite-300">Registra vueltas en tus tandas para ver aquí tus mejores tiempos por circuito.</p>
          )}
        </Panel>

        <Panel title="Últimas configuraciones" channel="Suspensión" actions={<Link href="/app/suspension" className="btn-ghost btn-sm">Ver todas</Link>} pad={false}>
          {recentSetups.length ? (
            <ul className="divide-y divide-graphite-700">
              {recentSetups.map((s) => (
                <li key={s.id}>
                  <Link href={`/app/suspension/${s.id}`} className="grid grid-cols-[1fr_auto] gap-3 px-4 py-3 hover:bg-white/[0.02] sm:px-5">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.name}</p>
                      <p className="truncate text-xs text-graphite-300">{s.motorcycle.brand} {s.motorcycle.model} · {formatDate(s.date)}</p>
                    </div>
                    <div className="num grid grid-cols-2 gap-x-3 text-right text-xs text-graphite-200">
                      <span>C {s.forkCompression ?? "—"}/{s.shockCompression ?? "—"}</span>
                      <span>R {s.forkRebound ?? "—"}/{s.shockRebound ?? "—"}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4"><Empty title="Sin setups" href="/app/nuevo/setups" cta="Registrar setup" /></div>
          )}
        </Panel>

        <Panel title="Neumáticos" channel={`${inUse.length} montados · ${tires.length} disponibles`} actions={<Link href="/app/neumaticos" className="btn-ghost btn-sm">Gestionar</Link>} pad={false}>
          {tires.length ? (
            <ul className="divide-y divide-graphite-700">
              {tires.slice(0, 5).map((t) => (
                <li key={t.id}>
                  <Link href={`/app/neumaticos/${t.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] sm:px-5">
                    <span className={t.status === "EN_USO" ? "chip-lime" : "chip"}>{optionLabel(TIRE_STATUS, t.status)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{t.brand} {t.model}</p>
                      <p className="text-xs text-graphite-300">{optionLabel(TIRE_POSITION, t.position)}{t.size ? ` · ${t.size}` : ""}</p>
                    </div>
                    <div className="w-20">
                      <div className="h-1.5 rounded-sm bg-ink">
                        <div className={`h-full rounded-sm ${(t.wearPercent ?? 0) > 75 ? "bg-signal-red" : (t.wearPercent ?? 0) > 50 ? "bg-signal-amber" : "bg-lime"}`} style={{ width: `${t.wearPercent ?? 0}%` }} />
                      </div>
                      <p className="num mt-1 text-right text-[11px] text-graphite-300">{t.wearPercent != null ? `${t.wearPercent}%` : "—"}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4"><Empty title="Sin neumáticos" href="/app/nuevo/tires" cta="Añadir neumático" /></div>
          )}
        </Panel>
      </div>
    </>
  );
}
