// Codifica un intento en un token compacto y firmado (HMAC) que cabe en los
// metadatos de Stripe (máx. 500 caracteres). Así no hace falta base de datos
// para el MVP: Stripe guarda el intento junto al pago.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { BANK } from "./items.ts";
import type { Attempt } from "./scoring.ts";

// Si no hay TOKEN_SECRET, se deriva uno de la clave secreta de Stripe (que ya es secreta).
const secret = () => {
  const s = process.env.TOKEN_SECRET
    || (process.env.STRIPE_SECRET_KEY && createHash("sha256").update("token:" + process.env.STRIPE_SECRET_KEY).digest("hex"));
  if (!s && process.env.NODE_ENV === "production") throw new Error("Falta TOKEN_SECRET");
  return s || "dev-secret-change-me";
};
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url").slice(0, 22);

export function validateAttempt(x: unknown): Attempt | null {
  const a = x as Attempt;
  if (!a || !Array.isArray(a.answers) || !Array.isArray(a.times)) return null;
  if (a.answers.length !== BANK.length || a.times.length !== BANK.length) return null;
  const answers = a.answers.map((v, i) => (Number.isInteger(v) && v >= 0 && v < BANK[i].options.length ? v : -1));
  const times = a.times.map((t) => Math.min(999, Math.max(0, Math.round(Number(t) || 0))));
  const age = Math.min(120, Math.max(0, Math.round(Number(a.age) || 0)));
  return { answers, times, age };
}

export function encodeAttempt(a: Attempt): string {
  const body = ["v1", a.answers.map((v) => (v < 0 ? "-" : String(v))).join(""), a.times.join("."), String(a.age)].join("|");
  return `${body}|${sign(body)}`;
}

export function decodeAttempt(token: string): Attempt | null {
  const parts = token.split("|");
  if (parts.length !== 5 || parts[0] !== "v1") return null;
  const body = parts.slice(0, 4).join("|");
  const sig = Buffer.from(parts[4]), exp = Buffer.from(sign(body));
  if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) return null;
  return validateAttempt({
    answers: [...parts[1]].map((c) => (c === "-" ? -1 : Number(c))),
    times: parts[2].split(".").map(Number),
    age: Number(parts[3]),
  });
}
