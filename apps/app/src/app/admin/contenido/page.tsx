import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { ContentEditor } from "@/components/admin/ContentEditor";

export const metadata = { title: "Contenido" };
const KIND: Record<string, string> = { faq: "FAQ", announcement: "Aviso", changelog: "Novedad" };

export default async function AdminContent() {
  const items = await prisma.contentBlock.findMany({ orderBy: [{ kind: "asc" }, { position: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader channel="Gestión" title="Contenido" subtitle="Preguntas frecuentes de la app, avisos del panel y novedades." />
      <Panel title="Nuevo contenido" channel="Crear" className="mb-6"><ContentEditor /></Panel>
      <div className="space-y-3">
        {items.map((i) => (
          <Panel key={i.id}>
            <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="channel">{KIND[i.kind]} · #{i.position} · {formatDate(i.updatedAt)} {i.published ? "" : "· borrador"}</p>
                <p className="font-semibold">{i.title}</p>
              </div>
            </div>
            <p className="mb-3 whitespace-pre-wrap text-sm text-graphite-300">{i.body}</p>
            <ContentEditor item={i} />
          </Panel>
        ))}
      </div>
    </>
  );
}
