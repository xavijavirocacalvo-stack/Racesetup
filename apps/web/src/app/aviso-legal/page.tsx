import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Aviso legal", alternates: { canonical: "/aviso-legal/" } };
const L = SITE.legal;

export default function LegalNotice() {
  return (
    <LegalPage title="Aviso legal" updated="3 de diciembre de 2026">
      <h2>1. Datos identificativos</h2>
      <p>En cumplimiento de la Ley 34/2002, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de que el titular de este sitio web y de la aplicación RACESETUP es <strong>{L.owner}</strong>, con NIF {L.taxId}, domicilio en {L.address} y email de contacto {L.email}. {L.registry}.</p>
      <h2>2. Objeto</h2>
      <p>Este sitio informa sobre RACESETUP, una aplicación para registrar y analizar datos técnicos de motocicletas utilizadas en circuito. Actualmente el servicio no incluye ninguna contratación de pago.</p>
      <h2>3. Propiedad intelectual e industrial</h2>
      <p>El nombre RACESETUP, el logotipo, el diseño, los textos y el código son titularidad de {L.owner} o se usan con licencia. Queda prohibida su reproducción sin autorización. Las marcas de terceros citadas pertenecen a sus respectivos titulares.</p>
      <h2>4. Responsabilidad</h2>
      <p>RACESETUP es una herramienta de registro y análisis de datos introducidos por el usuario. No constituye asesoramiento técnico ni mecánico. La conducción en circuito es una actividad de riesgo: cualquier modificación de la motocicleta debe ser realizada o validada por un profesional cualificado. El titular no se responsabiliza de decisiones tomadas a partir de la información registrada.</p>
      <h2>5. Enlaces</h2>
      <p>Los enlaces a sitios de terceros se ofrecen a título informativo; el titular no se hace responsable de sus contenidos.</p>
      <h2>6. Legislación aplicable</h2>
      <p>Este aviso se rige por la legislación española. Para cualquier controversia serán competentes los juzgados y tribunales que correspondan conforme a la normativa de consumidores y usuarios.</p>
    </LegalPage>
  );
}
