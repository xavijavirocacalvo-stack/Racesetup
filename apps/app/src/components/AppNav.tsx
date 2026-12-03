"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@racesetup/brand";
import { Icon, type IconName } from "./ui";
import { LogoutButton } from "./LogoutButton";

type Item = { href: string; label: string; icon: IconName };

const MAIN: Item[] = [
  { href: "/app", label: "Panel", icon: "dashboard" },
  { href: "/app/motos", label: "Motos", icon: "moto" },
  { href: "/app/suspension", label: "Suspensión", icon: "suspension" },
  { href: "/app/geometria", label: "Geometría", icon: "geometry" },
  { href: "/app/neumaticos", label: "Neumáticos", icon: "tire" },
  { href: "/app/jornadas", label: "Jornadas", icon: "flag" },
  { href: "/app/circuitos", label: "Circuitos", icon: "track" },
  { href: "/app/tiempos", label: "Tiempos", icon: "timer" },
  { href: "/app/comparador", label: "Comparador", icon: "compare" },
  { href: "/app/informes", label: "Informes", icon: "report" },
  { href: "/app/asistente", label: "Asistente", icon: "assistant" },
];

const SECONDARY: Item[] = [
  { href: "/app/perfil", label: "Perfil", icon: "user" },
  { href: "/app/ayuda", label: "Ayuda", icon: "help" },
];

const MOBILE: Item[] = [
  { href: "/app", label: "Panel", icon: "dashboard" },
  { href: "/app/jornadas", label: "Jornadas", icon: "flag" },
  { href: "/app/tiempos", label: "Tiempos", icon: "timer" },
  { href: "/app/suspension", label: "Setups", icon: "suspension" },
];

function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  const secondary = isAdmin ? [...SECONDARY, { href: "/admin", label: "Administración", icon: "shield" as IconName }] : SECONDARY;

  const link = (it: Item) => {
    const active = isActive(pathname, it.href);
    return (
      <Link
        key={it.href}
        href={it.href}
        aria-current={active ? "page" : undefined}
        className={`group relative flex items-center gap-3 rounded px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-lime/10 text-lime" : "text-graphite-200 hover:bg-graphite-700 hover:text-white"}`}
      >
        {active && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-lime" />}
        <Icon name={it.icon} className="h-[18px] w-[18px]" />
        {it.label}
      </Link>
    );
  };

  return (
    <>
      {/* Escritorio / tablet horizontal */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-graphite-700 bg-ink-900 lg:flex">
        <div className="flex h-16 items-center border-b border-graphite-700 px-5">
          <Link href="/app" aria-label="RACESETUP inicio">
            <Logo size={26} />
          </Link>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Principal">
          <p className="channel px-3 pb-2 pt-1">Telemetría · Garaje</p>
          {MAIN.map(link)}
        </nav>
        <div className="space-y-0.5 border-t border-graphite-700 p-3">
          {secondary.map(link)}
          <div className="mt-2 flex items-center justify-between gap-2 rounded bg-ink-700 px-3 py-2">
            <span className="truncate text-xs text-graphite-300">{name}</span>
            <LogoutButton compact />
          </div>
        </div>
      </aside>

      {/* Móvil / tablet: barra superior + barra inferior */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-graphite-700 bg-ink-900/95 px-4 backdrop-blur lg:hidden" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <Link href="/app" aria-label="RACESETUP inicio">
          <Logo size={22} />
        </Link>
        <Link href="/app/perfil" className="btn-ghost h-9 w-9 px-0" aria-label="Perfil">
          <Icon name="user" />
        </Link>
      </header>
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-graphite-700 bg-ink-900/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Navegación inferior"
      >
        {MOBILE.map((it) => {
          const active = isActive(pathname, it.href);
          return (
            <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`flex h-[60px] flex-col items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${active ? "text-lime" : "text-graphite-300"}`}>
              <Icon name={it.icon} />
              {it.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => setOpen(true)} className="flex h-[60px] flex-col items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-graphite-300" aria-expanded={open} aria-controls="more-sheet">
          <Icon name="more" />
          Más
        </button>
      </nav>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" id="more-sheet" aria-label="Más secciones">
          <button className="absolute inset-0 bg-black/70" aria-label="Cerrar" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-lg border-t border-graphite-500 bg-ink-700 p-4" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}>
            <div className="kerb mb-4 w-16" />
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">{[...MAIN, ...secondary].map(link)}</div>
            <div className="mt-4 border-t border-graphite-700 pt-3">
              <LogoutButton />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
