import Link from "next/link";
import { RegisterForm } from "@/components/AuthForms";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Crear cuenta" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const settings = await getSettings();
  const legal = process.env.WEB_URL ?? "";
  return (
    <>
      <p className="channel-lime mb-2">Nuevo piloto</p>
      <h1 className="page-title mb-6">Crear cuenta</h1>
      {settings.registrationOpen ? (
        <RegisterForm legalUrl={legal} />
      ) : (
        <p className="rounded border border-signal-amber/50 bg-signal-amber/10 px-4 py-3 text-sm text-signal-amber">El registro de nuevas cuentas está cerrado temporalmente.</p>
      )}
      <p className="mt-6 text-sm text-graphite-300">
        ¿Ya tienes cuenta? <Link href="/login" className="link">Inicia sesión</Link>
      </p>
    </>
  );
}
