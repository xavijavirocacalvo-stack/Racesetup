import type { Metadata } from "next";
import { MOBILE_SHOTS, SHOTS } from "@/config/content";
import { CtaBand, PageHero, Shot } from "@/components/blocks";

export const metadata: Metadata = { title: "Capturas de la aplicación", description: "Capturas reales de RACESETUP en ordenador y móvil.", alternates: { canonical: "/capturas/" } };

export default function Screens() {
  return (
    <>
      <PageHero ch="Capturas" title={<>Así es <span className="text-lime">RACESETUP</span></>} lead="Capturas reales de la aplicación. Los datos que aparecen son ficticios, generados para la demostración." />
      <div className="wrap grid gap-12 py-20 md:grid-cols-2">
        {SHOTS.map((s) => (
          <div key={s.file}>
            <Shot file={s.file} alt={`${s.title}: ${s.text}`} />
            <h2 className="mt-4 font-display text-2xl font-bold uppercase">{s.title}</h2>
            <p className="text-sm text-graphite-300">{s.text}</p>
          </div>
        ))}
      </div>
      <section className="border-t border-graphite-700 bg-ink-900">
        <div className="wrap py-20">
          <h2 className="h-section mb-10">En el móvil</h2>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            {MOBILE_SHOTS.map((s) => <div key={s.file} className="mx-auto w-full max-w-[280px]"><Shot file={s.file} alt={s.title} mobile /><p className="mt-3 text-center text-sm text-graphite-300">{s.title}</p></div>)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
