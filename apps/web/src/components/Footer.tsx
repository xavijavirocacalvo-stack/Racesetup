import Link from "next/link";
import { Logo } from "@racesetup/brand";

export function Footer() {
  return (
    <footer className="border-t border-graphite-700 bg-ink-900">
      <div className="kerb" />
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo size={26} />
          <p className="mt-4 max-w-sm text-sm text-graphite-300">Cuaderno técnico digital para pilotos de moto en circuito. Setups, neumáticos, jornadas y tiempos en un solo lugar.</p>
        </div>
        <nav aria-label="Producto">
          <p className="channel mb-3">Producto</p>
          <ul className="space-y-2 text-sm text-graphite-200">
            <li><Link href="/caracteristicas/" className="hover:text-lime">Características</Link></li>
            <li><Link href="/funcionamiento/" className="hover:text-lime">Funcionamiento</Link></li>
            <li><Link href="/capturas/" className="hover:text-lime">Capturas</Link></li>
            <li><Link href="/preguntas-frecuentes/" className="hover:text-lime">Preguntas frecuentes</Link></li>
            <li><Link href="/contacto/" className="hover:text-lime">Contacto</Link></li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <p className="channel mb-3">Legal</p>
          <ul className="space-y-2 text-sm text-graphite-200">
            <li><Link href="/privacidad/" className="hover:text-lime">Política de privacidad</Link></li>
            <li><Link href="/aviso-legal/" className="hover:text-lime">Aviso legal</Link></li>
            <li><Link href="/condiciones/" className="hover:text-lime">Condiciones de uso</Link></li>
          </ul>
        </nav>
      </div>
      <div className="wrap border-t border-graphite-700 py-6 text-xs text-graphite-400">© {new Date().getFullYear()} RACESETUP. Las decisiones técnicas sobre tu moto deben tomarse con un profesional cualificado.</div>
    </footer>
  );
}
