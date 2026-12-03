import { prisma } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { UserActions } from "@/components/admin/AdminActions";

export const metadata = { title: "Usuarios" };

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const me = await requireAdminPage();
  const { q = "", page = "1" } = await searchParams;
  const p = Math.max(1, Number(page) || 1);
  const where = q ? { OR: [{ email: { contains: q, mode: "insensitive" as const } }, { name: { contains: q, mode: "insensitive" as const } }] } : {};
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (p - 1) * 50,
      take: 50,
      // Solo metadatos y recuentos: el panel NO muestra datos técnicos privados de los usuarios.
      select: { id: true, email: true, name: true, role: true, status: true, createdAt: true, lastLoginAt: true, _count: { select: { motorcycles: true, trackdays: true, laps: true } } },
    }),
    prisma.user.count({ where }),
  ]);
  return (
    <>
      <PageHeader channel="Gestión" title="Usuarios" subtitle={`${total} cuentas`} />
      <form className="mb-4 flex gap-2" method="get">
        <input name="q" defaultValue={q} placeholder="Buscar por email o nombre" className="input max-w-sm" aria-label="Buscar usuarios" />
        <button className="btn-secondary">Buscar</button>
      </form>
      <Panel pad={false} className="overflow-x-auto">
        <table className="table-rs min-w-[900px]">
          <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Alta</th><th>Último acceso</th><th>Motos/Jornadas/Vueltas</th><th className="text-right">Acciones</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><p className="font-semibold">{u.name}</p><p className="text-xs text-graphite-300">{u.email}</p></td>
                <td><span className={u.role === "ADMIN" ? "chip-red" : "chip"}>{u.role}</span></td>
                <td><span className={u.status === "ACTIVE" ? "chip-lime" : "chip-amber"}>{u.status === "ACTIVE" ? "Activo" : "Suspendido"}</span></td>
                <td className="whitespace-nowrap text-graphite-300">{formatDate(u.createdAt)}</td>
                <td className="whitespace-nowrap text-graphite-300">{u.lastLoginAt ? formatDate(u.lastLoginAt, { dateStyle: "short", timeStyle: "short" }) : "—"}</td>
                <td className="num">{u._count.motorcycles} / {u._count.trackdays} / {u._count.laps}</td>
                <td><UserActions id={u.id} role={u.role} status={u.status} self={u.id === me.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      {total > 50 && (
        <div className="mt-4 flex gap-2">
          {p > 1 && <a className="btn-ghost btn-sm" href={`?q=${encodeURIComponent(q)}&page=${p - 1}`}>← Anterior</a>}
          {p * 50 < total && <a className="btn-ghost btn-sm" href={`?q=${encodeURIComponent(q)}&page=${p + 1}`}>Siguiente →</a>}
        </div>
      )}
    </>
  );
}
