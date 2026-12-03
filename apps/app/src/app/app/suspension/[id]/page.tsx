import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatDate, formatLap } from "@/lib/format";
import { sessionStats } from "@/lib/analysis/laps";
import { missingImportant } from "@/lib/analysis/setups";
import { Icon, PageHeader, Panel } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { Notes, RecordFields } from "@/components/Detail";
import { ParamGuide } from "@/components/ParamGuide";
import { ReportActions } from "@/components/ReportActions";

export const metadata = { title: "Setup" };

export default async function SetupDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const s = await prisma.suspensionSetup.findFirst({
    where: { id, userId: user.id },
    include: { motorcycle: true, ridingSessions: { include: { laps: true, trackday: { include: { circuit: true } } }, orderBy: { trackday: { date: "desc" } } } },
  });
  if (!s) notFound();
  const previous = await prisma.suspensionSetup.findFirst({ where: { userId: user.id, motorcycleId: s.motorcycleId, date: { lt: s.date }, id: { not: s.id } }, orderBy: { date: "desc" } });
  const missing = missingImportant("setups", s);
  return (
    <>
      <PageHeader
        channel={`Setup · ${s.motorcycle.brand} ${s.motorcycle.model}`}
        title={s.name}
        subtitle={formatDate(s.date, { dateStyle: "full" })}
        actions={
          <>
            <Link href={`/app/editar/setups/${s.id}`} className="btn-secondary"><Icon name="edit" className="h-4 w-4" />Editar</Link>
            <Link href={`/app/nuevo/setups?from=${s.id}`} className="btn-ghost">Duplicar</Link>
            {previous && <Link href={`/app/comparador?a=${previous.id}&b=${s.id}`} className="btn-ghost"><Icon name="compare" className="h-4 w-4" />Vs. anterior</Link>}
            <DeleteButton resource="setups" id={s.id} redirectTo="/app/suspension" />
          </>
        }
      />
      {missing.length > 0 && (
        <p className="mb-4 rounded border border-signal-amber/40 bg-signal-amber/10 px-4 py-3 text-sm text-signal-amber">
          Faltan datos importantes: {missing.map((f) => f.label).join(", ")}.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Parámetros" channel="Suspensión" className="lg:col-span-2">
          <RecordFields resource="setups" record={s} exclude={["motorcycleId", "name", "date"]} />
          <Notes text={s.notes} />
        </Panel>
        <div className="space-y-6">
          <Panel title="Informe PDF" channel="Para tu mecánico">
            <p className="mb-3 text-sm text-graphite-300">Ficha con todos los parámetros y espacio para notas del mecánico.</p>
            <ReportActions href={`/api/v1/reports/setup?id=${s.id}`} filename={`setup-${s.name}.pdf`} />
          </Panel>
          <Panel title="Usado en" channel={`${s.ridingSessions.length} tandas`} pad={false}>
            {s.ridingSessions.length ? (
              <ul className="divide-y divide-graphite-700 text-sm">
                {s.ridingSessions.map((rs) => (
                  <li key={rs.id}><Link href={`/app/tandas/${rs.id}`} className="flex justify-between gap-2 px-4 py-3 hover:bg-white/[0.02]"><span className="truncate">{rs.trackday.circuit.name} · {formatDate(rs.trackday.date)} · T{rs.number}</span><span className="num text-lime">{formatLap(sessionStats(rs.laps).bestMs)}</span></Link></li>
                ))}
              </ul>
            ) : <p className="p-4 text-sm text-graphite-300">Asigna este setup a una tanda para relacionarlo con tus tiempos.</p>}
          </Panel>
        </div>
      </div>
      <div className="mt-6"><ParamGuide resource="setups" /></div>
    </>
  );
}
