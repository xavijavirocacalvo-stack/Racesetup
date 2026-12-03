"use client";
import { useState } from "react";
import { Icon } from "./ui";

/** Descargar o compartir un informe PDF (Web Share API con archivos cuando el dispositivo lo permite). */
export function ReportActions({ href, filename }: { href: string; filename: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  async function share() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(href);
      if (!res.ok) throw new Error("No se ha podido generar el informe.");
      const blob = await res.blob();
      const file = new File([blob], filename.replace(/[^\w.-]+/g, "-"), { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Informe RACESETUP" });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
        setMsg("Tu dispositivo no permite compartir archivos: se ha descargado el PDF para que lo envíes.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <a href={href} className="btn-primary" download><Icon name="download" className="h-4 w-4" />Descargar PDF</a>
        <a href={`${href}${href.includes("?") ? "&" : "?"}inline=1`} target="_blank" rel="noreferrer" className="btn-ghost">Ver</a>
        <button type="button" onClick={share} className="btn-secondary" disabled={busy}><Icon name="share" className="h-4 w-4" />{busy ? "Preparando…" : "Compartir"}</button>
      </div>
      {msg && <p className="mt-2 text-xs text-graphite-300">{msg}</p>}
    </div>
  );
}
