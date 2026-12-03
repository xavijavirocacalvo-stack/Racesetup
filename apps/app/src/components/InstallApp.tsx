"use client";
import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallApp() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const h = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (installed) return <p className="text-sm text-lime">RACESETUP ya está instalada en este dispositivo.</p>;
  return (
    <div className="space-y-3 text-sm text-graphite-300">
      {evt ? (
        <button className="btn-primary" onClick={async () => { await evt.prompt(); setEvt(null); }}>Instalar RACESETUP</button>
      ) : (
        <ul className="space-y-1.5">
          <li><b className="text-white">Android / Chrome / Edge:</b> menú ⋮ → «Instalar aplicación».</li>
          <li><b className="text-white">iPhone / iPad (Safari):</b> botón Compartir → «Añadir a pantalla de inicio».</li>
          <li><b className="text-white">Escritorio:</b> icono de instalación en la barra de direcciones.</li>
        </ul>
      )}
    </div>
  );
}
