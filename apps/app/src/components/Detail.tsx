import { FIELDS, optionLabel } from "@/lib/resources/fields";
import { formatDate, formatLap, formatNumber } from "@/lib/format";
import { KV } from "./ui";

/** Muestra los campos de un registro agrupados, con las mismas etiquetas y unidades que el formulario. */
export function RecordFields({ resource, record, exclude = [], refLabels = {} }: { resource: string; record: Record<string, unknown>; exclude?: string[]; refLabels?: Record<string, string> }) {
  const fields = FIELDS[resource].filter((f) => !exclude.includes(f.name) && f.type !== "textarea" && !f.hidden);
  const groups = [...new Set(fields.map((f) => f.group ?? ""))];
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g}>
          {g && <p className="channel-lime mb-2">{g}</p>}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            {fields.filter((f) => (f.group ?? "") === g).map((f) => {
              const v = record[f.name];
              let shown: string | null = null;
              if (v == null || v === "") shown = null;
              else if (f.type === "select") shown = optionLabel(f.options, v);
              else if (f.type === "ref") shown = refLabels[f.name] ?? "Vinculado";
              else if (f.type === "date") shown = formatDate(v as Date);
              else if (f.type === "laptime") shown = formatLap(v as number);
              else if (typeof v === "number") shown = formatNumber(v);
              else if (typeof v === "boolean") shown = v ? "Sí" : "No";
              else shown = String(v);
              return <KV key={f.name} label={f.label} value={shown} unit={typeof v === "number" ? f.unit : undefined} />;
            })}
          </dl>
        </div>
      ))}
    </div>
  );
}

export function Notes({ text, title = "Observaciones" }: { text?: string | null; title?: string }) {
  if (!text) return null;
  return (
    <div className="mt-5 border-l-2 border-lime/60 pl-4">
      <p className="channel mb-1">{title}</p>
      <p className="whitespace-pre-wrap text-sm text-graphite-200">{text}</p>
    </div>
  );
}
