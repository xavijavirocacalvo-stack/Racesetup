import { Suspense } from "react";
import { ResetForm } from "@/components/AuthForms";

export const metadata = { title: "Nueva contraseña" };

export default function ResetPage() {
  return (
    <>
      <p className="channel-lime mb-2">Acceso</p>
      <h1 className="page-title mb-6">Nueva contraseña</h1>
      <Suspense>
        <ResetForm />
      </Suspense>
    </>
  );
}
