import { NextResponse } from "next/server";
import { validateAttempt, encodeAttempt } from "@/lib/token.ts";
import { freeSummary } from "@/lib/scoring.ts";

export async function POST(req: Request) {
  const at = validateAttempt(await req.json().catch(() => null));
  if (!at) return NextResponse.json({ error: "Datos no válidos" }, { status: 400 });
  return NextResponse.json({ token: encodeAttempt(at), free: freeSummary(at) });
}
