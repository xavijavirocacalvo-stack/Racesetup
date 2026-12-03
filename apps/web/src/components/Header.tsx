import Link from "next/link";
import { Logo } from "@racesetup/brand";
import { SITE } from "@/config/site";
import { MobileMenu } from "./MobileMenu";

export const NAV = [
  ["/caracteristicas/", "Características"],
  ["/funcionamiento/", "Funcionamiento"],
  ["/capturas/", "Capturas"],
  ["/preguntas-frecuentes/", "FAQ"],
  ["/contacto/", "Contacto"],
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-graphite-700/70 bg-ink/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="RACESETUP, inicio"><Logo size={26} /></Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-graphite-200 lg:flex" aria-label="Principal">
          {NAV.map(([href, label]) => <Link key={href} href={href} className="hover:text-lime">{label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <a href={`${SITE.appUrl}/login`} className="text-sm font-semibold text-graphite-200 hover:text-white">Entrar</a>
          <a href={`${SITE.appUrl}/registro`} className="btn-primary h-10 px-4 text-sm">Crear cuenta gratis</a>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
