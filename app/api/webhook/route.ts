import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe.ts";
import { decodeAttempt } from "@/lib/token.ts";
import { buildReport } from "@/lib/scoring.ts";
import { sendReportEmail } from "@/lib/email.ts";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, sig || "", process.env.STRIPE_WEBHOOK_SECRET || "");
  } catch {
    return new NextResponse("Firma no válida", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object as Stripe.Checkout.Session;
    if (s.payment_status === "paid") {
      const at = decodeAttempt(s.metadata?.r || "");
      const to = s.customer_details?.email || s.customer_email;
      if (at && to) {
        try { await sendReportEmail(to, buildReport(at), s.id); }
        catch (e) { console.error("Error enviando email", e); return new NextResponse("Email error", { status: 500 }); } // Stripe reintentará
      }
    }
  }
  return NextResponse.json({ received: true });
}
