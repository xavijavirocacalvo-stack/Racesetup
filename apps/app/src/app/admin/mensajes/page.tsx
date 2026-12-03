import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Panel, Empty } from "@/components/ui";
import { SimpleAction } from "@/components/admin/AdminActions";

export const metadata = { title: "Mensajes" };

export default async function AdminMessages() {
  const msgs = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return (
    <>
      <PageHeader channel="Gestión" title="Mensajes de contacto" subtitle="Recibidos desde el formulario de la web comercial." />
      {!msgs.length && <Empty title="Sin mensajes" />}
      <div className="space-y-3">
        {msgs.map((m) => (
          <Panel key={m.id} className={m.handled ? "opacity-60" : ""}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="channel">{formatDate(m.createdAt, { dateStyle: "medium", timeStyle: "short" })} {m.handled && "· atendido"}</p>
                <p className="font-semibold">{m.subject || "(sin asunto)"}</p>
                <p className="text-sm text-graphite-300">{m.name} · <a className="link" href={`mailto:${m.email}`}>{m.email}</a></p>
              </div>
              <div className="flex gap-1">
                {!m.handled && <SimpleAction path={`/api/v1/admin/messages/${m.id}`} method="PATCH" label="Marcar atendido" />}
                <SimpleAction path={`/api/v1/admin/messages/${m.id}`} method="DELETE" label="Eliminar" danger confirmText="¿Eliminar el mensaje?" />
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>
          </Panel>
        ))}
      </div>
    </>
  );
}
