import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getResource } from "@/lib/resources/registry";
import { getResourceItem } from "@/lib/resources/service";
import { refOptionsFor } from "@/lib/ref-options";
import { ResourceForm } from "@/components/ResourceForm";
import { PageHeader } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { ROUTES } from "@/lib/routes";

export const metadata = { title: "Editar" };

export default async function EditPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const user = await requireUser();
  const { resource, id } = await params;
  const cfg = getResource(resource);
  if (!cfg) notFound();
  const item = await getResourceItem(user.id, resource, id).catch(() => null);
  if (!item) notFound();
  const refOptions = await refOptionsFor(user.id, resource);
  const hidden: Record<string, string> = {};
  if (resource === "sessions") hidden.trackdayId = item.trackdayId;
  if (resource === "laps") hidden.sessionId = item.sessionId;
  const back = resource === "sessions" ? `/app/jornadas/${item.trackdayId}` : resource === "laps" ? `/app/tandas/${item.sessionId}` : resource === "components" ? `/app/motos/${item.motorcycleId}` : resource === "tireLogs" ? `/app/neumaticos/${item.tireId}` : ROUTES[resource]?.list ?? "/app";
  return (
    <>
      <PageHeader channel={`${cfg.plural} · Edición`} title={`Editar ${cfg.label.toLowerCase()}`} actions={<DeleteButton resource={resource} id={id} redirectTo={back} />} />
      <ResourceForm resource={resource} initial={item} id={id} refOptions={refOptions} hiddenValues={hidden} cancelHref={back} />
    </>
  );
}
