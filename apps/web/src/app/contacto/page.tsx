import type { Metadata } from "next";
import { PageHero } from "@/components/blocks";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contacto", description: "Escríbenos para dudas, sugerencias o soporte de RACESETUP.", alternates: { canonical: "/contacto/" } };

export default function Contact() {
  return (
    <>
      <PageHero ch="Contacto" title={<>Hablemos de <span className="text-lime">tu moto</span></>} lead="Dudas, sugerencias, errores o propuestas de colaboración. Respondemos personalmente." />
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <aside className="space-y-6 text-sm text-graphite-300">
          <div className="card p-6"><h2 className="font-display text-2xl font-bold uppercase text-white">Soporte de la app</h2><p className="mt-2">Si ya tienes cuenta, la sección Ayuda de la aplicación incluye guía rápida, preguntas frecuentes y glosario de parámetros.</p></div>
          <div className="card p-6"><h2 className="font-display text-2xl font-bold uppercase text-white">Privacidad</h2><p className="mt-2">Usamos tus datos de contacto solo para responder a tu mensaje. Más información en la <a className="text-lime hover:underline" href="/privacidad/">política de privacidad</a>.</p></div>
        </aside>
      </div>
    </>
  );
}
