import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { Icon, PageHeader, Panel } from "@/components/ui";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/ProfileForms";
import { InstallApp } from "@/components/InstallApp";

export const metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const sessions = await prisma.session.count({ where: { userId: user.id, expiresAt: { gt: new Date() } } });
  return (
    <>
      <PageHeader channel="Cuenta" title="Perfil" subtitle={`${user.email} · miembro desde ${formatDate(user.createdAt)}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Datos personales" channel="Perfil"><ProfileForm name={user.name} pressureUnit={user.pressureUnit} locale={user.locale} /></Panel>
        <Panel title="Seguridad" channel={`${sessions} sesión(es) activa(s)`}><PasswordForm /></Panel>
        <Panel title="Exportar mis datos" channel="Portabilidad">
          <p className="mb-4 text-sm text-graphite-300">Descarga toda tu información en formato abierto. Es tuya.</p>
          <div className="flex flex-wrap gap-2">
            <a href="/api/v1/me/export" className="btn-secondary" download><Icon name="download" className="h-4 w-4" />Todo (JSON)</a>
            <a href="/api/v1/me/export?format=csv" className="btn-secondary" download><Icon name="download" className="h-4 w-4" />Vueltas (CSV)</a>
          </div>
        </Panel>
        <Panel title="Instalar aplicación" channel="PWA"><InstallApp /></Panel>
        <Panel title="Eliminar cuenta" channel="Zona de peligro" className="border-signal-red/40 lg:col-span-2"><DeleteAccountForm /></Panel>
      </div>
    </>
  );
}
