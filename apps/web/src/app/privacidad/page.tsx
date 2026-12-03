import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Política de privacidad", alternates: { canonical: "/privacidad/" } };
const L = SITE.legal;

export default function Privacy() {
  return (
    <LegalPage title="Política de privacidad" updated="3 de diciembre de 2026">
      <h2>1. Responsable del tratamiento</h2>
      <p><strong>Titular:</strong> {L.owner}. <strong>NIF:</strong> {L.taxId}. <strong>Domicilio:</strong> {L.address}. <strong>Contacto:</strong> {L.email}.</p>
      <h2>2. Qué datos tratamos</h2>
      <ul>
        <li><strong>Datos de cuenta:</strong> nombre, email, contraseña (almacenada únicamente como hash irreversible), preferencias e idioma.</li>
        <li><strong>Datos técnicos que introduces:</strong> motos, componentes, setups, geometría, neumáticos, circuitos, jornadas, tandas, tiempos y observaciones.</li>
        <li><strong>Datos de seguridad:</strong> fecha de último acceso, dirección IP y navegador asociados a sesiones y a registros de auditoría (inicios de sesión, cambios de cuenta).</li>
        <li><strong>Formulario de contacto:</strong> nombre, email y contenido del mensaje.</li>
      </ul>
      <h2>3. Finalidades y base legal</h2>
      <ul>
        <li>Prestar el servicio de la aplicación (ejecución del contrato/condiciones de uso aceptadas, art. 6.1.b RGPD).</li>
        <li>Seguridad de la plataforma, prevención de abusos y registro de errores (interés legítimo, art. 6.1.f RGPD).</li>
        <li>Responder a tus consultas (consentimiento al enviar el formulario, art. 6.1.a RGPD).</li>
      </ul>
      <p>No elaboramos perfiles comerciales, no vendemos datos y no enviamos comunicaciones comerciales sin tu consentimiento expreso.</p>
      <h2>4. Asistente</h2>
      <p>El asistente de la aplicación funciona dentro de nuestra infraestructura y analiza únicamente tus propios datos. Actualmente no se envían datos a servicios externos de inteligencia artificial. Si en el futuro se integrara un proveedor externo, se informará previamente y se actualizará esta política.</p>
      <h2>5. Conservación</h2>
      <p>Los datos se conservan mientras mantengas tu cuenta. Al eliminarla, se borran de forma definitiva tus datos de cuenta y técnicos. Los registros de seguridad se conservan un máximo de [PLAZO, p. ej. 12 meses]. Los mensajes de contacto, el tiempo necesario para atenderlos.</p>
      <h2>6. Destinatarios y encargados</h2>
      <p>Proveedores de infraestructura que actúan como encargados del tratamiento: alojamiento de la aplicación [{L.hosting}], base de datos [PROVEEDOR DE BASE DE DATOS] y, en su caso, envío de emails transaccionales [PROVEEDOR DE EMAIL]. Si alguno está fuera del Espacio Económico Europeo, la transferencia se ampara en las garantías adecuadas (cláusulas contractuales tipo o decisión de adecuación).</p>
      <h2>7. Tus derechos</h2>
      <p>Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a {L.email}. Desde la propia aplicación puedes exportar todos tus datos (JSON/CSV) y eliminar tu cuenta. También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).</p>
      <h2>8. Seguridad</h2>
      <p>Aplicamos medidas técnicas y organizativas: cifrado en tránsito (HTTPS), contraseñas con hash scrypt, sesiones con cookies seguras, separación estricta de datos por usuario, limitación de intentos de acceso y registro de auditoría.</p>
      <h2>9. Cookies</h2>
      <p>La aplicación utiliza una única cookie técnica imprescindible (<code>rs_session</code>) para mantener tu sesión iniciada. Esta web comercial no utiliza cookies de analítica ni de publicidad.</p>
    </LegalPage>
  );
}
