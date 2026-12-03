import Link from "next/link";
import { ForgotForm } from "@/components/AuthForms";

export const metadata = { title: "Recuperar contraseña" };

export default function ForgotPage() {
  return (
    <>
      <p className="channel-lime mb-2">Acceso</p>
      <h1 className="page-title mb-3">Recuperar contraseña</h1>
      <p className="mb-6 text-sm text-graphite-300">Te enviaremos un enlace válido durante 1 hora para crear una nueva contraseña.</p>
      <ForgotForm />
      <p className="mt-6 text-sm"><Link href="/login" className="link">Volver a iniciar sesión</Link></p>
    </>
  );
}
