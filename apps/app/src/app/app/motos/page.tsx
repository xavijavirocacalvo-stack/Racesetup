import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listResource } from "@/lib/resources/service";
import { MOTO_CATEGORIES, optionLabel } from "@/lib/resources/fields";
import { Empty, Icon, PageHeader } from "@/components/ui";

export const metadata = { title: "Motos" };

export default async function MotosPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const user = await requireUser();
  const { category } = await searchParams;
  const motos = await listResource(user.id, "motorcycles", { category });
  return (
    <>
      <PageHeader channel="CH02 · Garaje" title="Motos" subtitle="Tus motocicletas, sus componentes y su historial técnico." actions={<Link href="/app/nuevo/motorcycles" className="btn-primary"><Icon name="plus" className="h-4 w-4" />Añadir moto</Link>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/app/motos" className={!category ? "chip-lime" : "chip hover:text-white"}>Todas</Link>
        {MOTO_CATEGORIES.map((c) => (
          <Link key={c.value} href={`/app/motos?category=${c.value}`} className={category === c.value ? "chip-lime" : "chip hover:text-white"}>{c.label}</Link>
        ))}
      </div>
      {motos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {motos.map((m) => (
            <Link key={m.id} href={`/app/motos/${m.id}`} className="panel group relative overflow-hidden p-5 transition-colors hover:border-lime">
              <span className="absolute right-0 top-0 h-full w-1 bg-kerb opacity-0 transition-opacity group-hover:opacity-100" />
              <p className="channel">{optionLabel(MOTO_CATEGORIES, m.category)}</p>
              <p className="mt-1 font-display text-2xl font-bold uppercase leading-tight">{m.brand} <span className="text-lime">{m.model}</span></p>
              <p className="text-sm text-graphite-300">{[m.nickname, m.year, m.displacement ? `${m.displacement} cc` : null].filter(Boolean).join(" · ") || "—"}</p>
              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-graphite-700 pt-3 text-center">
                {[["Setups", m._count.setups], ["Jornadas", m._count.trackdays], ["Componentes", m._count.components]].map(([l, v]) => (
                  <div key={l as string}><dt className="channel">{l}</dt><dd className="num text-lg">{v}</dd></div>
                ))}
              </dl>
            </Link>
          ))}
        </div>
      ) : (
        <Empty title={category ? "Sin motos en esta categoría" : "Tu garaje está vacío"} text="Añade tu primera moto para empezar a registrar setups y jornadas." href="/app/nuevo/motorcycles" cta="Añadir moto" />
      )}
    </>
  );
}
