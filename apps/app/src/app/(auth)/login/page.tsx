import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = { title: "Iniciar sesión" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/app");
  return (
    <>
      <p className="channel-lime mb-2">Acceso</p>
      <h1 className="page-title mb-6">Iniciar sesión</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-6 text-sm text-graphite-300">
        ¿No tienes cuenta? <Link href="/registro" className="link">Regístrate gratis</Link>
      </p>
    </>
  );
}
