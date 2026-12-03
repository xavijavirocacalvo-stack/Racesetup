import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { loadOptions } from "@/lib/ref-options";
import { PageHeader, Panel } from "@/components/ui";
import { ReportPicker } from "@/components/ReportPicker";
import { ReportActions } from "@/components/ReportActions";

export const metadata = { title: "Informes" };

export default async function ReportsPage() {
  const user = await requireUser();
  const [trackdays, setups] = await Promise.all([loadOptions(user.id, "trackdays"), loadOptions(user.id, "setups")]);
  return (
    <>
      <PageHeader channel="CH10 · Informes" title="Informes PDF" subtitle="Documentos profesionales para descargar, imprimir o compartir con tu mecánico o equipo." />
      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Informe de jornada" channel="Trackday completo">
          <p className="mb-4 text-sm text-graphite-300">Condiciones, todas las tandas con sus vueltas y sectores, presiones, setups utilizados, observaciones y espacio para notas del mecánico.</p>
          <ReportPicker kind="trackday" options={trackdays} empty="Aún no hay jornadas." />
        </Panel>
        <Panel title="Ficha de setup" channel="Suspensión">
          <p className="mb-4 text-sm text-graphite-300">Todos los parámetros de horquilla, amortiguador, SAG y alturas, componentes de suspensión y observaciones.</p>
          <ReportPicker kind="setup" options={setups} empty="Aún no hay setups." />
        </Panel>
        <Panel title="Comparativa de setups" channel="A vs B">
          <p className="mb-4 text-sm text-graphite-300">Tabla de parámetros con diferencias resaltadas. Elige los setups en el comparador.</p>
          <Link href="/app/comparador" className="btn-secondary">Ir al comparador</Link>
        </Panel>
        <Panel title="Informe de neumáticos" channel="Inventario e historial">
          <p className="mb-4 text-sm text-graphite-300">Inventario completo con estado y desgaste, e historial de presiones y temperaturas.</p>
          <ReportActions href="/api/v1/reports/tires" filename="racesetup-neumaticos.pdf" />
        </Panel>
      </div>
      <p className="mt-6 text-xs text-graphite-400">Los informes recogen exclusivamente los datos que has registrado y no constituyen recomendaciones técnicas.</p>
    </>
  );
}
