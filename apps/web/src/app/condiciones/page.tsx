import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Condiciones de uso", alternates: { canonical: "/condiciones/" } };

export default function Terms() {
  return (
    <LegalPage title="Condiciones de uso" updated="3 de diciembre de 2026">
      <h2>1. Aceptación</h2>
      <p>Al crear una cuenta en RACESETUP aceptas estas condiciones y la política de privacidad. Debes ser mayor de edad o contar con autorización de tu representante legal.</p>
      <h2>2. Servicio</h2>
      <p>RACESETUP permite registrar motos, setups, geometría, neumáticos, jornadas y tiempos; compararlos; generar informes y obtener resúmenes automáticos. El acceso es actualmente gratuito. El titular puede modificar, ampliar o interrumpir funcionalidades, informando con antelación razonable de los cambios relevantes.</p>
      <h2>3. Cuenta y seguridad</h2>
      <p>Eres responsable de la confidencialidad de tu contraseña y de la actividad de tu cuenta. Avísanos en {SITE.legal.email} si detectas un uso no autorizado.</p>
      <h2>4. Uso aceptable</h2>
      <ul>
        <li>No intentes acceder a datos de otros usuarios ni vulnerar la seguridad de la plataforma.</li>
        <li>No utilices sistemas automatizados que sobrecarguen el servicio.</li>
        <li>No introduzcas contenido ilícito ni datos personales de terceros sin su consentimiento.</li>
      </ul>
      <h2>5. Información técnica y seguridad</h2>
      <p><strong>RACESETUP no recomienda ajustes mecánicos.</strong> Las explicaciones de parámetros son genéricas y los análisis se basan en los datos que tú introduces. Cualquier decisión sobre la puesta a punto debe tomarse con un técnico cualificado y siguiendo las indicaciones del fabricante.</p>
      <h2>6. Tus datos</h2>
      <p>Los datos que introduces son tuyos. Puedes exportarlos y eliminarlos en cualquier momento desde tu perfil. Recomendamos realizar exportaciones periódicas.</p>
      <h2>7. Suspensión</h2>
      <p>El titular puede suspender cuentas que incumplan estas condiciones, previa comunicación salvo en casos graves de seguridad.</p>
      <h2>8. Responsabilidad</h2>
      <p>El servicio se presta «tal cual». En la medida permitida por la ley, el titular no responde de daños derivados del uso de la información registrada, de interrupciones del servicio o de pérdidas de datos no imputables a su negligencia.</p>
      <h2>9. Cambios</h2>
      <p>Las modificaciones de estas condiciones se comunicarán en la aplicación. Si no estás de acuerdo, puedes dejar de usar el servicio y eliminar tu cuenta.</p>
    </LegalPage>
  );
}
