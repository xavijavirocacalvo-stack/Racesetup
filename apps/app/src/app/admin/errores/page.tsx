import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Panel, Empty } from "@/components/ui";
import { SimpleAction } from "@/components/admin/AdminActions";

export const metadata = { title: "Errores" };

export default async function AdminErrors({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  const { all } = await searchParams;
  const errors = await prisma.errorLog.findMany({ where: all ? {} : { resolved: false }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <PageHeader channel="Diagnóstico" title="Errores" subtitle="Errores no controlados capturados por la API." actions={<a href={all ? "/admin/errores" : "/admin/errores?all=1"} className="btn-ghost btn-sm">{all ? "Solo abiertos" : "Ver todos"}</a>} />
      {!errors.length && <Empty title="Sin errores" text="Nada que revisar." />}
      <div className="space-y-3">
        {errors.map((e) => (
          <Panel key={e.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="channel">{formatDate(e.createdAt, { dateStyle: "short", timeStyle: "medium" })} · {e.level} · {e.path}</p>
                <p className="break-words font-semibold text-signal-red">{e.message}</p>
              </div>
              {!e.resolved && <SimpleAction path={`/api/v1/admin/errors/${e.id}`} method="PATCH" label="Resolver" />}
            </div>
            {e.stack && <details className="mt-2"><summary className="channel">Stack</summary><pre className="mt-2 max-h-64 overflow-auto rounded bg-ink p-3 text-[11px] text-graphite-300">{e.stack}</pre></details>}
          </Panel>
        ))}
      </div>
    </>
  );
}
