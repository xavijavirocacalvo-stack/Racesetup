import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatDate, formatLap } from "@/lib/format";
import { MOTO_CATEGORIES, optionLabel, TIRE_POSITION, TIRE_STATUS } from "@/lib/resources/fields";
import { sessionStats } from "@/lib/analysis/laps";
import { Icon, PageHeader, Panel } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { Notes, RecordFields } from "@/components/Detail";

export const metadata = { title: "Moto" };

export default async function MotoDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const m = await prisma.motorcycle.findFirst({
    where: { id, userId: user.id },
    include: {
      components: { orderBy: { type: "asc" } },
      setups: { orderBy: { date: "desc" }, take: 10 },
      geometry: { orderBy: { date: "desc" }, take: 5 },
      tires: { where: { status: { not: "RETIRADO" } } },
      trackdays: { orderBy: { date: "desc" }, take: 6, include: { circuit: true, ridingSessions: { include: { laps: true } } } },
    },
  });
  if (!m) notFound();
  return (
    <>
      <PageHeader
        channel={optionLabel(MOTO_CATEGORIES, m.category)}
        title={`${m.brand} ${m.model}`}
        subtitle={[m.nickname, m.year, m.displacement ? `${m.displacement} cc` : null].filter(Boolean).join(" · ")}
        actions={<><Link href={`/app/editar/motorcycles/${m.id}`} className="btn-secondary"><Icon name="edit" className="h-4 w-4" />Editar</Link><DeleteButton resource="motorcycles" id={m.id} redirectTo="/app/motos" confirmText="Se eliminará la moto con sus setups, geometría y componentes. ¿Continuar?" /></>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Ficha" channel="Datos" className="lg:col-span-2">
          <RecordFields resource="motorcycles" record={m} />
          <Notes text={m.notes} title="Notas" />
        </Panel>
        <Panel title="Componentes" channel={`${m.components.length} registrados`} actions={<Link href={`/app/nuevo/components?motorcycleId=${m.id}`} className="btn-ghost btn-sm"><Icon name="plus" className="h-4 w-4" />Añadir</Link>} pad={false}>
          {m.components.length ? (
            <ul className="divide-y divide-graphite-700">
              {m.components.map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="channel">{c.type}</p>
                    <p className="truncate text-sm font-semibold">{[c.brand, c.model].filter(Boolean).join(" ") || "—"}</p>
                    {c.notes && <p className="line-clamp-2 text-xs text-graphite-300">{c.notes}</p>}
                  </div>
                  <Link href={`/app/editar/components/${c.id}`} className="text-graphite-300 hover:text-lime" aria-label={`Editar ${c.type}`}><Icon name="edit" className="h-4 w-4" /></Link>
                </li>
              ))}
            </ul>
          ) : <p className="p-4 text-sm text-graphite-300">Registra horquilla, amortiguador, frenos, escape…</p>}
        </Panel>
        <Panel title="Setups" channel="Suspensión" actions={<Link href={`/app/nuevo/setups?motorcycleId=${m.id}`} className="btn-ghost btn-sm"><Icon name="plus" className="h-4 w-4" />Nuevo</Link>} pad={false}>
          {m.setups.length ? (
            <ul className="divide-y divide-graphite-700">
              {m.setups.map((s) => (
                <li key={s.id}><Link href={`/app/suspension/${s.id}`} className="flex justify-between px-4 py-3 text-sm hover:bg-white/[0.02]"><span className="font-semibold">{s.name}</span><span className="text-graphite-300">{formatDate(s.date)}</span></Link></li>
              ))}
            </ul>
          ) : <p className="p-4 text-sm text-graphite-300">Sin setups.</p>}
        </Panel>
        <Panel title="Jornadas" channel="Historial" pad={false}>
          {m.trackdays.length ? (
            <ul className="divide-y divide-graphite-700">
              {m.trackdays.map((t) => (
                <li key={t.id}><Link href={`/app/jornadas/${t.id}`} className="flex justify-between gap-2 px-4 py-3 text-sm hover:bg-white/[0.02]"><span className="truncate"><b>{t.circuit.name}</b> <span className="text-graphite-300">{formatDate(t.date)}</span></span><span className="num text-lime">{formatLap(sessionStats(t.ridingSessions.flatMap((s) => s.laps)).bestMs)}</span></Link></li>
              ))}
            </ul>
          ) : <p className="p-4 text-sm text-graphite-300">Sin jornadas con esta moto.</p>}
        </Panel>
        <Panel title="Geometría y neumáticos" channel="Chasis" pad={false}>
          <ul className="divide-y divide-graphite-700 text-sm">
            {m.geometry.map((g) => (
              <li key={g.id} className="flex justify-between px-4 py-3"><span>{g.label || "Medición"} <span className="text-graphite-300">{formatDate(g.date)}</span></span><span className="num text-graphite-200">{g.wheelbase ? `${g.wheelbase} mm` : ""}</span></li>
            ))}
            {m.tires.map((t) => (
              <li key={t.id}><Link href={`/app/neumaticos/${t.id}`} className="flex justify-between px-4 py-3 hover:bg-white/[0.02]"><span>{optionLabel(TIRE_POSITION, t.position)} · {t.brand} {t.model}</span><span className="chip">{optionLabel(TIRE_STATUS, t.status)}</span></Link></li>
            ))}
            {!m.geometry.length && !m.tires.length && <li className="px-4 py-3 text-graphite-300">Sin mediciones ni neumáticos asociados.</li>}
          </ul>
          <div className="flex gap-2 border-t border-graphite-700 p-3">
            <Link href={`/app/nuevo/geometry?motorcycleId=${m.id}`} className="btn-ghost btn-sm">+ Geometría</Link>
            <Link href={`/app/nuevo/tires?motorcycleId=${m.id}`} className="btn-ghost btn-sm">+ Neumático</Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
