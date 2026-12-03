import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { diffRecords, parameterHistory } from "@/lib/analysis/setups";
import { FIELDS } from "@/lib/resources/fields";
import { formatDate, formatNumber } from "@/lib/format";
import { Empty, PageHeader, Panel } from "@/components/ui";
import { LineChart } from "@/components/LineChart";
import { ReportActions } from "@/components/ReportActions";
import { AssistantInline } from "@/components/AssistantInline";

export const metadata = { title: "Comparador de setups" };

const fmt = (v: unknown) => (v == null || v === "" ? "—" : typeof v === "number" ? formatNumber(v) : String(v));
const NUMERIC = FIELDS.setups.filter((f) => f.type === "number");

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string; param?: string; onlyChanged?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const setups = await prisma.suspensionSetup.findMany({ where: { userId: user.id }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], include: { motorcycle: true } });
  if (setups.length < 2) {
    return (<><PageHeader channel="CH09 · Comparador" title="Comparador de setups" /><Empty title="Necesitas al menos dos setups" text="Registra o duplica un setup para poder comparar." href="/app/nuevo/setups" cta="Nuevo setup" /></>);
  }
  const a = setups.find((s) => s.id === sp.a) ?? setups[1];
  const b = setups.find((s) => s.id === sp.b) ?? setups[0];
  const onlyChanged = sp.onlyChanged === "1";
  const diffs = diffRecords("setups", a as unknown as Record<string, unknown>, b as unknown as Record<string, unknown>).filter((d) => d.field.name !== "notes");
  const changed = diffs.filter((d) => d.changed);
  const param = NUMERIC.find((f) => f.name === sp.param) ?? changed.find((d) => d.field.type === "number")?.field ?? NUMERIC[0];
  const sameMoto = setups.filter((s) => s.motorcycleId === b.motorcycleId);
  const hist = parameterHistory(sameMoto as unknown as Record<string, unknown>[], param.name);
  const groups = [...new Set(diffs.map((d) => d.field.group))];
  const label = (s: (typeof setups)[number]) => `${s.name} · ${s.motorcycle.brand} ${s.motorcycle.model} · ${formatDate(s.date)}`;

  return (
    <>
      <PageHeader channel="CH09 · Comparador" title="Comparador de setups" subtitle="Diferencias, parámetros modificados, evolución histórica y observaciones." />
      <form method="get" className="panel panel-pad mb-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label><span className="label">Setup A (referencia)</span><select name="a" defaultValue={a.id} className="input">{setups.map((s) => <option key={s.id} value={s.id}>{label(s)}</option>)}</select></label>
        <label><span className="label">Setup B</span><select name="b" defaultValue={b.id} className="input">{setups.map((s) => <option key={s.id} value={s.id}>{label(s)}</option>)}</select></label>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="onlyChanged" value="1" defaultChecked={onlyChanged} className="accent-lime" />Solo cambios</label>
          <button className="btn-primary">Comparar</button>
        </div>
      </form>

      {a.motorcycleId !== b.motorcycleId && <p className="mb-4 rounded border border-signal-amber/40 bg-signal-amber/10 px-4 py-2 text-sm text-signal-amber">Los setups son de motos distintas.</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title={`${changed.length} parámetros modificados`} channel="Diferencias" pad={false} className="overflow-x-auto lg:col-span-2">
          <table className="table-rs">
            <thead><tr><th>Parámetro</th><th className="text-right">A</th><th className="text-right">B</th><th className="text-right">Δ</th></tr></thead>
            {groups.map((g) => {
              const rows = diffs.filter((d) => d.field.group === g && (!onlyChanged || d.changed));
              if (!rows.length) return null;
              return (
                <tbody key={g}>
                  <tr><td colSpan={4} className="channel-lime bg-ink-900 py-1.5">{g}</td></tr>
                  {rows.map((d) => (
                    <tr key={d.field.name} className={d.changed ? "bg-lime/[0.04]" : ""}>
                      <td>
                        <Link href={`?a=${a.id}&b=${b.id}&param=${d.field.name}${onlyChanged ? "&onlyChanged=1" : ""}`} className={`hover:text-lime ${d.changed ? "font-semibold" : "text-graphite-300"}`} title={d.field.help}>{d.field.label}</Link>
                        {d.field.unit && <span className="ml-1 text-xs text-graphite-400">{d.field.unit}</span>}
                      </td>
                      <td className="num text-right">{fmt(d.a)}</td>
                      <td className={`num text-right ${d.changed ? "text-white" : ""}`}>{fmt(d.b)}</td>
                      <td className={`num text-right ${d.delta ? (d.delta > 0 ? "text-signal-amber" : "text-signal-blue") : "text-graphite-400"}`}>{d.delta != null ? (d.delta === 0 ? "=" : `${d.delta > 0 ? "+" : ""}${formatNumber(d.delta)}`) : d.changed ? "≠" : "="}</td>
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </Panel>
        <div className="space-y-6">
          <Panel title="Informe PDF" channel="Comparativa">
            <ReportActions href={`/api/v1/reports/compare?a=${a.id}&b=${b.id}`} filename={`comparativa-${a.name}-${b.name}.pdf`} />
          </Panel>
          <Panel title="Observaciones" channel="Notas">
            <p className="channel mb-1">A · {a.name}</p>
            <p className="mb-4 whitespace-pre-wrap text-sm text-graphite-200">{a.notes || "—"}</p>
            <p className="channel mb-1">B · {b.name}</p>
            <p className="whitespace-pre-wrap text-sm text-graphite-200">{b.notes || "—"}</p>
          </Panel>
        </div>
        <Panel title={`Evolución: ${param.label}`} channel={`${b.motorcycle.brand} ${b.motorcycle.model} · ${param.unit ?? ""}`} className="lg:col-span-3">
          <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
            <input type="hidden" name="a" value={a.id} /><input type="hidden" name="b" value={b.id} />
            <label className="min-w-[220px]"><span className="label">Parámetro</span><select name="param" defaultValue={param.name} className="input">{NUMERIC.map((f) => <option key={f.name} value={f.name}>{f.group} · {f.label}</option>)}</select></label>
            <button className="btn-secondary">Ver evolución</button>
          </form>
          <LineChart ariaLabel={`Evolución histórica de ${param.label}`} series={[{ name: param.label, color: "#B7F000", points: hist.map((h, i) => ({ x: i + 1, y: h.value, label: `${h.name} (${formatDate(h.date)})` })) }]} yFormat={(v) => formatNumber(v, undefined, 2)} xFormat={(v) => (hist[v - 1] ? formatDate(hist[v - 1].date, { day: "2-digit", month: "short" }) : "")} />
        </Panel>
        <div className="lg:col-span-3">
          <AssistantInline request={{ intent: "diff", setupA: a.id, setupB: b.id }} label="Resumir diferencias" />
        </div>
      </div>
    </>
  );
}
