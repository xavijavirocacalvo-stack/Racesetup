import { es, type Dict } from "./es";
import { en } from "./en";

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];

const dicts: Record<Locale, Partial<{ [K in keyof Dict]: Partial<Dict[K]> }>> = { es, en };

/** Devuelve el diccionario del idioma con fallback a español clave a clave. */
export function getDict(locale: string = "es"): Dict {
  const d = dicts[(LOCALES as readonly string[]).includes(locale) ? (locale as Locale) : "es"];
  const out = {} as Dict;
  for (const k of Object.keys(es) as (keyof Dict)[]) {
    (out as Record<string, unknown>)[k] = { ...es[k], ...(d[k] ?? {}) };
  }
  return out;
}
