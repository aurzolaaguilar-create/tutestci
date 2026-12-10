import { SITE_NAME } from "@/lib/config.ts";
export const metadata = { title: "Privacidad" };
export default function P() {
  return (
    <div className="card">
      <h1>Política de privacidad</h1>
      <p className="warn small">PLANTILLA: revísala con un asesor legal y completa los datos [entre corchetes] antes de publicar.</p>
      <p><b>Responsable:</b> [Nombre o razón social], [NIF], [dirección], [email de contacto].</p>
      <p><b>Qué datos tratamos:</b> tu edad y tus respuestas al test (sin nombre) para calcular el resultado; si compras el informe, tu email y los datos de pago, que gestiona Stripe (no vemos ni guardamos tu tarjeta).</p>
      <p><b>Finalidad y base legal:</b> calcular y entregarte el resultado (ejecución del servicio que solicitas, art. 6.1.b RGPD); enviarte el informe por email (contrato); obligaciones fiscales (obligación legal). No usamos tus resultados para publicidad ni los vendemos.</p>
      <p><b>Encargados:</b> Stripe (pagos), Resend (envío de email), Vercel (alojamiento). Algunos pueden tratar datos fuera del EEE con cláusulas contractuales tipo.</p>
      <p><b>Conservación:</b> los datos del pedido se conservan el tiempo exigido por la normativa fiscal. Las respuestas del test viajan cifradas con el pedido y no se usan para otro fin.</p>
      <p><b>Cookies y píxeles:</b> {SITE_NAME} solo usa cookies técnicas. Si en el futuro activamos píxeles publicitarios (Meta, TikTok), te pediremos consentimiento antes.</p>
      <p><b>Tus derechos:</b> acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a [email]. Puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
    </div>
  );
}
