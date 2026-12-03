import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatDate, formatNumber, formatPressure, formatLap } from "@/lib/format";
import { optionLabel, TIRE_POSITION, TIRE_STATUS } from "@/lib/resources/fields";
import { sessionStats } from "@/lib/analysis/laps";
import { Icon, PageHeader, Panel } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { Notes, RecordFields } from "@/components/Detail";
import { LineChart } from "@/components/LineChart";

export const metadata = { title: "Neumático" };

export default async function TireDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const t = await prisma.tire.findFirst({
    where: { id, userId: user.id },
    include: {
      motorcycle: true,
      logs: { orderBy: { date: "asc" } },
      frontSessions: { include: { laps: true, trackday: { include: { circuit: true } } } },
      rearSessions: { include: { laps: true, trackday: { include: { circuit: true } } } },
    },
  });
  if (!t) notFound();
  const sessions = [...t.frontSessions, ...t.rearSessions].sort((a, b) => +b.trackday.date - +a.trackday.date);
  const totalLaps = sessions.reduce((a, s) => a + s.laps.length, 0);
  const pCold = t.logs.map((l, i) => ({ x: i + 1, y: l.pressureCold, label: formatDate(l.date) })).filter((p): p is { x: number; y: number; label: string } => p.y != null);
  const pHot = t.logs.map((l, i) => ({ x: i + 1, y: l.pressureHot, label: formatDate(l.date) })).filter((p): p is { x: number; y: number; label: string } => p.y != null);
  return (
    <>
      <PageHeader
        channel={`${optionLabel(TIRE_POSITION, t.position)} · ${optionLabel(TIRE_STATUS, t.status)}`}
        title={`${t.brand} ${t.model}`}
        subtitle={[t.size, t.compound, t.motorcycle ? `${t.motorcycle.brand} ${t.motorcycle.model}` : null].filter(Boolean).join(" · ")}
        actions={<><Link href={`/app/nuevo/tireLogs?tireId=${t.id}`} className="btn-primary"><Icon name="plus" className="h-4 w-4" />Registro</Link><Link href={`/app/editar/tires/${t.id}`} className="btn-secondary"><Icon name="edit" className="h-4 w-4" />Editar</Link><DeleteButton resource="tires" id={t.id} redirectTo="/app/neumaticos" /></>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Ficha" channel="Datos" className="lg:col-span-2">
          <RecordFields resource="tires" record={t} refLabels={{ motorcycleId: t.motorcycle ? `${t.motorcycle.brand} ${t.motorcycle.model}` : "" }} />
          <Notes text={t.notes} title="Notas" />
        </Panel>
        <Panel title="Uso en pista" channel="Calculado de tus tandas">
          <dl className="grid grid-cols-2 gap-4">
            <div><dt className="channel">Tandas</dt><dd className="num text-2xl">{sessions.length}</dd></div>
            <div><dt className="channel">Vueltas</dt><dd className="num text-2xl text-lime">{totalLaps}</dd></div>
          </dl>
          {t.wearPercent != null && (
            <div className="mt-4">
              <p className="channel mb-1">Desgaste estimado</p>
              <div className="h-2 rounded-sm bg-ink"><div className={`h-full rounded-sm ${t.wearPercent > 75 ? "bg-signal-red" : t.wearPercent > 50 ? "bg-signal-amber" : "bg-lime"}`} style={{ width: `${t.wearPercent}%` }} /></div>
              <p className="num mt-1 text-sm">{t.wearPercent}%</p>
            </div>
          )}
        </Panel>
        {(pCold.length > 1 || pHot.length > 1) && (
          <Panel title="Evolución de presiones" channel="bar" className="lg:col-span-3">
            <LineChart ariaLabel="Evolución de presiones" series={[{ name: "Frío", color: "#3DA9FC", points: pCold }, { name: "Caliente", color: "#FF4D4D", points: pHot }]} yFormat={(v) => formatNumber(v, undefined, 2)} xFormat={(v) => `#${v}`} xTitle="Registro" />
          </Panel>
        )}
        <Panel title="Historial" channel={`${t.logs.length} registros`} pad={false} className="overflow-x-auto lg:col-span-3">
          {t.logs.length ? (
            <table className="table-rs min-w-[640px]">
              <thead><tr><th>Fecha</th><th>Frío</th><th>Caliente</th><th>Temp.</th><th>Desgaste</th><th>Vueltas</th><th>Notas</th><th /></tr></thead>
              <tbody>
                {[...t.logs].reverse().map((l) => (
                  <tr key={l.id}>
                    <td className="whitespace-nowrap">{formatDate(l.date)}</td>
                    <td className="num">{formatPressure(l.pressureCold, user.pressureUnit)}</td>
                    <td className="num">{formatPressure(l.pressureHot, user.pressureUnit)}</td>
                    <td className="num">{l.temperatureC != null ? `${formatNumber(l.temperatureC)} °C` : "—"}</td>
                    <td className="num">{l.wearPercent != null ? `${l.wearPercent}%` : "—"}</td>
                    <td className="num">{l.laps ?? "—"}</td>
                    <td className="max-w-[240px] truncate text-graphite-300">{l.notes}</td>
                    <td className="text-right"><Link href={`/app/editar/tireLogs/${l.id}`} className="btn-ghost btn-sm">Editar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="p-5 text-sm text-graphite-300">Añade registros de presión, temperatura y desgaste tras cada salida.</p>}
        </Panel>
        {sessions.length > 0 && (
          <Panel title="Tandas con este neumático" channel="Historial" pad={false} className="lg:col-span-3">
            <ul className="divide-y divide-graphite-700 text-sm">
              {sessions.map((s) => (
                <li key={s.id}><Link href={`/app/tandas/${s.id}`} className="flex justify-between px-4 py-3 hover:bg-white/[0.02]"><span>{s.trackday.circuit.name} · {formatDate(s.trackday.date)} · T{s.number}</span><span className="num text-lime">{formatLap(sessionStats(s.laps).bestMs)}</span></Link></li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </>
  );
}
