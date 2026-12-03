import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader, Panel } from "@/components/ui";
import { ParamGuide } from "@/components/ParamGuide";

export const metadata = { title: "Ayuda" };

const GUIDE = [
  ["Moto", "Empieza registrando tu moto y sus componentes (horquilla, amortiguador, frenos…)."],
  ["Setup", "Guarda la configuración de suspensión. Cuando cambies algo, duplica el setup y modifica solo lo que cambie: así tendrás histórico."],
  ["Circuito y jornada", "Registra el circuito una vez. Cada día de pista crea una jornada con sus condiciones."],
  ["Tandas", "Dentro de la jornada, añade cada tanda indicando setup, neumáticos y presiones. Se arrastran los datos de la tanda anterior."],
  ["Tiempos", "Pega tus tiempos (uno por línea, con sectores opcionales) o importa un CSV."],
  ["Analiza", "Usa Tiempos, Comparador y Asistente para revisar diferencias. Genera un PDF para tu mecánico."],
];

export default async function HelpPage() {
  const faqs = await prisma.contentBlock.findMany({ where: { kind: "faq", published: true }, orderBy: { position: "asc" } });
  const changelog = await prisma.contentBlock.findMany({ where: { kind: "changelog", published: true }, orderBy: { createdAt: "desc" }, take: 5 });
  return (
    <>
      <PageHeader channel="Soporte" title="Ayuda" subtitle="Cómo sacar partido a RACESETUP." />
      <div className="space-y-6">
        <Panel title="Flujo de trabajo recomendado" channel="Guía rápida">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDE.map(([t, d], i) => (
              <li key={t} className="flex gap-3"><span className="num text-2xl font-semibold text-lime">{String(i + 1).padStart(2, "0")}</span><div><p className="font-semibold">{t}</p><p className="text-sm text-graphite-300">{d}</p></div></li>
            ))}
          </ol>
        </Panel>
        {faqs.length > 0 && (
          <Panel title="Preguntas frecuentes" channel="FAQ" pad={false}>
            {faqs.map((f) => (
              <details key={f.id} className="group border-b border-graphite-700 last:border-0">
                <summary className="flex items-center justify-between px-5 py-4 font-semibold">{f.title}<span className="text-lime group-open:rotate-45 transition-transform text-xl">+</span></summary>
                <p className="whitespace-pre-wrap px-5 pb-4 text-sm text-graphite-300">{f.body}</p>
              </details>
            ))}
          </Panel>
        )}
        <ParamGuide resource="setups" title="Glosario de suspensión" />
        <ParamGuide resource="geometry" title="Glosario de geometría" />
        {changelog.length > 0 && (
          <Panel title="Novedades" channel="Changelog">
            <ul className="space-y-3">{changelog.map((c) => <li key={c.id}><p className="font-semibold">{c.title}</p><p className="text-sm text-graphite-300">{c.body}</p></li>)}</ul>
          </Panel>
        )}
        <p className="text-sm text-graphite-300">¿Necesitas algo más? Usa el <Link href="/app/asistente" className="link">asistente</Link> o el formulario de contacto de la web.</p>
      </div>
    </>
  );
}
