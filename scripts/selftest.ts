import { BANK } from "../lib/items.ts";
import { buildReport, freeSummary } from "../lib/scoring.ts";
import { encodeAttempt, decodeAttempt } from "../lib/token.ts";

console.log("Ítems:", BANK.length, BANK.map((i) => `${i.id}(b=${i.b})`).join(" "));
// Comprobaciones de integridad del banco
for (const it of BANK) {
  const keys = it.options.map((o) => JSON.stringify(o));
  if (new Set(keys).size !== keys.length) throw new Error(`Opciones duplicadas en ${it.id}`);
  if (it.correct < 0) throw new Error(`Sin respuesta correcta ${it.id}`);
}
// Simulación: personas con theta conocido -> ¿recupera el modelo su nivel?
import { pCorrect } from "../lib/scoring.ts";
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let err = 0, cover = 0; const N = 400;
for (let k = 0; k < N; k++) {
  const true_t = (k / N) * 5 - 2.5;
  const answers = BANK.map((it) => (rnd() < pCorrect(it, true_t) ? it.correct : (it.correct + 1) % it.options.length));
  const r = buildReport({ answers, times: BANK.map(() => 20), age: 30 });
  const trueIQ = 100 + 15 * true_t;
  err += (r.iq - trueIQ) ** 2;
  if (trueIQ >= r.ci95[0] && trueIQ <= r.ci95[1]) cover++;
}
console.log("RMSE simulado (puntos CI):", Math.sqrt(err / N).toFixed(1), "| cobertura IC95:", ((cover / N) * 100).toFixed(0) + "%");
const all = { answers: BANK.map((i) => i.correct), times: BANK.map(() => 15), age: 30 };
const half = { answers: BANK.map((i, k) => (k % 2 ? i.correct : -1)), times: BANK.map(() => 15), age: 30 };
console.log("Todo correcto:", buildReport(all).iq, buildReport(all).ci95, "| Mitad:", buildReport(half).iq, buildReport(half).ci95);
console.log("Gratis:", freeSummary(half));
const tok = encodeAttempt(half);
console.log("Token", tok.length, "chars; decode ok:", JSON.stringify(decodeAttempt(tok)) === JSON.stringify(half));
console.log("Token manipulado rechazado:", decodeAttempt(tok.replace("|1", "|2")) === null);
