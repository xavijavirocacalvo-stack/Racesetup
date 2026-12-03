import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listResource } from "@/lib/resources/service";
import { loadOptions } from "@/lib/ref-options";
import { formatDate, formatNumber } from "@/lib/format";
import { Empty, Icon, PageHeader, Panel } from "@/components/ui";
import { LineChart, seriesColor } from "@/components/LineChart";
import { ParamGuide } from "@/components/ParamGuide";

export const metadata = { title: "Geometría" };

const METRICS = [
  { key: "forkProtrusion", label: "Altura horquilla", unit: "mm" },
  { key: "rearRideHeight", label: "Altura trasera", unit: "mm" },
  { key: "wheelbase", label: "Entre ejes", unit: "mm" },
] as const;

export default async function GeometryPage({ searchParams }: { searchParams: Promise<{ motorcycleId?: string }> }) {
  const user = await requireUser();
  const motos = await loadOptions(user.id, "motorcycles");
  const { motorcycleId = motos[0]?.value } = await searchParams;
  const records = motorcycleId ? await listResource(user.id, "geometry", { motorcycleId }) : [];
  const chrono = [...records].reverse();
  const n = (v: number | null) => (v == null ? "—" : formatNumber(v));
  return (
    <>
      <PageHeader channel="CH04 · Chasis" title="Geometría" subtitle="Alturas, distancia entre ejes, posiciones y mediciones con su histórico." actions={<Link href={`/app/nuevo/geometry${motorcycleId ? `?motorcycleId=${motorcycleId}` : ""}`} className="btn-primary"><Icon name="plus" className="h-4 w-4" />Nueva medición</Link>} />
      {motos.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {motos.map((m) => <Link key={m.value} href={`/app/geometria?motorcycleId=${m.value}`} className={motorcycleId === m.value ? "chip-lime" : "chip hover:text-white"}>{m.label}</Link>)}
        </div>
      )}
      {!motos.length ? (
        <Empty title="Añade una moto primero" href="/app/nuevo/motorcycles" cta="Añadir moto" />
      ) : records.length ? (
        <div className="space-y-6">
          {chrono.length >= 2 && (
            <div className="grid gap-4 lg:grid-cols-3">
              {METRICS.map((m, i) => {
                const pts = chrono.map((r, idx) => ({ x: idx + 1, y: r[m.key] as number | null, label: formatDate(r.date) })).filter((p): p is { x: number; y: number; label: string } => p.y != null);
                return (
                  <Panel key={m.key} title={m.label} channel={`Evolución · ${m.unit}`}>
                    <LineChart ariaLabel={`Evolución de ${m.label}`} height={200} series={[{ name: m.label, color: seriesColor(i), points: pts }]} yFormat={(v) => formatNumber(v, undefined, 1)} xFormat={(v) => `#${v}`} />
                  </Panel>
                );
              })}
            </div>
          )}
          <Panel title="Registro histórico" channel={`${records.length} mediciones`} pad={false} className="overflow-x-auto">
            <table className="table-rs min-w-[720px]">
              <thead><tr><th>Fecha</th><th>Etiqueta</th><th>Horquilla</th><th>Trasera</th><th>Entre ejes</th><th>Lanz./Avance</th><th>Transmisión</th><th /></tr></thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap">{formatDate(r.date)}</td>
                    <td className="max-w-[200px] truncate" title={r.measurementNotes ?? undefined}>{r.label ?? "—"}</td>
                    <td className="num">{n(r.forkProtrusion)}</td>
                    <td className="num">{n(r.rearRideHeight)}</td>
                    <td className="num">{n(r.wheelbase)}</td>
                    <td className="num">{n(r.rakeDeg)}° / {n(r.trail)}</td>
                    <td className="num">{r.frontSprocket ?? "—"}/{r.rearSprocket ?? "—"}{r.chainLinks ? ` · ${r.chainLinks}e` : ""}</td>
                    <td className="text-right"><Link href={`/app/editar/geometry/${r.id}`} className="btn-ghost btn-sm">Editar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
          <ParamGuide resource="geometry" />
        </div>
      ) : (
        <Empty title="Sin mediciones" text="Registra la geometría actual como referencia antes de hacer cambios." href={`/app/nuevo/geometry?motorcycleId=${motorcycleId}`} cta="Registrar medición" />
      )}
    </>
  );
}
