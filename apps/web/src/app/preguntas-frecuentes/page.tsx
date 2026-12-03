import type { Metadata } from "next";
import { FAQ } from "@/config/content";
import { CtaBand, PageHero } from "@/components/blocks";

export const metadata: Metadata = { title: "Preguntas frecuentes", description: "Respuestas sobre RACESETUP: precio, compatibilidad, asistente, privacidad, exportación y uso sin conexión.", alternates: { canonical: "/preguntas-frecuentes/" } };

export default function Faq() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <>
      <PageHero ch="FAQ" title={<>Preguntas <span className="text-lime">frecuentes</span></>} lead="Lo que más nos preguntan sobre RACESETUP." />
      <div className="wrap max-w-3xl py-16">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b border-graphite-700">
            <summary className="flex items-center justify-between gap-4 py-6 font-display text-2xl font-bold uppercase">{q}<span className="text-3xl text-lime transition-transform group-open:rotate-45">+</span></summary>
            <p className="pb-6 leading-relaxed text-graphite-200">{a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <CtaBand />
    </>
  );
}
