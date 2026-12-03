import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";

export const metadata = { title: "Registros técnicos" };

export default async function AdminAudit({ searchParams }: { searchParams: Promise<{ action?: string; page?: string }> }) {
  const { action = "", page = "1" } = await searchParams;
  const p = Math.max(1, Number(page) || 1);
  const where = action ? { action: { startsWith: action } } : {};
  const [rows, total] = await Promise.all([prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (p - 1) * 100, take: 100 }), prisma.auditLog.count({ where })]);
  return (
    <>
      <PageHeader channel="Diagnóstico" title="Registros técnicos" subtitle={`${total} eventos de auditoría (accesos, cambios de cuenta, acciones de administración).`} />
      <form method="get" className="mb-4 flex gap-2">
        <select name="action" defaultValue={action} className="input max-w-xs" aria-label="Filtrar">
          <option value="">Todos</option><option value="auth.">Autenticación</option><option value="user.">Cuentas</option><option value="admin.">Administración</option>
        </select>
        <button className="btn-secondary">Filtrar</button>
      </form>
      <Panel pad={false} className="overflow-x-auto">
        <table className="table-rs min-w-[760px]">
          <thead><tr><th>Fecha</th><th>Acción</th><th>Actor</th><th>Objetivo</th><th>IP</th><th>Detalle</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="num whitespace-nowrap text-xs">{formatDate(r.createdAt, { dateStyle: "short", timeStyle: "medium" })}</td>
                <td className="num text-xs text-lime">{r.action}</td>
                <td className="num text-xs text-graphite-300">{r.actorId?.slice(0, 10) ?? "—"}</td>
                <td className="max-w-[200px] truncate text-xs text-graphite-300">{r.target ?? "—"}</td>
                <td className="num text-xs text-graphite-300">{r.ip ?? "—"}</td>
                <td className="max-w-[260px] truncate text-xs text-graphite-400">{r.meta ? JSON.stringify(r.meta) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <div className="mt-4 flex gap-2">
        {p > 1 && <a className="btn-ghost btn-sm" href={`?action=${action}&page=${p - 1}`}>← Anterior</a>}
        {p * 100 < total && <a className="btn-ghost btn-sm" href={`?action=${action}&page=${p + 1}`}>Siguiente →</a>}
      </div>
    </>
  );
}
