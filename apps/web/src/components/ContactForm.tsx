"use client";
import { useState } from "react";
import { SITE } from "@/config/site";

export function ContactForm() {
  const [state, setState] = useState<{ status: "idle" | "sending" | "ok" | "error"; msg?: string; errors?: Record<string, string[]> }>({ status: "idle" });
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState({ status: "sending" });
    try {
      const res = await fetch(`${SITE.appUrl}/api/v1/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), email: fd.get("email"), subject: fd.get("subject"), message: fd.get("message"), website: fd.get("website"), privacy: fd.get("privacy") === "on" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setState({ status: "error", msg: data.error ?? "No se ha podido enviar.", errors: data.details });
      setState({ status: "ok", msg: data.message });
      (e.target as HTMLFormElement).reset();
    } catch {
      setState({ status: "error", msg: "No se ha podido conectar. Inténtalo de nuevo más tarde." });
    }
  }
  const err = (k: string) => state.errors?.[k]?.[0] && <p className="mt-1 text-xs text-signal-red">{state.errors[k]![0]}</p>;
  if (state.status === "ok") return <div role="status" className="card border-lime/50 p-8"><p className="channel mb-2">Mensaje enviado</p><p className="text-lg">{state.msg}</p></div>;
  return (
    <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="c-name" className="mb-1.5 block text-sm font-semibold">Nombre</label><input id="c-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="input" />{err("name")}</div>
        <div><label htmlFor="c-email" className="mb-1.5 block text-sm font-semibold">Email</label><input id="c-email" name="email" type="email" required autoComplete="email" className="input" />{err("email")}</div>
      </div>
      <div><label htmlFor="c-subject" className="mb-1.5 block text-sm font-semibold">Asunto</label><input id="c-subject" name="subject" maxLength={120} className="input" /></div>
      <div><label htmlFor="c-message" className="mb-1.5 block text-sm font-semibold">Mensaje</label><textarea id="c-message" name="message" required minLength={10} maxLength={4000} rows={6} className="input" />{err("message")}</div>
      <div className="hidden" aria-hidden><label>No rellenar<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-2 text-sm text-graphite-300"><input type="checkbox" name="privacy" required className="mt-1 h-4 w-4 accent-lime" /><span>He leído y acepto la <a href="/privacidad/" className="text-lime hover:underline">política de privacidad</a>.</span></label>
      {err("privacy")}
      {state.status === "error" && <p role="alert" className="rounded border border-signal-red/50 bg-signal-red/10 px-3 py-2 text-sm text-signal-red">{state.msg}</p>}
      <button className="btn-primary w-full sm:w-auto" disabled={state.status === "sending"}>{state.status === "sending" ? "Enviando…" : "Enviar mensaje"}</button>
    </form>
  );
}
