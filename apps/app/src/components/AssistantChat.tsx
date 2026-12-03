"use client";
import { useEffect, useRef, useState } from "react";
import { api, type ApiFail } from "@/lib/client";
import type { AssistantRequest, AssistantResponse } from "@/lib/assistant/types";
import { AssistantAnswer } from "./AssistantBlocks";
import { Icon } from "./ui";

type Opt = { value: string; label: string };
type Msg = { role: "user"; text: string } | { role: "assistant"; res: AssistantResponse } | { role: "error"; text: string };

export function AssistantChat({ setups, trackdays, circuits }: { setups: Opt[]; trackdays: Opt[]; circuits: Opt[] }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<null | "diff" | "daySummary" | "history">(null);
  const [sel, setSel] = useState({ a: setups[1]?.value ?? "", b: setups[0]?.value ?? "", td: trackdays[0]?.value ?? "", c: "" });
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  async function ask(req: AssistantRequest, userText: string) {
    setMsgs((m) => [...m, { role: "user", text: userText }]);
    setBusy(true);
    try {
      const res = await api<AssistantResponse>("/api/v1/assistant", { method: "POST", body: req });
      setMsgs((m) => [...m, { role: "assistant", res }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "error", text: (e as ApiFail).error }]);
    } finally {
      setBusy(false);
      setMode(null);
    }
  }

  const chips: { label: string; run: () => void }[] = [
    { label: "Explicar un parámetro", run: () => ask({ intent: "explain" }, "¿Qué parámetros puedes explicarme?") },
    { label: "Diferencias entre setups", run: () => setMode("diff") },
    { label: "Registros incompletos", run: () => ask({ intent: "incomplete" }, "¿Qué registros tengo incompletos?") },
    { label: "Resumen de jornada", run: () => setMode("daySummary") },
    { label: "Interpretar histórico", run: () => setMode("history") },
  ];

  return (
    <div className="panel flex min-h-[60dvh] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {!msgs.length && (
          <div className="grid-bg rounded border border-graphite-700 p-5">
            <p className="channel-lime mb-2">Asistente RACESETUP · local</p>
            <p className="text-sm text-graphite-200">Analizo exclusivamente los datos que has registrado: explico parámetros, resumo diferencias entre setups, detecto registros incompletos, interpreto tu histórico y genero resúmenes de jornada.</p>
            <p className="mt-2 text-xs text-signal-amber">No recomiendo ajustes mecánicos ni invento datos. Las decisiones técnicas corresponden a un profesional cualificado.</p>
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-auto max-w-[85%] rounded-md rounded-br-none bg-lime px-4 py-2 text-sm font-medium text-ink">{m.text}</div>
          ) : m.role === "error" ? (
            <p key={i} className="text-sm text-signal-red">{m.text}</p>
          ) : (
            <div key={i} className="max-w-[95%] rounded-md rounded-bl-none border border-graphite-700 bg-ink p-4">
              <AssistantAnswer res={m.res} />
              {m.res.followUps && (
                <div className="mt-3 flex flex-wrap gap-2">{m.res.followUps.map((f) => <button key={f.label} className="chip hover:text-lime" onClick={() => ask(f.request, f.label)}>{f.label}</button>)}</div>
              )}
            </div>
          ),
        )}
        {busy && <p className="channel animate-pulse">Analizando datos…</p>}
        <div ref={end} />
      </div>

      <div className="border-t border-graphite-700 p-3 sm:p-4">
        {mode === "diff" && (
          <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <select className="input" value={sel.a} onChange={(e) => setSel({ ...sel, a: e.target.value })} aria-label="Setup A">{setups.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            <select className="input" value={sel.b} onChange={(e) => setSel({ ...sel, b: e.target.value })} aria-label="Setup B">{setups.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            <button className="btn-primary" disabled={setups.length < 2} onClick={() => ask({ intent: "diff", setupA: sel.a, setupB: sel.b }, "Resume las diferencias entre estos setups")}>Analizar</button>
          </div>
        )}
        {mode === "daySummary" && (
          <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto]">
            <select className="input" value={sel.td} onChange={(e) => setSel({ ...sel, td: e.target.value })} aria-label="Jornada">{trackdays.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            <button className="btn-primary" disabled={!trackdays.length} onClick={() => ask({ intent: "daySummary", trackdayId: sel.td }, "Genera el resumen de esta jornada")}>Resumir</button>
          </div>
        )}
        {mode === "history" && (
          <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto]">
            <select className="input" value={sel.c} onChange={(e) => setSel({ ...sel, c: e.target.value })} aria-label="Circuito"><option value="">Todos los circuitos</option>{circuits.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            <button className="btn-primary" onClick={() => ask({ intent: "history", circuitId: sel.c || undefined }, "Ayúdame a interpretar mi histórico")}>Analizar</button>
          </div>
        )}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {chips.map((c) => <button key={c.label} type="button" onClick={c.run} disabled={busy} className="chip shrink-0 hover:text-lime">{c.label}</button>)}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!q.trim()) return;
            const text = q.trim();
            setQ("");
            ask({ intent: "free", question: text }, text);
          }}
          className="flex gap-2"
        >
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: ¿Qué es el SAG? · Resume mi última jornada" maxLength={1000} aria-label="Pregunta al asistente" />
          <button className="btn-primary px-3" disabled={busy || !q.trim()} aria-label="Enviar"><Icon name="assistant" className="h-4 w-4" /></button>
        </form>
      </div>
    </div>
  );
}
