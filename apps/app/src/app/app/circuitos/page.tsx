import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listResource } from "@/lib/resources/service";
import { bestByCircuit } from "@/lib/queries";
import { formatLap, formatNumber } from "@/lib/format";
import { Empty, Icon, PageHeader, Panel } from "@/components/ui";
import { DeleteButton } from "@/components/DeleteButton";

export const metadata = { title: "Circuitos" };

export default async function CircuitsPage() {
  const user = await requireUser();
  const [circuits, bests] = await Promise.all([listResource(user.id, "circuits"), bestByCircuit(user.id)]);
  const best = new Map(bests.map((b) => [b.circuitId, b.timeMs]));
  return (
    <>
      <PageHeader channel="CH06 · Circuitos" title="Circuitos" subtitle="Los circuitos donde ruedas. Los datos de cada circuito los introduces tú." actions={<Link href="/app/nuevo/circuits" className="btn-primary"><Icon name="plus" className="h-4 w-4" />Registrar circuito</Link>} />
      {circuits.length ? (
        <Panel pad={false} className="overflow-x-auto">
          <table className="table-rs min-w-[640px]">
            <thead><tr><th>Circuito</th><th>Ubicación</th><th>Longitud</th><th>Sectores</th><th>Jornadas</th><th>Mejor vuelta</th><th /></tr></thead>
            <tbody>
              {circuits.map((c) => (
                <tr key={c.id}>
                  <td className="font-semibold">{c.name}</td>
                  <td className="text-graphite-300">{[c.location, c.country].filter(Boolean).join(", ") || "—"}</td>
                  <td className="num">{c.lengthM ? `${formatNumber(c.lengthM)} m` : "—"}</td>
                  <td className="num">{c.sectors ?? "—"}</td>
                  <td className="num"><Link href={`/app/jornadas?circuitId=${c.id}`} className="hover:text-lime">{c._count.trackdays}</Link></td>
                  <td className="num text-lime">{formatLap(best.get(c.id))}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link href={`/app/nuevo/trackdays?circuitId=${c.id}`} className="btn-ghost btn-sm">+ Jornada</Link>
                    <Link href={`/app/editar/circuits/${c.id}`} className="btn-ghost btn-sm">Editar</Link>
                    {c._count.trackdays === 0 && <DeleteButton resource="circuits" id={c.id} small />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      ) : (
        <Empty title="Sin circuitos" text="Registra el circuito antes de crear tu primera jornada." href="/app/nuevo/circuits" cta="Registrar circuito" />
      )}
    </>
  );
}
