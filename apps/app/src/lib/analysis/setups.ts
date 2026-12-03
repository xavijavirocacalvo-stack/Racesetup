import { FIELDS, type FieldDef } from "@/lib/resources/fields";

export type SetupDiff = { field: FieldDef; a: unknown; b: unknown; delta: number | null; changed: boolean };

const SKIP = new Set(["motorcycleId", "name", "date"]);

/** Compara dos registros campo a campo usando las definiciones declarativas. */
export function diffRecords(resource: string, a: Record<string, unknown>, b: Record<string, unknown>): SetupDiff[] {
  return (FIELDS[resource] ?? [])
    .filter((f) => !SKIP.has(f.name) && f.type !== "ref")
    .map((f) => {
      const va = a[f.name] ?? null;
      const vb = b[f.name] ?? null;
      const numeric = typeof va === "number" && typeof vb === "number";
      return { field: f, a: va, b: vb, delta: numeric ? Math.round(((vb as number) - (va as number)) * 1000) / 1000 : null, changed: String(va ?? "") !== String(vb ?? "") };
    });
}

/** Evolución de un parámetro a lo largo de una serie temporal de setups. */
export function parameterHistory(setups: Record<string, unknown>[], field: string) {
  return setups
    .filter((s) => s[field] != null)
    .map((s) => ({ date: s.date as Date, name: s.name as string, value: s[field] as number }))
    .sort((x, y) => new Date(x.date).getTime() - new Date(y.date).getTime());
}

/** Campos importantes vacíos en un registro. */
export function missingImportant(resource: string, record: Record<string, unknown>): FieldDef[] {
  return (FIELDS[resource] ?? []).filter((f) => f.important && (record[f.name] == null || record[f.name] === ""));
}
