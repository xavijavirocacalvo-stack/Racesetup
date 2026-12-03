import { z } from "zod";
import type { FieldDef } from "./fields";
import { FIELDS } from "./fields";
import { parseLap, parseSectors } from "@/lib/format";

const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);

function numberSchema(f: FieldDef) {
  let n = z.number({ invalid_type_error: `${f.label}: número no válido` });
  if (f.type === "int") n = n.int(`${f.label}: debe ser un número entero`);
  if (f.min != null) n = n.min(f.min, `${f.label}: mínimo ${f.min}`);
  if (f.max != null) n = n.max(f.max, `${f.label}: máximo ${f.max}`);
  return z.preprocess((v) => {
    v = emptyToNull(v);
    if (typeof v === "string") {
      const parsed = Number(v.replace(",", "."));
      return Number.isNaN(parsed) ? v : parsed;
    }
    return v;
  }, f.required ? n : n.nullable());
}

function fieldSchema(f: FieldDef): z.ZodTypeAny {
  switch (f.type) {
    case "text":
    case "textarea": {
      let s = z.string().trim().max(f.maxLength ?? 2000, `${f.label}: máximo ${f.maxLength ?? 2000} caracteres`);
      if (f.required) return s.min(1, `${f.label} es obligatorio`);
      return z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : emptyToNull(v)), s.nullable());
    }
    case "number":
    case "int":
      return numberSchema(f);
    case "select": {
      const values = (f.options ?? []).map((o) => o.value) as [string, ...string[]];
      const e = z.enum(values, { errorMap: () => ({ message: `${f.label}: opción no válida` }) });
      return f.required ? e : z.preprocess(emptyToNull, e.nullable());
    }
    case "date": {
      const d = z.date({ invalid_type_error: `${f.label}: fecha no válida`, required_error: `${f.label} es obligatoria` });
      return z.preprocess((v) => {
        v = emptyToNull(v);
        if (typeof v === "string") {
          const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00Z` : v);
          return Number.isNaN(date.getTime()) ? "invalid" : date;
        }
        return v;
      }, f.required ? d : d.nullable());
    }
    case "ref": {
      const s = z.string().min(1).max(40).regex(/^[a-z0-9]+$/i, `${f.label}: referencia no válida`);
      return f.required ? z.string({ required_error: `${f.label} es obligatorio` }).pipe(s) : z.preprocess(emptyToNull, s.nullable());
    }
    case "boolean":
      return z.preprocess((v) => (v === "on" || v === "true" ? true : v === "false" ? false : v), z.boolean());
    case "laptime":
      return z.preprocess(
        (v) => (typeof v === "string" || typeof v === "number" ? parseLap(v) ?? "invalid" : v),
        z.number({ invalid_type_error: `${f.label}: usa el formato 1:42.345` }).int().min(1000, "Tiempo demasiado corto").max(3_600_000, "Tiempo demasiado largo"),
      );
    case "sectors":
      return z.preprocess(
        (v) => (v == null || v === "" ? [] : parseSectors(v as string | number[]) ?? "invalid"),
        z.array(z.number().int().positive(), { invalid_type_error: `${f.label}: formato no válido (ej. 31.2; 35.4; 35.7)` }).max(10),
      );
  }
}

export function buildSchema(resource: string, mode: "create" | "update") {
  const fields = FIELDS[resource];
  if (!fields) throw new Error(`Recurso desconocido: ${resource}`);
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) {
    const s = fieldSchema(f);
    shape[f.name] = mode === "update" || !f.required ? s.optional() : s;
  }
  // Claves desconocidas (p. ej. userId, id, role) se descartan siempre.
  return z.object(shape).strip();
}
