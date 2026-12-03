import Link from "next/link";
import { Logo } from "@racesetup/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="grid-bg relative hidden overflow-hidden border-r border-graphite-700 bg-ink-900 p-10 lg:flex lg:flex-col lg:justify-between">
        <Logo size={30} />
        <div>
          <p className="channel-lime mb-4">CH00 · Paddock digital</p>
          <h2 className="font-display text-6xl font-extrabold uppercase italic leading-[0.9]">
            Cada vuelta
            <br />
            <span className="text-lime">cuenta.</span>
          </h2>
          <p className="mt-5 max-w-md text-graphite-300">Setups, neumáticos, jornadas y tiempos en un único cuaderno técnico. Llega al box con datos, no con recuerdos.</p>
          <svg viewBox="0 0 600 120" className="mt-10 w-full max-w-xl" aria-hidden>
            <polyline fill="none" stroke="#34383D" strokeWidth="1" points="0,60 600,60" />
            <polyline fill="none" stroke="#B7F000" strokeWidth="2.5" points="0,90 40,88 80,70 120,30 150,28 190,62 230,95 270,96 300,60 330,25 360,22 400,58 440,86 480,84 520,40 560,30 600,34" />
            <polyline fill="none" stroke="#FFFFFF" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="4 4" points="0,94 40,92 80,78 120,38 150,34 190,70 230,99 270,100 300,68 330,32 360,30 400,64 440,90 480,90 520,48 560,36 600,40" />
          </svg>
        </div>
        <p className="channel">© RACESETUP</p>
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Link href="/login" aria-label="RACESETUP">
            <Logo size={26} />
          </Link>
          <div className="kerb mt-4 w-20" />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
