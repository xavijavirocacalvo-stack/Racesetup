import type { Metadata } from "next";
import { STEPS } from "@/config/content";
import { CtaBand, PageHero, Shot } from "@/components/blocks";

export const metadata: Metadata = { title: "Funcionamiento", description: "Cómo funciona RACESETUP: registra tu moto, tu setup y tus jornadas, mete tus tiempos y comparte informes con tu mecánico.", alternates: { canonical: "/funcionamiento/" } };

const SHOTS = ["setup", "setup", "panel", "tanda", "comparador", "panel"];

export default function HowItWorks() {
  return (
    <>
      <PageHero ch="Funcionamiento" title={<>Del box a los <span className="text-lime">datos</span> en minutos</>} lead="Un flujo simple que encaja con cómo se vive un trackday: preparar, rodar, anotar, comparar y decidir con tu técnico." />
      <ol className="wrap space-y-20 py-20">
        {STEPS.map(([t, d], i) => (
          <li key={t} className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div>
              <span className="font-mono text-6xl font-semibold text-lime">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-2 font-display text-4xl font-bold uppercase">{t}</h2>
              <p className="lead mt-3">{d}</p>
            </div>
            <Shot file={SHOTS[i]} alt={`${t} en RACESETUP`} />
          </li>
        ))}
      </ol>
      <section className="border-t border-graphite-700 bg-ink-900">
        <div className="wrap grid gap-8 py-16 md:grid-cols-3">
          <div><h3 className="font-display text-2xl font-bold uppercase">Formato de importación</h3><p className="mt-2 text-sm text-graphite-300">CSV o TXT con una fila por vuelta. Separador coma, punto y coma o tabulador. Tiempos como 1:42.345 o 102.345.</p></div>
          <pre className="overflow-x-auto rounded border border-graphite-700 bg-ink p-4 font-mono text-sm text-lime md:col-span-2">{`lap;time;s1;s2;s3;valid
1;1:48.512;34.101;37.002;37.409;1
2;1:45.230;33.050;36.120;36.060;1`}</pre>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
