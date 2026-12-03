import { requireUser } from "@/lib/auth/session";
import { loadOptions } from "@/lib/ref-options";
import { PageHeader } from "@/components/ui";
import { AssistantChat } from "@/components/AssistantChat";

export const metadata = { title: "Asistente" };

export default async function AssistantPage() {
  const user = await requireUser();
  const [setups, trackdays, circuits] = await Promise.all([loadOptions(user.id, "setups"), loadOptions(user.id, "trackdays"), loadOptions(user.id, "circuits")]);
  return (
    <>
      <PageHeader channel="CH11 · Asistente" title="Asistente inteligente" subtitle="Analiza tus datos, explica parámetros y resume jornadas. Funciona en local y sin coste." />
      <AssistantChat setups={setups} trackdays={trackdays} circuits={circuits} />
    </>
  );
}
