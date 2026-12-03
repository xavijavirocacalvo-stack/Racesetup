import Link from "next/link";
import { SITE } from "@/config/site";
import { CATEGORIES, FEATURES, STEPS } from "@/config/content";
import { CtaBand, SectionHead, Shot, Trace } from "@/components/blocks";

export default function Home() {
  return (
    <>
      <section className="grid-bg relative overflow-hidden border-b border-graphite-700">
        <div className="wrap grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="channel mb-5">Cuaderno técnico · Motociclismo en circuito</p>
            <h1 className="h-display text-6xl sm:text-8xl">
              Tu moto.<br />Tus datos.<br /><span className="text-lime">Cada vuelta cuenta.</span>
            </h1>
            <p className="lead mt-7 max-w-xl">RACESETUP reúne setups de suspensión, geometría, neumáticos, jornadas y tiempos por vuelta en una aplicación pensada para el paddock. Compara, entiende y comparte con tu mecánico.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={`${SITE.appUrl}/registro`} className="btn-primary">Crear cuenta gratis</a>
              <Link href="/caracteristicas/" className="btn-ghost">Ver características</Link>
            </div>
            <p className="mt-5 text-sm text-graphite-400">Funciona en ordenador, tablet y móvil · Instalable como app · Sin tarjeta</p>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 -z-0 rounded-xl bg-lime/10 blur-3xl" aria-hidden />
            <div className="relative"><Shot file="panel" alt="Panel de control de RACESETUP con jornadas, setups, neumáticos y mejores tiempos" priority /></div>
            <div className="absolute -bottom-10 -left-6 hidden w-40 sm:block"><Shot file="movil-panel" alt="RACESETUP en un móvil" mobile /></div>
          </div>
        </div>
        <Trace className="h-24 w-full" />
      </section>

      <section className="border-b border-graphite-700 bg-ink-900" aria-label="Categorías">
        <div className="wrap flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-6">
          <span className="channel text-graphite-400">Para</span>
          {CATEGORIES.map((c) => <span key={c} className="font-display text-xl font-bold uppercase italic text-graphite-200">{c}</span>)}
        </div>
      </section>

      <section className="wrap py-24">
        <SectionHead ch="Todo en un solo sitio" title={<>Del garaje a la <span className="text-lime">bandera a cuadros</span></>} lead="Deja de buscar notas en el móvil, fotos de la libreta y mensajes con el mecánico. Cada dato técnico, ordenado y comparable." />
        <div className="grid gap-px overflow-hidden rounded-md border border-graphite-700 bg-graphite-700 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link key={f.id} href={`/caracteristicas/#${f.id}`} className="group bg-ink-700 p-6 transition-colors hover:bg-ink-600">
              <p className="font-mono text-[11px] tracking-[0.2em] text-graphite-400 group-hover:text-lime">{f.ch}</p>
              <h3 className="mt-2 font-display text-2xl font-bold uppercase">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-graphite-300">{f.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-graphite-700 bg-ink-900">
        <div className="wrap grid items-center gap-12 py-24 lg:grid-cols-2">
          <div>
            <SectionHead ch="CH08 · Cronometraje" title={<>Entiende tus <span className="text-lime">tiempos</span></>} lead="Mejor vuelta, media, consistencia y suma de mejores sectores. Compara dos tandas y observa en qué sector está la diferencia." />
            <ul className="space-y-3 text-graphite-200">
              {["Pega tus tiempos: una vuelta por línea, con sectores opcionales", "Importa CSV desde tu herramienta con mapeo de columnas", "Evolución por jornada en cada circuito", "Diferencias por sector entre tandas"].map((t) => <li key={t} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-lime" />{t}</li>)}
            </ul>
          </div>
          <Shot file="tiempos" alt="Pantalla de tiempos con gráfica de evolución y comparación de tandas" />
        </div>
      </section>

      <section className="wrap py-24">
        <SectionHead ch="Funcionamiento" title="Seis pasos. Cero papeles." center />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="card p-6">
              <span className="font-mono text-4xl font-semibold text-lime">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-graphite-300">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-graphite-700 bg-ink-900">
        <div className="wrap grid items-center gap-12 py-24 lg:grid-cols-2">
          <Shot file="asistente" alt="Asistente de RACESETUP resumiendo una jornada" />
          <div>
            <SectionHead ch="CH11 · Asistente" title={<>Un asistente que <span className="text-lime">no se inventa nada</span></>} lead="Analiza exclusivamente lo que tú registras. Explica cada parámetro, resume qué cambió entre setups, detecta registros incompletos e interpreta tu histórico." />
            <div className="rounded border border-signal-amber/40 bg-signal-amber/10 p-4 text-sm text-signal-amber">
              <strong>Principio de seguridad:</strong> el asistente nunca recomienda ajustes mecánicos. Las decisiones sobre suspensión, geometría o presiones corresponden a un técnico cualificado.
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["Tus datos son tuyos", "Exporta todo en JSON y CSV cuando quieras. Elimina tu cuenta y sus datos en un clic."],
            ["Privados por diseño", "Cada registro pertenece a tu cuenta. Nadie más puede consultarlo, ni siquiera desde el panel de administración."],
            ["Hecho para el paddock", "Interfaz oscura de alto contraste, legible al sol, con botones grandes para usar con guantes finos."],
          ].map(([t, d]) => (
            <div key={t} className="card p-6"><div className="kerb mb-5 w-12" /><h3 className="font-display text-2xl font-bold uppercase">{t}</h3><p className="mt-2 text-sm text-graphite-300">{d}</p></div>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
