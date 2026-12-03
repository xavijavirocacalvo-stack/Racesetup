import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatDate, formatLap, formatNumber } from "@/lib/format";
import { sessionStats } from "@/lib/analysis/laps";
import { optionLabel, TRACK_CONDITION, WEATHER } from "@/lib/resources/fields";
import { Icon, KV, PageHeader, Panel, Stat } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { Notes } from "@/components/Detail";
import { LineChart, seriesColor } from "@/components/LineChart";
import { ReportActions } from "@/components/ReportActions";
import { AssistantInline } from "@/components/AssistantInline";

export const metadata = { title: "Jornada" };

export default async function TrackdayDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const td = await prisma.trackday.findFirst({
    where: { id, userId: user.id },
    include: { circuit: true, motorcycle: true, ridingSessions: { orderBy: { number: "asc" }, include: { laps: { orderBy: { lapNumber: "asc" } }, setup: true, frontTire: true, rearTire: true } } },
  });
  if (!td) notFound();
  const all = sessionStats(td.ridingSessions.flatMap((s) => s.laps));
  const series = td.ridingSessions
    .filter((s) => s.laps.some((l) => l.valid))
    .map((s, i) => ({ name: s.name || `Tanda ${s.number}`, color: seriesColor(i), points: s.laps.filter((l) => l.valid).map((l) => ({ x: l.lapNumber, y: l.timeMs })) }));
  return (
    <>
      <PageHeader
        channel={`Jornada · ${formatDate(td.date, { dateStyle: "full" })}`}
        title={td.circuit.name}
        subtitle={[td.motorcycle && `${td.motorcycle.brand} ${td.motorcycle.model}`, td.organizer].filter(Boolean).join(" · ")}
        actions={<><Link href={`/app/nuevo/sessions?trackdayId=${td.id}`} className="btn-primary"><Icon name="plus" className="h-4 w-4" />Añadir tanda</Link><Link href={`/app/editar/trackdays/${td.id}`} className="btn-secondary"><Icon name="edit" className="h-4 w-4" />Editar</Link><DeleteButton resource="trackdays" id={td.id} redirectTo="/app/jornadas" confirmText="Se eliminará la jornada con todas sus tandas y vueltas. ¿Continuar?" /></>}
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Mejor vuelta" value={formatLap(all.bestMs)} accent />
        <Stat label="Suma mejores sectores" value={formatLap(all.theoreticalBestMs)} />
        <Stat label="Tandas" value={td.ridingSessions.length} />
        <Stat label="Vueltas" value={`${all.validCount}/${all.lapCount}`} hint="válidas / totales" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Condiciones" channel="Meteo · pista" className="lg:col-span-2">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <KV label="Meteorología" value={td.weather ? optionLabel(WEATHER, td.weather) : null} />
            <KV label="Pista" value={td.trackCondition ? optionLabel(TRACK_CONDITION, td.trackCondition) : null} />
            <KV label="Temp. ambiente" value={td.ambientTempC != null ? formatNumber(td.ambientTempC) : null} unit="°C" />
            <KV label="Temp. pista" value={td.trackTempC != null ? formatNumber(td.trackTempC) : null} unit="°C" />
          </dl>
          <Notes text={td.notes} />
        </Panel>
        <Panel title="Informe de jornada" channel="PDF">
          <ReportActions href={`/api/v1/reports/trackday?id=${td.id}`} filename={`jornada-${td.circuit.name}.pdf`} />
        </Panel>
        {series.length > 0 && (
          <Panel title="Evolución de tiempos" channel="Vuelta a vuelta" className="lg:col-span-3">
            <LineChart ariaLabel="Tiempos por vuelta de cada tanda" series={series} yFormat={(v) => formatLap(v)} xFormat={(v) => `V${v}`} xTitle="Vuelta" />
          </Panel>
        )}
        <Panel title="Tandas" channel={`${td.ridingSessions.length} registradas`} pad={false} className="overflow-x-auto lg:col-span-3">
          {td.ridingSessions.length ? (
            <table className="table-rs min-w-[760px]">
              <thead><tr><th>Tanda</th><th>Hora</th><th>Setup</th><th>Presión F/R frío</th><th>Vueltas</th><th>Mejor</th><th>Media</th><th>Desv.</th></tr></thead>
              <tbody>
                {td.ridingSessions.map((s) => {
                  const st = sessionStats(s.laps);
                  return (
                    <tr key={s.id}>
                      <td><Link href={`/app/tandas/${s.id}`} className="font-semibold hover:text-lime">{s.name || `Tanda ${s.number}`}</Link></td>
                      <td className="num">{s.startTime ?? "—"}</td>
                      <td>{s.setup ? <Link href={`/app/suspension/${s.setup.id}`} className="hover:text-lime">{s.setup.name}</Link> : <span className="text-graphite-400">—</span>}</td>
                      <td className="num">{s.frontPressureCold ?? "—"} / {s.rearPressureCold ?? "—"}</td>
                      <td className="num">{st.validCount}/{st.lapCount}</td>
                      <td className={`num ${st.bestMs === all.bestMs && st.bestMs != null ? "text-lime" : ""}`}>{formatLap(st.bestMs)}</td>
                      <td className="num">{formatLap(st.avgMs)}</td>
                      <td className="num">{st.stdDevMs != null ? formatLap(st.stdDevMs) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-5 text-sm text-graphite-300">Aún no hay tandas. <Link href={`/app/nuevo/sessions?trackdayId=${td.id}`} className="link">Añade la primera</Link>.</div>
          )}
        </Panel>
        <div className="lg:col-span-3">
          <AssistantInline request={{ intent: "daySummary", trackdayId: td.id }} label="Generar resumen de la jornada" />
        </div>
      </div>
    </>
  );
}
