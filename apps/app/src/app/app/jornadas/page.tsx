import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { trackdaysWithStats } from "@/lib/queries";
import { loadOptions } from "@/lib/ref-options";
import { formatDate, formatLap, formatNumber } from "@/lib/format";
import { optionLabel, TRACK_CONDITION, WEATHER } from "@/lib/resources/fields";
import { Empty, Icon, PageHeader, Panel } from "@/components/ui";

export const metadata = { title: "Jornadas" };

export default async function TrackdaysPage({ searchParams }: { searchParams: Promise<{ circuitId?: string }> }) {
  const user = await requireUser();
  const { circuitId } = await searchParams;
  const [tds, circuits] = await Promise.all([trackdaysWithStats(user.id, 200, circuitId ? { circuitId } : {}), loadOptions(user.id, "circuits")]);
  return (
    <>
      <PageHeader channel="CH07 · Trackdays" title="Jornadas" subtitle="Cada jornada agrupa tus tandas, condiciones, setups y tiempos." actions={<><Link href="/app/circuitos" className="btn-ghost">Circuitos</Link><Link href="/app/nuevo/trackdays" className="btn-primary"><Icon name="plus" className="h-4 w-4" />Nueva jornada</Link></>} />
      {circuits.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Link href="/app/jornadas" className={!circuitId ? "chip-lime" : "chip hover:text-white"}>Todos</Link>
          {circuits.map((c) => <Link key={c.value} href={`/app/jornadas?circuitId=${c.value}`} className={circuitId === c.value ? "chip-lime" : "chip hover:text-white"}>{c.label}</Link>)}
        </div>
      )}
      {tds.length ? (
        <Panel pad={false} className="overflow-x-auto">
          <table className="table-rs min-w-[720px]">
            <thead><tr><th>Fecha</th><th>Circuito</th><th>Moto</th><th>Condiciones</th><th>Tandas</th><th>Vueltas</th><th>Mejor</th></tr></thead>
            <tbody>
              {tds.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap"><Link href={`/app/jornadas/${t.id}`} className="font-semibold hover:text-lime">{formatDate(t.date)}</Link></td>
                  <td><Link href={`/app/jornadas/${t.id}`} className="hover:text-lime">{t.circuit.name}</Link></td>
                  <td className="text-graphite-300">{t.motorcycle ? `${t.motorcycle.brand} ${t.motorcycle.model}` : "—"}</td>
                  <td className="text-graphite-300">{[t.weather && optionLabel(WEATHER, t.weather), t.trackCondition && optionLabel(TRACK_CONDITION, t.trackCondition), t.trackTempC != null && `${formatNumber(t.trackTempC)} °C`].filter(Boolean).join(" · ") || "—"}</td>
                  <td className="num">{t.ridingSessions.length}</td>
                  <td className="num">{t.stats.lapCount}</td>
                  <td className="num text-lime">{formatLap(t.stats.bestMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      ) : (
        <Empty title="Sin jornadas" text={circuits.length ? "Crea una jornada para registrar tandas y tiempos." : "Primero registra un circuito."} href={circuits.length ? "/app/nuevo/trackdays" : "/app/nuevo/circuits"} cta={circuits.length ? "Nueva jornada" : "Registrar circuito"} />
      )}
    </>
  );
}
