import { PRICE_LABEL, SITE_NAME } from "@/lib/config.ts";
export const metadata = { title: "Términos" };
export default function T() {
  return (
    <div className="card">
      <h1>Términos y condiciones</h1>
      <p className="warn small">PLANTILLA: revísala con un asesor legal y completa los datos [entre corchetes] antes de publicar.</p>
      <p><b>Titular:</b> [Nombre o razón social], [NIF], [dirección], [email].</p>
      <p><b>Servicio:</b> {SITE_NAME} ofrece un test de razonamiento gratuito y, de forma opcional, un informe detallado por {PRICE_LABEL} (IVA incluido), pago único sin suscripción.</p>
      <p><b>Naturaleza del resultado:</b> el resultado es una estimación orientativa con margen de error, con fines de entretenimiento y autoconocimiento. No es un diagnóstico psicológico ni clínico y no debe usarse para decisiones educativas, laborales, médicas o legales.</p>
      <p><b>Derecho de desistimiento:</b> el informe es contenido digital que se entrega inmediatamente tras el pago. Antes de pagar, solicitas expresamente la entrega inmediata y reconoces que pierdes el derecho de desistimiento (art. 103.m del Real Decreto Legislativo 1/2007). Si el informe no se entrega por un fallo técnico, te devolveremos el importe.</p>
      <p><b>Edad:</b> para comprar debes ser mayor de 18 años o contar con autorización de tu tutor legal.</p>
      <p><b>Contacto y reclamaciones:</b> [email]. Plataforma europea de resolución de litigios en línea: ec.europa.eu/consumers/odr.</p>
    </div>
  );
}
