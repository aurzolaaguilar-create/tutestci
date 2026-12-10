// Puntuación con Teoría de Respuesta al Ítem (modelo 3PL con azar fijo = 1/nº opciones)
// y estimación EAP (esperanza a posteriori) con prior N(0,1).
// La puntuación de CI se expresa en la métrica habitual: media 100, DT 15.
import { BANK, DOMAIN_LABELS, type Domain, type Item, nOptions } from "./items.ts";

const GRID: number[] = Array.from({ length: 161 }, (_, i) => -4 + i * 0.05);
const phi = (x: number) => Math.exp(-0.5 * x * x);

export function pCorrect(it: Item, theta: number) {
  const c = 1 / nOptions(it);
  return c + (1 - c) / (1 + Math.exp(-it.a * (theta - it.b)));
}

export function eap(items: Item[], resp: boolean[]) {
  let s0 = 0, s1 = 0, s2 = 0;
  for (const t of GRID) {
    let L = phi(t);
    items.forEach((it, i) => { const p = pCorrect(it, t); L *= resp[i] ? p : 1 - p; });
    s0 += L; s1 += L * t; s2 += L * t * t;
  }
  const theta = s1 / s0;
  const se = Math.sqrt(Math.max(s2 / s0 - theta * theta, 1e-6));
  return { theta, se };
}

// Índice de ajuste de persona lz (Drasgow et al., 1985): valores < -1.645
// indican un patrón de respuestas improbable (azar, distracción, ayuda externa).
export function lz(items: Item[], resp: boolean[], theta: number) {
  let l0 = 0, e = 0, v = 0;
  items.forEach((it, i) => {
    const p = Math.min(Math.max(pCorrect(it, theta), 1e-6), 1 - 1e-6);
    l0 += resp[i] ? Math.log(p) : Math.log(1 - p);
    e += p * Math.log(p) + (1 - p) * Math.log(1 - p);
    v += p * (1 - p) * Math.log(p / (1 - p)) ** 2;
  });
  return (l0 - e) / Math.sqrt(v);
}

// Función de distribución normal estándar (aprox. Abramowitz-Stegun 7.1.26).
export function normCdf(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

export const toIQ = (theta: number) => 100 + 15 * theta;

export function classify(iq: number) {
  if (iq >= 130) return "Muy superior";
  if (iq >= 120) return "Superior";
  if (iq >= 110) return "Medio-alto";
  if (iq >= 90) return "Medio";
  if (iq >= 80) return "Medio-bajo";
  if (iq >= 70) return "Bajo";
  return "Muy bajo";
}

export type Attempt = { answers: number[]; times: number[]; age: number };

export type Report = ReturnType<typeof buildReport>;

export function buildReport(at: Attempt) {
  const resp = BANK.map((it, i) => at.answers[i] === it.correct);
  const { theta, se } = eap(BANK, resp);
  const iq = toIQ(theta);
  const seIQ = 15 * se;
  const ci = (z: number) => [Math.round(iq - z * seIQ), Math.round(iq + z * seIQ)] as [number, number];
  const percentile = normCdf(theta) * 100;
  const fit = lz(BANK, resp, theta);
  const rapid = at.times.filter((t) => t < 2).length;
  const skipped = at.answers.filter((a) => a < 0).length;
  // Fiabilidad empírica aproximada para esta persona: 1 - SE² (varianza del prior = 1).
  const reliability = 1 - se * se;

  const domains = (Object.keys(DOMAIN_LABELS) as Domain[]).map((d) => {
    const idx = BANK.map((it, i) => (it.domain === d ? i : -1)).filter((i) => i >= 0);
    const its = idx.map((i) => BANK[i]), rs = idx.map((i) => resp[i]);
    const e = eap(its, rs);
    const t = idx.map((i) => at.times[i] ?? 0);
    return {
      domain: d, label: DOMAIN_LABELS[d],
      correct: rs.filter(Boolean).length, total: idx.length,
      index: Math.round(toIQ(e.theta)),
      ci90: [Math.round(toIQ(e.theta - 1.645 * e.se)), Math.round(toIQ(e.theta + 1.645 * e.se))] as [number, number],
      percentile: normCdf(e.theta) * 100,
      medianTime: median(t),
    };
  });
  const sorted = [...domains].sort((a, b) => b.index - a.index);
  const spread = sorted[0].index - sorted[sorted.length - 1].index;

  // Ítems "inesperados": fallos en ítems fáciles para su nivel y aciertos en difíciles.
  const surprises = BANK.map((it, i) => ({ it, i, p: pCorrect(it, theta), ok: resp[i] }))
    .filter((x) => (x.ok && x.p < 0.45) || (!x.ok && x.p > 0.85));

  const warnings: string[] = [];
  if (fit < -1.645) warnings.push("Tu patrón de respuestas es poco habitual (índice de ajuste lz bajo). Puede deberse a distracciones, respuestas al azar o cansancio: la estimación es menos fiable que de costumbre.");
  if (rapid >= 4) warnings.push(`Respondiste ${rapid} preguntas en menos de 2 segundos. Las respuestas muy rápidas suelen ser al azar y reducen la precisión.`);
  if (skipped >= 4) warnings.push(`Dejaste ${skipped} preguntas sin responder; se han contado como fallos.`);
  if (at.age && (at.age < 16 || at.age > 75)) warnings.push("La referencia normativa provisional está pensada para adultos de 16 a 75 años; fuera de ese rango la interpretación es orientativa.");

  return {
    version: "v1",
    age: at.age,
    correct: resp.filter(Boolean).length,
    total: BANK.length,
    theta, se, iq: Math.round(iq), seIQ,
    ci90: ci(1.645), ci95: ci(1.96),
    percentile,
    classification: classify(iq),
    reliability,
    personFit: fit,
    rapid, skipped,
    totalTime: at.times.reduce((a, b) => a + b, 0),
    domains, strongest: sorted[0], weakest: sorted[sorted.length - 1], spread,
    surprises: surprises.map((s) => ({ n: s.i + 1, domain: s.it.domain, ok: s.ok, p: s.p })),
    items: BANK.map((it, i) => ({ n: i + 1, domain: it.domain, ok: resp[i], b: it.b, time: at.times[i] ?? 0 })),
    warnings,
  };
}

/** Resultado gratuito: solo un rango amplio y el nº de aciertos (avisado antes de empezar). */
export function freeSummary(at: Attempt) {
  const r = buildReport(at);
  const lo = Math.floor(r.ci95[0] / 10) * 10, hi = Math.ceil(r.ci95[1] / 10) * 10;
  return { correct: r.correct, total: r.total, band: [lo, hi] as [number, number], classification: r.classification };
}

function median(xs: number[]) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
