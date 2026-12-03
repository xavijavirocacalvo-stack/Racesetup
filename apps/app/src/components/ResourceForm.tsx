"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FIELDS, type FieldDef } from "@/lib/resources/fields";
import { afterSavePath } from "@/lib/routes";
import { api, type ApiFail } from "@/lib/client";
import { formatLap } from "@/lib/format";

export type RefOptions = Record<string, { value: string; label: string }[]>;

function toInput(f: FieldDef, v: unknown): string | boolean {
  if (f.type === "boolean") return v === undefined || v === null ? true : Boolean(v);
  if (v == null) return "";
  if (f.type === "date") return String(v).slice(0, 10);
  if (f.type === "laptime") return typeof v === "number" ? formatLap(v) : String(v);
  if (f.type === "sectors") return Array.isArray(v) ? v.map((x) => formatLap(x)).join("; ") : String(v);
  if (typeof v === "number") return String(v).replace(".", ",");
  return String(v);
}

export function ResourceForm({
  resource,
  initial = {},
  id,
  refOptions = {},
  hiddenValues = {},
  cancelHref,
}: {
  resource: string;
  initial?: Record<string, unknown>;
  id?: string;
  refOptions?: RefOptions;
  hiddenValues?: Record<string, string>;
  cancelHref?: string;
}) {
  const router = useRouter();
  const fields = FIELDS[resource];
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, toInput(f, initial[f.name] ?? (f.type === "date" && !id && f.name === "date" ? new Date().toISOString() : f.required && !id ? (f.type === "select" ? f.options?.[0]?.value : f.type === "ref" ? refOptions[f.ref!]?.[0]?.value : undefined) : undefined))])),
  );
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openHelp, setOpenHelp] = useState<string | null>(null);

  const groups = useMemo(() => {
    const g: { name: string; fields: FieldDef[] }[] = [];
    for (const f of fields) {
      if (f.hidden || hiddenValues[f.name] !== undefined) continue;
      const name = f.group ?? "";
      const last = g[g.length - 1];
      if (last && last.name === name) last.fields.push(f);
      else g.push({ name, fields: [f] });
    }
    return g;
  }, [fields, hiddenValues]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    const body: Record<string, unknown> = { ...hiddenValues };
    for (const f of fields) {
      if (hiddenValues[f.name] !== undefined) continue;
      if (f.hidden && !id) continue;
      body[f.name] = values[f.name];
    }
    try {
      const res = id
        ? await api<{ item: Record<string, string> }>(`/api/v1/${resource}/${id}`, { method: "PATCH", body })
        : await api<{ item: Record<string, string> }>(`/api/v1/${resource}`, { method: "POST", body });
      router.push(afterSavePath(resource, res.item));
      router.refresh();
    } catch (err) {
      const f = err as ApiFail;
      setErrors(f.details ?? {});
      setMessage(f.error ?? "No se ha podido guardar.");
      setBusy(false);
    }
  }

  const set = (name: string, v: string | boolean) => setValues((s) => ({ ...s, [name]: v }));

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {groups.map((g, gi) => (
        <fieldset key={gi} className="panel panel-pad">
          {g.name && (
            <legend className="float-left mb-4 flex w-full items-center gap-2">
              <span className="h-3.5 w-[3px] bg-lime" />
              <span className="section-title">{g.name}</span>
            </legend>
          )}
          <div className="clear-both grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.fields.map((f) => {
              const err = errors[f.name]?.[0];
              const inputId = `f-${f.name}`;
              const wide = f.type === "textarea";
              return (
                <div key={f.name} className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={inputId} className="label">
                      {f.label}
                      {f.required && <span className="text-lime"> *</span>}
                      {f.unit && <span className="ml-1 font-normal text-graphite-400">({f.unit})</span>}
                    </label>
                    {f.help && (
                      <button
                        type="button"
                        className="mb-1.5 grid h-5 w-5 place-items-center rounded-full border border-graphite-500 text-[11px] font-bold text-graphite-300 hover:border-lime hover:text-lime"
                        aria-expanded={openHelp === f.name}
                        aria-controls={`${inputId}-help`}
                        aria-label={`Qué es ${f.label}`}
                        onClick={() => setOpenHelp(openHelp === f.name ? null : f.name)}
                      >
                        ?
                      </button>
                    )}
                  </div>
                  {f.type === "textarea" ? (
                    <textarea id={inputId} className={`input ${err ? "input-error" : ""}`} maxLength={f.maxLength} value={values[f.name] as string} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder} />
                  ) : f.type === "select" || f.type === "ref" ? (
                    <select id={inputId} className={`input ${err ? "input-error" : ""}`} value={values[f.name] as string} onChange={(e) => set(f.name, e.target.value)}>
                      {!f.required || f.type === "ref" ? <option value="">{f.required ? "Selecciona…" : "— Sin especificar —"}</option> : null}
                      {(f.type === "ref" ? refOptions[f.ref!] ?? [] : f.options ?? []).map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "boolean" ? (
                    <label className="flex h-10 items-center gap-2 text-sm">
                      <input id={inputId} type="checkbox" className="h-4 w-4 accent-lime" checked={values[f.name] as boolean} onChange={(e) => set(f.name, e.target.checked)} />
                      Sí
                    </label>
                  ) : (
                    <input
                      id={inputId}
                      className={`input ${err ? "input-error" : ""} ${["number", "int", "laptime", "sectors"].includes(f.type) ? "num" : ""}`}
                      type={f.type === "date" ? "date" : "text"}
                      inputMode={f.type === "number" ? "decimal" : f.type === "int" ? "numeric" : undefined}
                      maxLength={f.maxLength}
                      placeholder={f.placeholder}
                      value={values[f.name] as string}
                      onChange={(e) => set(f.name, e.target.value)}
                      autoComplete="off"
                    />
                  )}
                  {f.help && openHelp === f.name && (
                    <p id={`${inputId}-help`} className="mt-2 rounded border-l-2 border-lime bg-lime/5 px-3 py-2 text-xs leading-relaxed text-graphite-200">
                      {f.help}
                    </p>
                  )}
                  {err && <p className="mt-1 text-xs text-signal-red">{err}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      {message && (
        <p role="alert" className="rounded border border-signal-red/50 bg-signal-red/10 px-4 py-3 text-sm text-signal-red">
          {message}
        </p>
      )}
      <div className="sticky bottom-[68px] z-10 -mx-4 flex gap-2 border-t border-graphite-700 bg-ink/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <button type="submit" className="btn-primary flex-1 md:flex-none" disabled={busy}>
          {busy ? "Guardando…" : id ? "Guardar cambios" : "Guardar"}
        </button>
        <button type="button" className="btn-ghost" onClick={() => (cancelHref ? router.push(cancelHref) : router.back())}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
