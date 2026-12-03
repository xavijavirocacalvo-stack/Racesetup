import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listResource } from "@/lib/resources/service";
import { loadOptions } from "@/lib/ref-options";
import { formatDate, formatNumber } from "@/lib/format";
import { missingImportant } from "@/lib/analysis/setups";
import { Empty, Icon, PageHeader, Panel } from "@/components/ui";
import { ParamGuide } from "@/components/ParamGuide";

export const metadata = { title: "Suspensión" };

const n = (v: number | null) => (v == null ? "—" : formatNumber(v));

export default async function SetupsPage({ searchParams }: { searchParams: Promise<{ motorcycleId?: string }> }) {
  const user = await requireUser();
  const { motorcycleId } = await searchParams;
  const [setups, motos] = await Promise.all([listResource(user.id, "setups", { motorcycleId }), loadOptions(user.id, "motorcycles")]);
  return (
    <>
      <PageHeader channel="CH03 · Suspensión" title="Setups de suspensión" subtitle="Horquilla, amortiguador, SAG y alturas. Cada setup queda guardado como histórico." actions={<Link href="/app/nuevo/setups" className="btn-primary"><Icon name="plus" className="h-4 w-4" />Nuevo setup</Link>} />
      {motos.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Link href="/app/suspension" className={!motorcycleId ? "chip-lime" : "chip hover:text-white"}>Todas las motos</Link>
          {motos.map((m) => <Link key={m.value} href={`/app/suspension?motorcycleId=${m.value}`} className={motorcycleId === m.value ? "chip-lime" : "chip hover:text-white"}>{m.label}</Link>)}
        </div>
      )}
      {setups.length ? (
        <Panel pad={false} className="mb-6 overflow-x-auto">
          <table className="table-rs min-w-[760px]">
            <thead>
              <tr>
                <th>Setup</th><th>Fecha</th><th>Moto</th>
                <th className="text-center" colSpan={3}>Horquilla · prec/comp/reb</th>
                <th className="text-center" colSpan={3}>Amort. · prec/comp/reb</th>
                <th>SAG d/t</th><th />
              </tr>
            </thead>
            <tbody>
              {setups.map((s) => {
                const missing = missingImportant("setups", s).length;
                return (
                  <tr key={s.id}>
                    <td><Link href={`/app/suspension/${s.id}`} className="font-semibold hover:text-lime">{s.name}</Link>{missing > 0 && <span className="chip-amber ml-2" title="Parámetros importantes sin rellenar">{missing} vacíos</span>}</td>
                    <td className="whitespace-nowrap text-graphite-300">{formatDate(s.date)}</td>
                    <td className="whitespace-nowrap text-graphite-300">{s.motorcycle.brand} {s.motorcycle.model}</td>
                    <td className="num text-center">{n(s.forkPreload)}</td><td className="num text-center">{n(s.forkCompression)}</td><td className="num text-center">{n(s.forkRebound)}</td>
                    <td className="num text-center">{n(s.shockPreload)}</td><td className="num text-center">{n(s.shockCompression)}</td><td className="num text-center">{n(s.shockRebound)}</td>
                    <td className="num whitespace-nowrap">{n(s.sagFrontRider)} / {n(s.sagRearRider)}</td>
                    <td className="text-right"><Link href={`/app/suspension/${s.id}`} className="btn-ghost btn-sm">Ver</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
      ) : (
        <div className="mb-6"><Empty title="Sin setups" text="Registra tu configuración base para tener un punto de partida." href="/app/nuevo/setups" cta="Registrar setup" /></div>
      )}
      <ParamGuide resource="setups" title="¿Qué significa cada parámetro?" />
    </>
  );
}
