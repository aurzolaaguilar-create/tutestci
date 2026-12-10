import { NextResponse } from "next/server";
import { decodeAttempt } from "@/lib/token.ts";
import { stripe } from "@/lib/stripe.ts";
import { BASE_URL, CURRENCY, DEMO, PRICE_CENTS, SITE_NAME } from "@/lib/config.ts";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = String(body.token || "");
  const email = String(body.email || "").trim();
  if (!decodeAttempt(token)) return NextResponse.json({ error: "Resultado no válido" }, { status: 400 });
  if (!body.waiver) return NextResponse.json({ error: "Falta el consentimiento de entrega inmediata" }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Email no válido" }, { status: 400 });

  if (DEMO && !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ url: `/informe?demo=${encodeURIComponent(token)}` });
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: CURRENCY,
        unit_amount: PRICE_CENTS,
        product_data: { name: `${SITE_NAME} · Informe completo de razonamiento`, description: "Estimación de CI con intervalos de confianza, percentil e índices por área. Contenido digital de entrega inmediata." },
      },
    }],
    metadata: { r: token, waiver: "1" },
    ...(process.env.STRIPE_AUTOMATIC_TAX === "1" ? { automatic_tax: { enabled: true } } : {}),
    success_url: `${BASE_URL}/informe?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${BASE_URL}/test`,
  });
  return NextResponse.json({ url: session.url });
}
