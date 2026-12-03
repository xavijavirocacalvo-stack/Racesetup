import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getResource } from "@/lib/resources/registry";
import { FIELDS } from "@/lib/resources/fields";
import { refOptionsFor } from "@/lib/ref-options";
import { ResourceForm } from "@/components/ResourceForm";
import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { ROUTES } from "@/lib/routes";

export const metadata = { title: "Nuevo registro" };

const NEW_TITLES: Record<string, string> = {
  motorcycles: "Nueva moto",
  components: "Nuevo componente",
  setups: "Nuevo setup de suspensión",
  geometry: "Nueva medición de geometría",
  tires: "Nuevo neumático",
  tireLogs: "Nuevo registro de neumático",
  circuits: "Nuevo circuito",
  trackdays: "Nueva jornada",
  sessions: "Nueva tanda",
  laps: "Nueva vuelta",
};

export default async function NewPage({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const { resource } = await params;
  const sp = await searchParams;
  const cfg = getResource(resource);
  if (!cfg) notFound();
  const refOptions = await refOptionsFor(user.id, resource);

  // Valores iniciales desde la URL (?motorcycleId=...) solo para campos de referencia permitidos
  const initial: Record<string, unknown> = {};
  for (const f of FIELDS[resource]) if (sp[f.name] && /^[a-z0-9]+$/i.test(sp[f.name])) initial[f.name] = sp[f.name];
  const hiddenValues: Record<string, string> = {};
  for (const f of FIELDS[resource]) if (f.hidden && typeof initial[f.name] === "string") hiddenValues[f.name] = initial[f.name] as string;

  if (resource === "sessions") {
    const td = initial.trackdayId ? await prisma.trackday.findFirst({ where: { id: initial.trackdayId as string, userId: user.id }, include: { ridingSessions: { orderBy: { number: "desc" }, take: 1 } } }) : null;
    if (!td) notFound();
    hiddenValues.trackdayId = td.id;
    const last = td.ridingSessions[0];
    initial.number = (last?.number ?? 0) + 1;
    // Por comodidad se arrastran setup, neumáticos y presiones de la tanda anterior
    if (last) Object.assign(initial, { setupId: last.setupId, frontTireId: last.frontTireId, rearTireId: last.rearTireId, frontPressureCold: last.frontPressureCold, rearPressureCold: last.rearPressureCold });
    initial.ambientTempC ??= td.ambientTempC;
    initial.trackTempC ??= td.trackTempC;
    initial.weather ??= td.weather;
    initial.trackCondition ??= td.trackCondition;
  }
  if (resource === "setups" && sp.from && /^[a-z0-9]+$/i.test(sp.from)) {
    const src = await prisma.suspensionSetup.findFirst({ where: { id: sp.from, userId: user.id } });
    if (src) Object.assign(initial, src, { name: `${src.name} (copia)`, date: new Date() });
  }
  const needsMoto = ["setups", "geometry", "components"].includes(resource) && !refOptions.motorcycles?.length;
  const needsCircuit = resource === "trackdays" && !refOptions.circuits?.length;

  return (
    <>
      <PageHeader channel={cfg.plural} title={NEW_TITLES[resource] ?? `Nuevo: ${cfg.label}`} />
      {needsMoto ? (
        <p className="panel panel-pad text-sm">Primero <a className="link" href="/app/nuevo/motorcycles">añade una moto</a>.</p>
      ) : needsCircuit ? (
        <p className="panel panel-pad text-sm">Primero <a className="link" href="/app/nuevo/circuits">registra un circuito</a>.</p>
      ) : (
        <ResourceForm resource={resource} initial={initial} refOptions={refOptions} hiddenValues={hiddenValues} cancelHref={ROUTES[resource]?.list} />
      )}
    </>
  );
}
