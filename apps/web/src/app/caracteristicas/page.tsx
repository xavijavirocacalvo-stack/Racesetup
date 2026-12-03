import type { Metadata } from "next";
import { FEATURES } from "@/config/content";
import { CtaBand, PageHero } from "@/components/blocks";

export const metadata: Metadata = { title: "Características", description: "Setups de suspensión, geometría, neumáticos, jornadas, tiempos por vuelta, comparador, informes PDF y asistente para pilotos de circuito.", alternates: { canonical: "/caracteristicas/" } };

const MORE = [
  ["Gestión de motos", "Marca, modelo, año, cilindrada y categoría (pitbike, supermotard, supersport, superbike, naked, motos de circuito u otras), con sus componentes."],
  ["PWA instalable", "Instálala en tu móvil, tablet u ordenador desde el navegador. Se abre a pantalla completa como una app."],
  ["Multidispositivo", "Empieza en el box con el móvil y revisa en casa con el ordenador. Tus datos te siguen."],
  ["Exportación", "Descarga toda tu información en formatos abiertos (JSON y CSV)."],
  ["Seguridad", "Contraseñas cifradas con scrypt, sesiones seguras, protección contra fuerza bruta y CSRF."],
  ["Español primero", "Interfaz en español, con arquitectura preparada para nuevos idiomas."],
];

export default function Features() {
  return (
    <>
      <PageHero ch="Características" title={<>Ingeniería de pista, <span className="text-lime">sin complicaciones</span></>} lead="Todo lo que un piloto amateur o un pequeño equipo necesita para registrar, entender y compartir la puesta a punto de su moto." />
      <div className="wrap space-y-6 py-20">
        {FEATURES.map((f, i) => (
          <article id={f.id} key={f.id} className="card grid scroll-mt-24 gap-8 p-8 md:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="channel">{f.ch} · {String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-2 font-display text-4xl font-bold uppercase">{f.title}</h2>
            </div>
            <div>
              <p className="lead">{f.text}</p>
              <ul className="mt-5 space-y-2">{f.points.map((p) => <li key={p} className="flex gap-3 text-graphite-200"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-lime" />{p}</li>)}</ul>
            </div>
          </article>
        ))}
        <div className="grid gap-6 pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {MORE.map(([t, d]) => <div key={t} className="border-l-2 border-lime pl-5"><h3 className="font-display text-2xl font-bold uppercase">{t}</h3><p className="mt-1 text-sm text-graphite-300">{d}</p></div>)}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
