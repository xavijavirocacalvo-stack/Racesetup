"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";
import { formatLap } from "@/lib/format";

type Mapping = { time: number; lap?: number | null; sectors?: number[]; valid?: number | null };
type Preview = { headers: string[]; sample: string[][]; mapping: Mapping | null; laps: { lapNumber: number; timeMs: number; sectorsMs: number[]; valid: boolean }[]; total: number; errors: { line: number; message: string }[]; committed: number };

const TEMPLATE = "lap;time;s1;s2;s3;valid\n1;1:48.512;34.101;37.002;37.409;1\n2;1:45.230;33.050;36.120;36.060;1\n";

export function CsvImport({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [csv, setCsv] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [mapping, setMapping] = useState<Mapping | null>(null);
  const [replace, setReplace] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(content: string, map: Mapping | null, commit: boolean) {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<Preview>(`/api/v1/session-import/${sessionId}`, { method: "POST", body: { csv: content, mapping: map ?? undefined, commit, replace } });
      setPreview(r);
      if (!map) setMapping(r.mapping ?? { time: 0, lap: null, sectors: [], valid: null });
      if (commit) {
        setMsg({ ok: true, text: `${r.committed} vuelta(s) importada(s).` });
        setCsv(null);
        setPreview(null);
        router.refresh();
      }
    } catch (e) {
      setMsg({ ok: false, text: (e as ApiFail).error });
    } finally {
      setBusy(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 1_000_000) return setMsg({ ok: false, text: "El archivo supera 1 MB." });
    const text = await f.text();
    setCsv(text);
    setFileName(f.name);
    setMapping(null);
    await run(text, null, false);
  }

  const col = (label: string, value: number | null | undefined, onChange: (v: number | null) => void, required = false) => (
    <label className="block text-xs">
      <span className="label">{label}</span>
      <select className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}>
        {!required && <option value="">— Ninguna —</option>}
        {preview?.headers.map((h, i) => <option key={i} value={i}>{h || `Columna ${i + 1}`}</option>)}
      </select>
    </label>
  );

  return (
    <div className="space-y-4">
      <div className="text-sm text-graphite-300">
        <p>Importa un archivo <b>CSV/TXT</b> con una columna de tiempo por vuelta (y opcionalmente número de vuelta y sectores). Puedes usar el formato RACESETUP o cualquier exportación de hoja de cálculo indicando qué columna es cada dato.</p>
        <p className="mt-1">RACESETUP no se integra directamente con dispositivos de cronometraje: solo lee archivos de texto que tú exportes.</p>
        <a className="link mt-1 inline-block text-xs" href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`} download="plantilla-racesetup.csv">Descargar plantilla CSV</a>
      </div>
      <label className="btn-secondary cursor-pointer">
        <input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" className="sr-only" onChange={onFile} />
        Seleccionar archivo
      </label>
      {fileName && <span className="ml-3 text-sm text-graphite-300">{fileName}</span>}

      {preview && mapping && csv && (
        <div className="space-y-4 rounded border border-graphite-700 p-4">
          <p className="channel-lime">Mapeo de columnas</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {col("Tiempo de vuelta *", mapping.time, (v) => setMapping({ ...mapping, time: v ?? 0 }), true)}
            {col("Nº de vuelta", mapping.lap, (v) => setMapping({ ...mapping, lap: v }))}
            {col("Válida (1/0)", mapping.valid, (v) => setMapping({ ...mapping, valid: v }))}
          </div>
          <fieldset>
            <legend className="label">Columnas de sectores</legend>
            <div className="flex flex-wrap gap-3">
              {preview.headers.map((h, i) => (
                <label key={i} className="flex items-center gap-1.5 text-xs">
                  <input type="checkbox" className="accent-lime" checked={mapping.sectors?.includes(i) ?? false} onChange={(e) => setMapping({ ...mapping, sectors: e.target.checked ? [...(mapping.sectors ?? []), i].sort((a, b) => a - b) : (mapping.sectors ?? []).filter((x) => x !== i) })} />
                  {h || `Col ${i + 1}`}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className="btn-ghost btn-sm" onClick={() => run(csv, mapping, false)} disabled={busy}>Actualizar vista previa</button>
          <div>
            <p className="channel mb-1">Vista previa · {preview.total} vueltas reconocidas</p>
            <ul className="num max-h-48 overflow-y-auto rounded border border-graphite-700 text-xs">
              {preview.laps.slice(0, 50).map((l, i) => (
                <li key={i} className="flex justify-between gap-2 px-3 py-1 odd:bg-white/[0.02]"><span>V{l.lapNumber}</span><span>{formatLap(l.timeMs)}</span><span className="text-graphite-300">{l.sectorsMs.map((s) => formatLap(s)).join(" · ")}</span><span>{l.valid ? "" : "no válida"}</span></li>
              ))}
            </ul>
            {preview.errors.length > 0 && (
              <ul className="mt-2 space-y-0.5 text-xs text-signal-amber">
                {preview.errors.slice(0, 8).map((e, i) => <li key={i}>Línea {e.line}: {e.message}</li>)}
              </ul>
            )}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-lime" checked={replace} onChange={(e) => setReplace(e.target.checked)} />Reemplazar las vueltas existentes de esta tanda</label>
          <button type="button" className="btn-primary" disabled={busy || !preview.total} onClick={() => run(csv, mapping, true)}>{busy ? "Importando…" : `Importar ${preview.total} vueltas`}</button>
        </div>
      )}
      {msg && <p role="status" className={`text-sm ${msg.ok ? "text-lime" : "text-signal-red"}`}>{msg.text}</p>}
    </div>
  );
}
