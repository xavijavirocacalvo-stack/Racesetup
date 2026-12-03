import Link from "next/link";
import { Logo } from "@racesetup/brand";
import { requireAdminPage } from "@/lib/auth/session";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Administración", template: "%s · Admin RACESETUP" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdminPage();
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-graphite-700 bg-ink-900/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" aria-label="Administración"><Logo size={22} /></Link>
            <span className="chip-red">Admin</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-graphite-300">
            <span className="hidden sm:inline">{user.email}</span>
            <Link href="/app" className="btn-ghost btn-sm">Volver a la app</Link>
          </div>
        </div>
        <AdminNav />
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
