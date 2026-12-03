"use client";
import Link from "next/link";
import { useState } from "react";
import { SITE } from "@/config/site";

const NAV = [
  ["/caracteristicas/", "Características"],
  ["/funcionamiento/", "Funcionamiento"],
  ["/capturas/", "Capturas"],
  ["/preguntas-frecuentes/", "Preguntas frecuentes"],
  ["/contacto/", "Contacto"],
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded border border-graphite-500">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
      </button>
      {open && (
        <nav id="mobile-nav" className="absolute inset-x-0 top-16 border-b border-graphite-700 bg-ink-700 p-5" aria-label="Menú móvil">
          <ul className="space-y-1">
            {NAV.map(([href, label]) => <li key={href}><Link href={href} onClick={() => setOpen(false)} className="block rounded px-3 py-3 font-semibold hover:bg-graphite-700">{label}</Link></li>)}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a href={`${SITE.appUrl}/login`} className="btn-ghost h-11">Entrar</a>
            <a href={`${SITE.appUrl}/registro`} className="btn-primary h-11">Crear cuenta</a>
          </div>
        </nav>
      )}
    </div>
  );
}
