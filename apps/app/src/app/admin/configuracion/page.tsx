import { getSettings } from "@/lib/settings";
import { PageHeader, Panel } from "@/components/ui";
import { SettingsForm } from "@/components/admin/ContentEditor";

export const metadata = { title: "Configuración" };

export default async function AdminSettings() {
  const s = await getSettings();
  return (
    <>
      <PageHeader channel="Gestión" title="Configuración general" />
      <Panel><SettingsForm s={s} /></Panel>
      <Panel title="Pagos" channel="Desactivado" className="mt-6">
        <p className="text-sm text-graphite-300">La monetización está fuera del alcance actual. No hay pasarelas, suscripciones ni cobros configurados. La arquitectura está preparada para añadirlos en el futuro (ver docs/ARCHITECTURE.md).</p>
      </Panel>
    </>
  );
}
