import { requireUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { AppNav } from "@/components/AppNav";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const settings = await getSettings();
  return (
    <div className="min-h-dvh">
      <AppNav name={user.name} isAdmin={user.role === "ADMIN"} />
      <div className="lg:pl-60">
        {settings.maintenanceMode && (
          <div className="bg-signal-amber px-4 py-2 text-center text-sm font-semibold text-ink">Modo mantenimiento activo: solo administradores pueden iniciar sesión.</div>
        )}
        {settings.announcement && <div className="border-b border-lime/30 bg-lime/10 px-4 py-2 text-center text-sm text-lime">{settings.announcement}</div>}
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-8">{children}</main>
      </div>
    </div>
  );
}
