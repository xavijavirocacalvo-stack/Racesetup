import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listResource } from "@/lib/resources/service";
import { optionLabel, TIRE_STATUS } from "@/lib/resources/fields";
import { Empty, Icon, PageHeader, Panel, Stat } from "@/components/ui";
import { ReportActions } from "@/components/ReportActions";

export const metadata = { title: "Neumáticos" };

export default async function TiresPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireUser();
  const { status } = await searchParams;
  const all = await listResource(user.id, "tires");
  const tires = status ? all.filter((t) => t.status === status) : all.filter((t) => t.status !== "RETIRADO");
  const count = (s: string) => all.filter((t) => t.status === s).length;
  return (
    <>
      <PageHeader channel="CH05 · Neumáticos" title="Neumáticos" subtitle="Inventario, presiones, temperaturas, estado, desgaste e historial." actions={<Link href="/app/nuevo/tires" className="btn-primary"><Icon name="plus" className="h-4 w-4" />Añadir neumático</Link>} />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TIRE_STATUS.map((s) => <Stat key={s.value} label={s.label} value={count(s.value)} accent={s.value === "EN_USO"} />)}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/app/neumaticos" className={!status ? "chip-lime" : "chip hover:text-white"}>Activos</Link>
        {TIRE_STATUS.map((s) => <Link key={s.value} href={`/app/neumaticos?status=${s.value}`} className={status === s.value ? "chip-lime" : "chip hover:text-white"}>{s.label}</Link>)}
      </div>
      {tires.length ? (
        <Panel pad={false} className="mb-6 overflow-x-auto">
          <table className="table-rs min-w-[700px]">
            <thead><tr><th>Pos.</th><th>Neumático</th><th>Medida</th><th>Estado</th><th>Desgaste</th><th>Moto</th><th>Registros</th></tr></thead>
            <tbody>
              {tires.map((t) => (
                <tr key={t.id}>
                  <td><span className="chip">{t.position === "FRONT" ? "DEL" : "TRAS"}</span></td>
                  <td><Link href={`/app/neumaticos/${t.id}`} className="font-semibold hover:text-lime">{t.brand} {t.model}</Link>{t.compound && <span className="ml-1 text-xs text-graphite-300">{t.compound}</span>}</td>
                  <td className="num text-graphite-200">{t.size ?? "—"}</td>
                  <td><span className={t.status === "EN_USO" ? "chip-lime" : t.status === "RETIRADO" ? "chip-red" : "chip"}>{optionLabel(TIRE_STATUS, t.status)}</span></td>
                  <td className="num">{t.wearPercent != null ? `${t.wearPercent}%` : "—"}</td>
                  <td className="text-graphite-300">{t.motorcycle ? `${t.motorcycle.brand} ${t.motorcycle.model}` : "—"}</td>
                  <td className="num">{t._count.logs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      ) : (
        <div className="mb-6"><Empty title="Sin neumáticos" href="/app/nuevo/tires" cta="Añadir neumático" /></div>
      )}
      {all.length > 0 && (
        <Panel title="Informe de neumáticos" channel="PDF">
          <ReportActions href="/api/v1/reports/tires" filename="racesetup-neumaticos.pdf" />
        </Panel>
      )}
    </>
  );
}
