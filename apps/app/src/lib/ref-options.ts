import { prisma } from "@/lib/db";
import { FIELDS, optionLabel, TIRE_POSITION, TIRE_STATUS } from "@/lib/resources/fields";
import { formatDate } from "@/lib/format";

type Opt = { value: string; label: string };

export async function refOptionsFor(userId: string, resource: string): Promise<Record<string, Opt[]>> {
  const refs = [...new Set((FIELDS[resource] ?? []).filter((f) => f.type === "ref").map((f) => f.ref!))];
  const out: Record<string, Opt[]> = {};
  for (const r of refs) out[r] = await loadOptions(userId, r);
  return out;
}

export async function loadOptions(userId: string, resource: string): Promise<Opt[]> {
  switch (resource) {
    case "motorcycles":
      return (await prisma.motorcycle.findMany({ where: { userId }, orderBy: { createdAt: "desc" } })).map((m) => ({ value: m.id, label: `${m.brand} ${m.model}${m.nickname ? ` · ${m.nickname}` : ""}${m.year ? ` (${m.year})` : ""}` }));
    case "circuits":
      return (await prisma.circuit.findMany({ where: { userId }, orderBy: { name: "asc" } })).map((c) => ({ value: c.id, label: c.name }));
    case "trackdays":
      return (await prisma.trackday.findMany({ where: { userId }, orderBy: { date: "desc" }, include: { circuit: true } })).map((t) => ({ value: t.id, label: `${formatDate(t.date)} · ${t.circuit.name}` }));
    case "setups":
      return (await prisma.suspensionSetup.findMany({ where: { userId }, orderBy: { date: "desc" }, include: { motorcycle: true } })).map((s) => ({ value: s.id, label: `${s.name} · ${s.motorcycle.brand} ${s.motorcycle.model} · ${formatDate(s.date)}` }));
    case "tires":
      return (await prisma.tire.findMany({ where: { userId }, orderBy: [{ status: "asc" }, { createdAt: "desc" }] })).map((t) => ({
        value: t.id,
        label: `${optionLabel(TIRE_POSITION, t.position)} · ${t.brand} ${t.model}${t.size ? ` ${t.size}` : ""} [${optionLabel(TIRE_STATUS, t.status)}]`,
      }));
    case "sessions":
      return (await prisma.ridingSession.findMany({ where: { userId }, orderBy: [{ trackday: { date: "desc" } }, { number: "asc" }], include: { trackday: { include: { circuit: true } } } })).map((s) => ({
        value: s.id,
        label: `${formatDate(s.trackday.date)} · ${s.trackday.circuit.name} · ${s.name || `Tanda ${s.number}`}`,
      }));
    default:
      return [];
  }
}
