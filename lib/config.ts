export const PRICE_CENTS = Number(process.env.PRICE_CENTS || 499);
export const CURRENCY = process.env.CURRENCY || "eur";
export const PRICE_LABEL = (PRICE_CENTS / 100).toLocaleString("es-ES", { style: "currency", currency: CURRENCY.toUpperCase() });
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "MenteIndex";
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
/** Modo demo: sin Stripe, permite ver el informe completo para probar (NUNCA en producción). */
export const DEMO = process.env.DEMO_MODE === "1";
