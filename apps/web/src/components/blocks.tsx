import { SITE } from "@/config/site";

export function SectionHead({ ch, title, lead, center = false }: { ch: string; title: React.ReactNode; lead?: string; center?: boolean }) {
  return (
    <div className={`mb-12 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="channel mb-3">{ch}</p>
      <h2 className="h-section">{title}</h2>
      {lead && <p className="lead mt-4">{lead}</p>}
    </div>
  );
}

export function PageHero({ ch, title, lead }: { ch: string; title: React.ReactNode; lead: string }) {
  return (
    <section className="grid-bg border-b border-graphite-700">
      <div className="wrap py-16 sm:py-24">
        <p className="channel mb-4">{ch}</p>
        <h1 className="h-display text-5xl sm:text-7xl">{title}</h1>
        <p className="lead mt-6 max-w-2xl">{lead}</p>
      </div>
    </section>
  );
}

export function Trace({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 160" className={className} aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stopColor="#B7F000" stopOpacity="0" /><stop offset=".15" stopColor="#B7F000" /><stop offset=".85" stopColor="#B7F000" /><stop offset="1" stopColor="#B7F000" stopOpacity="0" /></linearGradient>
      </defs>
      <polyline fill="none" stroke="#34383D" strokeWidth="1" points="0,80 1200,80" />
      <polyline fill="none" stroke="url(#fade)" strokeWidth="3" points="0,130 70,128 140,100 200,40 250,34 320,88 380,136 450,138 500,84 560,30 610,26 680,82 750,128 820,126 880,60 940,40 1000,44 1060,104 1120,132 1200,130" />
      <polyline fill="none" stroke="#FFFFFF" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="5 6" points="0,136 70,134 140,110 200,52 250,44 320,98 380,142 450,144 500,94 560,42 610,36 680,92 750,134 820,134 880,72 940,50 1000,54 1060,112 1120,138 1200,136" />
    </svg>
  );
}

export function Shot({ file, alt, mobile = false, priority = false }: { file: string; alt: string; mobile?: boolean; priority?: boolean }) {
  return (
    <figure className={`overflow-hidden border border-graphite-500 bg-ink-900 shadow-2xl shadow-black/60 ${mobile ? "rounded-[28px] p-2" : "rounded-lg"}`}>
      {!mobile && (
        <div className="flex h-7 items-center gap-1.5 border-b border-graphite-700 px-3" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-graphite-500" /><span className="h-2.5 w-2.5 rounded-full bg-graphite-500" /><span className="h-2.5 w-2.5 rounded-full bg-lime" />
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/capturas/${file}.png`} alt={alt} loading={priority ? "eager" : "lazy"} className={`block w-full ${mobile ? "rounded-[20px]" : ""}`} width={mobile ? 412 : 1440} height={mobile ? 892 : 900} />
    </figure>
  );
}

export function CtaBand() {
  return (
    <section className="relative overflow-hidden border-y border-graphite-700 bg-ink-900">
      <Trace className="absolute inset-x-0 bottom-0 h-32 w-full opacity-40" />
      <div className="wrap relative py-20 text-center">
        <p className="channel mb-4">Box abierto</p>
        <h2 className="h-display text-5xl sm:text-6xl">Llega al box con <span className="text-lime">datos</span>,<br />no con recuerdos.</h2>
        <p className="lead mx-auto mt-5 max-w-xl">Crea tu cuenta gratis y registra tu próxima jornada en minutos.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`${SITE.appUrl}/registro`} className="btn-primary">Crear cuenta gratis</a>
          <a href="/funcionamiento/" className="btn-ghost">Ver cómo funciona</a>
        </div>
      </div>
    </section>
  );
}
