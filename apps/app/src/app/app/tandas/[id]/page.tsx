import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatDate, formatDelta, formatLap, formatNumber } from "@/lib/format";
import { sessionStats } from "@/lib/analysis/laps";
import { optionLabel, TRACK_CONDITION, WEATHER } from "@/lib/resources/fields";
import { Icon, KV, PageHeader, Panel, Stat } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { Notes } from "@/components/Detail";
import { LineChart } from "@/components/LineChart";
import { LapEntry } from "@/components/LapEntry";
import { CsvImport } from "@/components/CsvImport";

export const metadata = { title: "Tanda" };

export default async function SessionDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const s = await prisma.ridingSession.findFirst({
    where: { id, userId: user.id },
    include: { trackday: { include: { circuit: true } }, laps: { orderBy: { lapNumber: "asc" } }, setup: true, frontTire: true, rearTire: true },
  });
  if (!s) notFound();
  const st = sessionStats(s.laps);
  const nextLap = (s.laps.at(-1)?.lapNumber ?? 0) + 1;
  const maxSectors = Math.max(0, ...s.laps.map((l) => l.sectorsMs.length));
  const valid = s.laps.filter((l) => l.valid);
  const title = s.name || `Tanda ${s.number}`;
  return (
    <>
      <PageHeader
        channel={`${s.trackday.circuit.name} · ${formatDate(s.trackday.date)}`}
        title={title}
        subtitle={s.startTime ? `Salida ${s.startTime}` : undefined}
        actions={<><Link href={`/app/jornadas/${s.trackdayId}`} className="btn-ghost">← Jornada</Link><Link href={`/app/editar/sessions/${s.id}`} className="btn-secondary"><Icon name="edit" className="h-4 w-4" />Editar</Link><DeleteButton resource="sessions" id={s.id} redirectTo={`/app/jornadas/${s.trackdayId}`} /></>}
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Mejor vuelta" value={formatLap(st.bestMs)} hint={st.bestLap ? `Vuelta ${st.bestLap}` : undefined} accent />
        <Stat label="Media" value={formatLap(st.avgMs)} hint="vueltas válidas" />
        <Stat label="Mediana" value={formatLap(st.medianMs)} />
        <Stat label="Consistencia" value={st.consistencyMs != null ? `±${formatLap(st.consistencyMs)}` : "—"} hint="desv. dentro del 107 %" />
        <Stat label="Mejores sectores" value={formatLap(st.theoreticalBestMs)} hint={st.theoreticalBestMs && st.bestMs ? `${formatDelta(st.theoreticalBestMs - st.bestMs)} vs mejor` : undefined} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Vueltas" channel={`${st.validCount} válidas · ${st.lapCount} totales`} pad={false} className="overflow-x-auto lg:col-span-2">
          {s.laps.length ? (
            <table className="table-rs">
              <thead><tr><th>V</th><th>Tiempo</th><th>Dif.</th>{Array.from({ length: maxSectors }, (_, i) => <th key={i}>S{i + 1}</th>)}<th /></tr></thead>
              <tbody>
                {s.laps.map((l) => {
                  const isBest = l.valid && l.timeMs === st.bestMs;
                  return (
                    <tr key={l.id} className={`${!l.valid ? "text-graphite-400 line-through decoration-graphite-500" : ""} ${isBest ? "bg-lime/[0.06]" : ""}`}>
                      <td className="num">{l.lapNumber}</td>
                      <td className={`num font-semibold ${isBest ? "text-lime" : ""}`}>{formatLap(l.timeMs)}</td>
                      <td className={`num text-xs ${!l.valid || st.bestMs == null ? "" : l.timeMs === st.bestMs ? "text-lime" : "text-graphite-300"}`}>{l.valid && st.bestMs != null ? formatDelta(l.timeMs - st.bestMs) : "—"}</td>
                      {Array.from({ length: maxSectors }, (_, i) => {
                        const v = l.sectorsMs[i];
                        const best = l.valid && v != null && v === st.bestSectorsMs[i];
                        return <td key={i} className={`num text-xs ${best ? "font-semibold text-lime" : ""}`}>{formatLap(v)}</td>;
                      })}
                      <td className="text-right"><Link href={`/app/editar/laps/${l.id}`} className="text-graphite-400 hover:text-lime" aria-label={`Editar vuelta ${l.lapNumber}`}><Icon name="edit" className="h-4 w-4" /></Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : <p className="p-5 text-sm text-graphite-300">Sin vueltas todavía. Añádelas abajo o importa un archivo.</p>}
        </Panel>
        <Panel title="Configuración" channel="Moto · neumáticos">
          <dl className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><dt className="channel">Setup</dt><dd className="mt-0.5 text-sm">{s.setup ? <Link className="link" href={`/app/suspension/${s.setup.id}`}>{s.setup.name}</Link> : <span className="text-graphite-400">Sin asignar</span>}</dd></div>
            <div className="col-span-2"><dt className="channel">Neumáticos</dt><dd className="mt-0.5 text-sm">{s.frontTire ? `${s.frontTire.brand} ${s.frontTire.model}` : "—"} / {s.rearTire ? `${s.rearTire.brand} ${s.rearTire.model}` : "—"}</dd></div>
            <KV label="Del. frío / cal." value={`${s.frontPressureCold ?? "—"} / ${s.frontPressureHot ?? "—"}`} unit="bar" />
            <KV label="Tras. frío / cal." value={`${s.rearPressureCold ?? "—"} / ${s.rearPressureHot ?? "—"}`} unit="bar" />
            <KV label="Ambiente" value={s.ambientTempC != null ? formatNumber(s.ambientTempC) : null} unit="°C" />
            <KV label="Pista" value={s.trackTempC != null ? formatNumber(s.trackTempC) : null} unit="°C" />
            <KV label="Meteo" value={s.weather ? optionLabel(WEATHER, s.weather) : null} />
            <KV label="Estado pista" value={s.trackCondition ? optionLabel(TRACK_CONDITION, s.trackCondition) : null} />
          </dl>
          <Notes text={s.notes} title="Sensaciones" />
        </Panel>
        {valid.length > 1 && (
          <Panel title="Evolución" channel="Tiempo por vuelta" className="lg:col-span-3">
            <LineChart ariaLabel="Tiempo por vuelta" series={[{ name: title, color: "#B7F000", points: valid.map((l) => ({ x: l.lapNumber, y: l.timeMs })) }]} yFormat={(v) => formatLap(v)} xFormat={(v) => `V${v}`} xTitle="Vuelta" />
          </Panel>
        )}
        <Panel title="Añadir vueltas" channel="Entrada rápida" className="lg:col-span-2">
          <LapEntry sessionId={s.id} nextLap={nextLap} />
        </Panel>
        <Panel title="Importar archivo" channel="CSV / TXT">
          <CsvImport sessionId={s.id} />
        </Panel>
      </div>
    </>
  );
}
