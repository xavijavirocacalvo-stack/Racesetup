"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api, type ApiFail } from "@/lib/client";
import { formatLap, parseLap, parseSectors } from "@/lib/format";

/**
 * Entrada rápida de vueltas: una vuelta por línea.
 * Formatos: "1:42.345"  ó  "1:42.345  31.2 35.4 35.7"  (tiempo + sectores separados por espacios o ;)
 * Añade "x" al final para marcar la vuelta como no válida.
 */
export function LapEntry({ sessionId, nextLap }: { sessionId: string; nextLap: number }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const parsed = useMemo(() => {
    const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
    return lines.map((line, i) => {
      const invalid = /\s[xX]$/.test(line) || line === "x";
      const clean = line.replace(/\s[xX]$/, "");
      const [first, ...rest] = clean.split(/[\s;\t]+/).filter(Boolean);
      const timeMs = parseLap(first);
      const sectors = rest.length ? parseSectors(rest.join(";")) : [];
      return { lapNumber: nextLap + i, timeMs, sectorsMs: sectors, valid: !invalid, ok: timeMs != null && sectors != null, raw: line };
    });
  }, [text, nextLap]);

  async function save() {
    if (!parsed.length || parsed.some((p) => !p.ok)) return;
    setBusy(true);
    setMsg(null);
    try {
      await api(`/api/v1/session-laps/${sessionId}`, { method: "POST", body: { laps: parsed.map((p) => ({ lapNumber: p.lapNumber, timeMs: p.timeMs, sectorsMs: p.sectorsMs, valid: p.valid })) } });
      setText("");
      setMsg({ ok: true, text: `${parsed.length} vuelta(s) guardada(s).` });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: (e as ApiFail).error });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label htmlFor="lap-entry" className="label">Una vuelta por línea: tiempo y, opcionalmente, sectores. Añade «x» al final para marcarla como no válida.</label>
      <textarea id="lap-entry" className="input num min-h-[140px]" placeholder={"1:44.512  33.1  36.0  35.4\n1:43.980  32.9  35.8  35.3\n1:52.004 x"} value={text} onChange={(e) => setText(e.target.value)} />
      {parsed.length > 0 && (
        <ul className="mt-2 max-h-40 overflow-y-auto rounded border border-graphite-700 text-xs">
          {parsed.map((p, i) => (
            <li key={i} className={`num flex justify-between gap-2 px-3 py-1 ${p.ok ? "" : "bg-signal-red/10 text-signal-red"}`}>
              <span>V{p.lapNumber}</span>
              <span>{p.ok ? formatLap(p.timeMs) : `No reconocido: ${p.raw}`}</span>
              <span className="text-graphite-300">{p.sectorsMs?.length ? p.sectorsMs.map((s) => formatLap(s)).join(" · ") : ""}</span>
              <span>{p.valid ? "" : "no válida"}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className="btn-primary" disabled={busy || !parsed.length || parsed.some((p) => !p.ok)} onClick={save}>
          {busy ? "Guardando…" : `Guardar ${parsed.length || ""} vuelta(s)`}
        </button>
        {msg && <span role="status" className={`text-sm ${msg.ok ? "text-lime" : "text-signal-red"}`}>{msg.text}</span>}
      </div>
    </div>
  );
}
