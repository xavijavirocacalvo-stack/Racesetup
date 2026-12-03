"use client";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";
import type { AssistantRequest, AssistantResponse } from "@/lib/assistant/types";
import { AssistantAnswer } from "./AssistantBlocks";
import { Icon } from "./ui";

export function AssistantInline({ request, label }: { request: AssistantRequest; label: string }) {
  const [res, setRes] = useState<AssistantResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    setErr(null);
    try {
      setRes(await api<AssistantResponse>("/api/v1/assistant", { method: "POST", body: request }));
    } catch (e) {
      setErr((e as ApiFail).error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-graphite-700 bg-gradient-to-r from-lime/10 to-transparent px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2"><Icon name="assistant" className="h-5 w-5 text-lime" /><span className="section-title">Asistente</span></div>
        <button type="button" onClick={run} disabled={busy} className="btn-secondary btn-sm">{busy ? "Analizando…" : res ? "Actualizar" : label}</button>
      </div>
      <div className="panel-pad">
        {err && <p className="text-sm text-signal-red">{err}</p>}
        {res ? <AssistantAnswer res={res} /> : !err && <p className="text-sm text-graphite-300">Análisis basado únicamente en tus datos registrados. No recomienda ajustes mecánicos.</p>}
      </div>
    </section>
  );
}
