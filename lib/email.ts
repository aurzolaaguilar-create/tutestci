import { Resend } from "resend";
import type { Report } from "./scoring.ts";
import { BASE_URL, SITE_NAME } from "./config.ts";

export async function sendReportEmail(to: string, r: Report, sessionId: string) {
  const link = `${BASE_URL}/informe?session_id=${encodeURIComponent(sessionId)}`;
  const html = `
  <div style="font-family:system-ui,Arial,sans-serif;max-width:560px;margin:auto;color:#1d2433">
    <h2>Tu informe de ${SITE_NAME}</h2>
    <p>Gracias por tu compra. Este es el resumen de tus resultados:</p>
    <p style="font-size:40px;font-weight:900;margin:8px 0">CI estimado: ${r.iq}</p>
    <p>Intervalo de confianza 90 %: <b>${r.ci90[0]}–${r.ci90[1]}</b> · 95 %: <b>${r.ci95[0]}–${r.ci95[1]}</b></p>
    <p>Percentil aproximado: <b>${r.percentile.toFixed(0)}</b> · Clasificación: <b>${r.classification}</b></p>
    <ul>${r.domains.map((d) => `<li>${d.label}: <b>${d.index}</b> (IC 90 %: ${d.ci90[0]}–${d.ci90[1]})</li>`).join("")}</ul>
    <p><a href="${link}" style="background:#7c5cff;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700">Ver el informe completo</a></p>
    <p style="color:#5b6478;font-size:13px">Guarda este email: el enlace te permite volver a abrir tu informe. Es una estimación orientativa con margen de error, no un diagnóstico clínico.</p>
  </div>`;
  if (!process.env.RESEND_API_KEY) { console.log(`[email simulado] a ${to}: CI ${r.iq} · ${link}`); return; }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || `${SITE_NAME} <informes@tudominio.com>`,
    to, subject: `Tu informe de ${SITE_NAME}`, html,
  }, { idempotencyKey: `report-${sessionId}` });
  if (error) throw new Error(error.message);
}
