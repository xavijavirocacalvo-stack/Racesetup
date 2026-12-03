import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { compareSessions, sessionStats } from "@/lib/analysis/laps";
import { formatDate, formatDelta, formatLap, formatNumber } from "@/lib/format";
import { Empty, PageHeader, Panel, Stat } from "@/components/ui";
import { DeltaBars, LineChart } from "@/components/LineChart";

export const metadata = { title: "Tiempos" };

const ID = /^[a-z0-9]+$/i;

export default async function TimesPage({ searchParams }: { searchParams: Promise<{ circuitId?: string; a?: string; b?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const circuits = await prisma.circuit.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, include: { _count: { select: { trackdays: true } } } });
  if (!circuits.length) return (<><PageHeader channel="CH08 · Cronometraje" title="Tiempos" /><Empty title="Sin datos" text="Registra un circuito, una jornada y tus vueltas para ver análisis aquí." href="/app/nuevo/circuits" cta="Registrar circuito" /></>);
  const circuitId = sp.circuitId && circuits.some((c) => c.id === sp.circuitId) ? sp.circuitId : [...circuits].sort((x, y) => y._count.trackdays - x._count.trackdays)[0].id;
  const circuit = circuits.find((c) => c.id === circuitId)!;
  const tds = await prisma.trackday.findMany({
    where: { userId: user.id, circuitId },
    orderBy: { date: "asc" },
    include: { ridingSessions: { orderBy: { number: "asc" }, include: { laps: { orderBy: { lapNumber: "asc" } }, setup: { select: { name: true } } } } },
  });
  const sessions = tds.flatMap((t) => t.ridingSessions.map((s) => ({ ...s, date: t.date, label: `${formatDate(t.date)} · ${s.name || `Tanda ${s.number}`}` })));
  const withStats = tds.map((t) => ({ t, st: sessionStats(t.ridingSessions.flatMap((s) => s.laps)) })).filter((x) => x.st.bestMs != null);
  const best = withStats.reduce<(typeof withStats)[number] | null>((a, b) => (!a || b.st.bestMs! < a.st.bestMs! ? b : a), null);

  const lapsWithTimes = sessions.filter((s) => s.laps.length);
  const a = lapsWithTimes.find((s) => s.id === sp.a && ID.test(sp.a)) ?? lapsWithTimes.at(-2);
  const b = lapsWithTimes.find((s) => s.id === sp.b && ID.test(sp.b)) ?? lapsWithTimes.at(-1);
  const cmp = a && b && a.id !== b.id ? compareSessions(a.laps, b.laps, (ms) => formatLap(ms)) : null;

  return (
    <>
      <PageHeader channel="CH08 · Cronometraje" title="Tiempos y telemetría" subtitle="Evolución de tus tiempos, comparación de tandas y diferencias por sector." />
      <form method="get" className="mb-6 flex flex-wrap items-end gap-2">
        <label className="min-w-[220px] flex-1 sm:flex-none">
          <span className="label">Circuito</span>
          <select name="circuitId" defaultValue={circuitId} className="input">
            {circuits.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <button className="btn-secondary">Ver</button>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Récord personal" value={formatLap(best?.st.bestMs)} hint={best ? formatDate(best.t.date) : undefined} accent />
        <Stat label="Jornadas" value={tds.length} />
        <Stat label="Tandas" value={sessions.length} />
        <Stat label="Vueltas" value={formatNumber(sessions.reduce((n, s) => n + s.laps.length, 0))} />
      </div>

      {withStats.length > 1 && (
        <Panel title="Evolución por jornada" channel={`${circuit.name} · mejor y media`} className="mb-6">
          <LineChart
            ariaLabel="Evolución de la mejor vuelta y la media por jornada"
            series={[
              { name: "Mejor vuelta", color: "#B7F000", points: withStats.map((x, i) => ({ x: i + 1, y: x.st.bestMs!, label: formatDate(x.t.date) })) },
              { name: "Media", color: "#9AA0A6", dashed: true, points: withStats.map((x, i) => ({ x: i + 1, y: x.st.avgMs!, label: formatDate(x.t.date) })) },
            ]}
            yFormat={(v) => formatLap(v)}
            xFormat={(v) => (withStats[v - 1] ? formatDate(withStats[v - 1].t.date, { day: "2-digit", month: "short" }) : "")}
          />
        </Panel>
      )}

      {lapsWithTimes.length >= 2 ? (
        <Panel title="Comparar tandas" channel="A vs B" className="mb-6">
          <form method="get" className="mb-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="circuitId" value={circuitId} />
            <label><span className="label">Tanda A</span><select name="a" defaultValue={a?.id} className="input">{lapsWithTimes.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
            <label><span className="label">Tanda B</span><select name="b" defaultValue={b?.id} className="input">{lapsWithTimes.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
            <button className="btn-primary">Comparar</button>
          </form>
          {cmp && a && b ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="overflow-x-auto">
                <table className="table-rs">
                  <thead><tr><th>Métrica</th><th>A</th><th>B</th><th>B − A</th></tr></thead>
                  <tbody>
                    {([
                      ["Mejor vuelta", cmp.a.bestMs, cmp.b.bestMs],
                      ["Media", cmp.a.avgMs, cmp.b.avgMs],
                      ["Mediana", cmp.a.medianMs, cmp.b.medianMs],
                      ["Desviación", cmp.a.stdDevMs, cmp.b.stdDevMs],
                      ["Mejores sectores", cmp.a.theoreticalBestMs, cmp.b.theoreticalBestMs],
                    ] as const).map(([l, x, y]) => (
                      <tr key={l}><td>{l}</td><td className="num">{formatLap(x)}</td><td className="num">{formatLap(y)}</td><td className={`num ${x != null && y != null ? (y < x ? "text-lime" : y > x ? "text-signal-red" : "") : ""}`}>{x != null && y != null ? formatDelta(y - x) : "—"}</td></tr>
                    ))}
                    <tr><td>Vueltas válidas</td><td className="num">{cmp.a.validCount}</td><td className="num">{cmp.b.validCount}</td><td /></tr>
                    <tr><td>Setup</td><td className="text-xs">{a.setup?.name ?? "—"}</td><td className="text-xs">{b.setup?.name ?? "—"}</td><td /></tr>
                    <tr><td>Pista °C</td><td className="num">{a.trackTempC ?? "—"}</td><td className="num">{b.trackTempC ?? "—"}</td><td /></tr>
                  </tbody>
                </table>
              </div>
              <div className="space-y-5">
                {cmp.sectorDeltasMs.length > 0 && (
                  <div>
                    <p className="channel mb-3">Mejor sector · B respecto a A (verde = B más rápido)</p>
                    <DeltaBars items={cmp.sectorDeltasMs.map((d, i) => ({ label: `S${i + 1}`, delta: d }))} format={(v) => formatDelta(v)} />
                  </div>
                )}
                <div>
                  <p className="channel mb-2">Diferencias identificadas</p>
                  <ul className="space-y-1.5 text-sm text-graphite-200">{cmp.findings.map((f, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 bg-lime" />{f}</li>)}</ul>
                </div>
              </div>
              <div className="lg:col-span-2">
                <LineChart
                  ariaLabel="Comparación vuelta a vuelta"
                  series={[
                    { name: `A · ${a.label}`, color: "#3DA9FC", points: a.laps.filter((l) => l.valid).map((l) => ({ x: l.lapNumber, y: l.timeMs })) },
                    { name: `B · ${b.label}`, color: "#B7F000", points: b.laps.filter((l) => l.valid).map((l) => ({ x: l.lapNumber, y: l.timeMs })) },
                  ]}
                  yFormat={(v) => formatLap(v)}
                  xFormat={(v) => `V${v}`}
                  xTitle="Vuelta"
                />
              </div>
            </div>
          ) : <p className="text-sm text-graphite-300">Elige dos tandas distintas.</p>}
        </Panel>
      ) : (
        <Empty title="Necesitas al menos dos tandas con tiempos" text="Para comparar, registra vueltas en dos tandas de este circuito." />
      )}

      {tds.length > 0 && (
        <Panel title="Jornadas en este circuito" channel="Historial" pad={false} className="overflow-x-auto">
          <table className="table-rs">
            <thead><tr><th>Fecha</th><th>Tandas</th><th>Mejor</th><th>Media</th><th>Pista °C</th></tr></thead>
            <tbody>
              {[...withStats].reverse().map(({ t, st }) => (
                <tr key={t.id}><td><Link href={`/app/jornadas/${t.id}`} className="hover:text-lime">{formatDate(t.date)}</Link></td><td className="num">{t.ridingSessions.length}</td><td className="num text-lime">{formatLap(st.bestMs)}</td><td className="num">{formatLap(st.avgMs)}</td><td className="num">{t.trackTempC ?? "—"}</td></tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </>
  );
}
