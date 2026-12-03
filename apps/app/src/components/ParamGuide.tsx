import { FIELDS } from "@/lib/resources/fields";

/** Guía desplegable con la explicación sencilla de cada parámetro de un recurso. */
export function ParamGuide({ resource, title = "Guía de parámetros" }: { resource: string; title?: string }) {
  const fields = FIELDS[resource].filter((f) => f.help);
  return (
    <details className="panel group">
      <summary className="flex items-center justify-between px-4 py-3 sm:px-5">
        <span>
          <span className="channel block">Explicaciones sencillas</span>
          <span className="section-title">{title}</span>
        </span>
        <span className="text-lime transition-transform group-open:rotate-45 text-2xl leading-none">+</span>
      </summary>
      <dl className="grid gap-x-6 gap-y-4 border-t border-graphite-700 p-4 sm:grid-cols-2 sm:p-5">
        {fields.map((f) => (
          <div key={f.name}>
            <dt className="text-sm font-semibold">
              {f.label} {f.unit && <span className="font-normal text-graphite-400">({f.unit})</span>}
            </dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-graphite-300">{f.help}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
