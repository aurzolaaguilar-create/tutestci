// Banco de ítems ORIGINAL generado de forma determinista (semilla fija).
// No reproduce ningún test con copyright (Raven, WAIS, etc.): los ítems se
// construyen con reglas abstractas, como hacen los bancos abiertos
// (ICAR, MaRs-IB), y la dificultad a priori se estima a partir de la
// complejidad (nº de reglas / elementos). Estos parámetros son PROVISIONALES
// hasta recalibrar con datos reales (ver README, "Calibración").

export type Domain = "matrices" | "series" | "rotacion";

export const DOMAIN_LABELS: Record<Domain, string> = {
  matrices: "Razonamiento fluido (matrices)",
  series: "Razonamiento cuantitativo (series)",
  rotacion: "Capacidad visoespacial (rotación mental)",
};

export type Cell = { shape: number; count: number; fill: number; size: number };

export type MatrixItem = {
  id: string; domain: "matrices"; a: number; b: number;
  grid: (Cell | null)[]; options: Cell[]; correct: number;
};
export type SeriesItem = {
  id: string; domain: "series"; a: number; b: number;
  terms: number[]; options: number[]; correct: number;
};
export type RotationItem = {
  id: string; domain: "rotacion"; a: number; b: number;
  target: [number, number][]; options: [number, number][][]; correct: number;
};
export type Item = MatrixItem | SeriesItem | RotationItem;

// ---------- PRNG determinista ----------
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
const ri = (r: R, n: number) => Math.floor(r() * n);
function shuffle<T>(r: R, arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = ri(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function placeCorrect<T>(r: R, correct: T, wrong: T[]): { options: T[]; correct: number } {
  const options = shuffle(r, [correct, ...wrong]);
  return { options, correct: options.indexOf(correct) };
}

// ---------- Matrices 3x3 ----------
// Atributos: forma (6), cantidad (1-3), relleno (3), tamaño (3).
type Attr = keyof Cell;
type Rule = "const" | "rowprog" | "colprog" | "latin" | "latin2";
const ATTR_RANGE: Record<Attr, number> = { shape: 6, count: 3, fill: 3, size: 3 };

function genMatrix(r: R, id: string, varying: Attr[], hardRules: boolean): MatrixItem {
  const base: Cell = { shape: ri(r, 6), count: ri(r, 3), fill: ri(r, 3), size: ri(r, 3) };
  const rules: Partial<Record<Attr, { rule: Rule; perm: number[] }>> = {};
  let nLatin = 0;
  for (const at of varying) {
    const ordinal = at !== "shape";
    let opts: Rule[] = ordinal ? ["rowprog", "colprog", "latin"] : ["latin"];
    if (hardRules) opts = ["latin", "latin2", ...(ordinal ? ["colprog" as Rule] : [])];
    const rule = opts[ri(r, opts.length)];
    if (rule === "latin" || rule === "latin2") nLatin++;
    const pool = shuffle(r, Array.from({ length: ATTR_RANGE[at] }, (_, i) => i)).slice(0, 3);
    rules[at] = { rule, perm: ordinal && rule.endsWith("prog") ? [0, 1, 2] : pool };
  }
  const cellAt = (row: number, col: number): Cell => {
    const c: Cell = { ...base };
    for (const at of varying) {
      const { rule, perm } = rules[at]!;
      const k = rule === "rowprog" ? col : rule === "colprog" ? row
        : rule === "latin" ? (row + col) % 3 : (row - col + 3) % 3;
      c[at] = perm[k];
    }
    return c;
  };
  const grid: (Cell | null)[] = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) grid.push(row === 2 && col === 2 ? null : cellAt(row, col));
  const answer = cellAt(2, 2);
  const key = (c: Cell) => `${c.shape}${c.count}${c.fill}${c.size}`;
  const seen = new Set([key(answer)]);
  const wrong: Cell[] = [];
  // Distractores: el correcto con 1 atributo alterado (los más tentadores), luego 2.
  const allAttrs: Attr[] = ["shape", "count", "fill", "size"];
  let guard = 0;
  while (wrong.length < 5 && guard++ < 500) {
    const d = { ...answer };
    const nChange = wrong.length < 3 ? 1 : 2;
    const prefer = shuffle(r, [...varying, ...allAttrs]).slice(0, nChange);
    for (const at of prefer) d[at] = (d[at] + 1 + ri(r, ATTR_RANGE[at] - 1)) % ATTR_RANGE[at];
    if (!seen.has(key(d))) { seen.add(key(d)); wrong.push(d); }
  }
  const { options, correct } = placeCorrect(r, answer, wrong);
  // Dificultad a priori (logits): crece con nº de atributos variables y reglas de distribución.
  const b = -2.1 + 1.05 * (varying.length - 1) + 0.35 * nLatin + (hardRules ? 0.3 : 0);
  return { id, domain: "matrices", a: 1.3, b: +b.toFixed(2), grid, options, correct };
}

// ---------- Series numéricas ----------
type SeriesGen = { b: number; make: (r: R) => number[] };
const SERIES: SeriesGen[] = [
  { b: -2.2, make: (r) => { const a = 2 + ri(r, 9), d = 2 + ri(r, 7); return Array.from({ length: 7 }, (_, i) => a + d * i); } },
  { b: -1.4, make: (r) => { const a = 1 + ri(r, 4), q = 2 + ri(r, 2); return Array.from({ length: 7 }, (_, i) => a * q ** i); } },
  { b: -0.9, make: (r) => { let x = 1 + ri(r, 10); const s = 1 + ri(r, 3); const out = [x]; for (let i = 1; i < 7; i++) { x += s * i; out.push(x); } return out; } },
  { b: -0.3, make: (r) => { const p = 2 + ri(r, 4), q = 2; let x = 1 + ri(r, 5); const out = [x]; for (let i = 1; i < 7; i++) { x = i % 2 ? x + p : x * q; out.push(x); } return out; } },
  { b: 0.2, make: (r) => { const a = 1 + ri(r, 5), b = 2 + ri(r, 6); const out = [a, b]; for (let i = 2; i < 7; i++) out.push(out[i - 1] + out[i - 2]); return out; } },
  { b: 0.6, make: (r) => { const s = 30 + ri(r, 40), d1 = 3 + ri(r, 4), t = 2 + ri(r, 20), d2 = 2 + ri(r, 5); return Array.from({ length: 7 }, (_, i) => (i % 2 === 0 ? s - d1 * (i / 2) : t + d2 * ((i - 1) / 2))); } },
  { b: 0.9, make: (r) => { const c = ri(r, 6) - 2; return Array.from({ length: 7 }, (_, i) => (i + 1) ** 2 + c); } },
  { b: 1.3, make: (r) => { let x = 3 + ri(r, 4); const k = 1 + ri(r, 3); const out = [x]; for (let i = 1; i < 7; i++) { x = 2 * x - k; out.push(x); } return out; } },
  { b: 1.7, make: (r) => { let x = 2 + ri(r, 5), d = 1 + ri(r, 2); const out = [x]; for (let i = 1; i < 7; i++) { x += d; d *= 2; out.push(x); } return out; } },
  { b: 2.2, make: (r) => { let x = 1 + ri(r, 3); const out = [x]; for (let i = 1; i < 7; i++) { x = x * (i % 3 === 0 ? 1 : 2) + (i % 3 === 0 ? -3 : i); out.push(x); } return out; } },
];

function genSeries(r: R, id: string, gen: SeriesGen): SeriesItem {
  const seq = gen.make(r);
  const terms = seq.slice(0, 6), ans = seq[6];
  const d = terms[5] - terms[4];
  const cands = [terms[5] + d, ans + 1, ans - 1, ans + 2, ans - 2, ans + d, ans - d, terms[5] * 2, ans + 10]
    .filter((x) => x !== ans && Number.isFinite(x));
  const wrong = [...new Set(shuffle(r, cands))].slice(0, 4);
  const { options, correct } = placeCorrect(r, ans, wrong);
  return { id, domain: "series", a: 1.2, b: gen.b, terms, options, correct };
}

// ---------- Rotación mental (poliominós) ----------
type Pt = [number, number];
const norm = (s: Pt[]): Pt[] => {
  const mx = Math.min(...s.map((p) => p[0])), my = Math.min(...s.map((p) => p[1]));
  return s.map(([x, y]) => [x - mx, y - my] as Pt).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
};
const rot = (s: Pt[], k: number): Pt[] => { let o = s; for (let i = 0; i < k; i++) o = o.map(([x, y]) => [y, -x] as Pt); return norm(o); };
const mirror = (s: Pt[]): Pt[] => norm(s.map(([x, y]) => [-x, y] as Pt));
const sk = (s: Pt[]) => JSON.stringify(norm(s));

function genPolyomino(r: R, n: number): Pt[] {
  for (;;) {
    const cells: Pt[] = [[0, 0]];
    const has = (p: Pt) => cells.some((c) => c[0] === p[0] && c[1] === p[1]);
    while (cells.length < n) {
      const [x, y] = cells[ri(r, cells.length)];
      const dirs: Pt[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const [dx, dy] = dirs[ri(r, 4)];
      const p: Pt = [x + dx, y + dy];
      if (!has(p)) cells.push(p);
    }
    const s = norm(cells);
    // Debe ser quiral: ninguna rotación de su espejo coincide con él.
    const m = mirror(s);
    if ([0, 1, 2, 3].every((k) => sk(rot(m, k)) !== sk(s))) return s;
  }
}

function genRotation(r: R, id: string, n: number, b: number): RotationItem {
  const target = genPolyomino(r, n);
  const ks = shuffle(r, [1, 2, 3, 0]);
  const ans = rot(target, 1 + ri(r, 3));
  const m = mirror(target);
  const wrong = ks.slice(0, 3).map((k) => rot(m, k));
  const { options, correct } = placeCorrect(r, ans, wrong);
  return { id, domain: "rotacion", a: 1.1, b, target, options, correct };
}

// ---------- Ensamblado del banco ----------
function buildBank(): Item[] {
  const r = mulberry32(20261210);
  const items: Item[] = [];
  const mspec: [Attr[], boolean][] = [
    [["shape"], false], [["count"], false], [["shape", "fill"], false], [["count", "size"], false],
    [["shape", "count"], false], [["fill", "size", "shape"], false], [["shape", "count", "fill"], false],
    [["count", "fill", "size"], true], [["shape", "count", "size", "fill"], false], [["shape", "fill", "size"], true],
    [["shape", "count", "fill", "size"], true], [["count", "shape", "size", "fill"], true],
  ];
  mspec.forEach(([v, h], i) => items.push(genMatrix(r, `v1-m${String(i + 1).padStart(2, "0")}`, v, h)));
  const sIdx = [0, 1, 2, 3, 4, 5, 7, 9];
  sIdx.forEach((g, i) => items.push(genSeries(r, `v1-s${String(i + 1).padStart(2, "0")}`, SERIES[g])));
  const rspec: [number, number][] = [[4, -1.8], [5, -1.0], [5, -0.6], [6, 0.0], [6, 0.4], [7, 0.9], [8, 1.4], [9, 1.9]];
  rspec.forEach(([n, b], i) => items.push(genRotation(r, `v1-r${String(i + 1).padStart(2, "0")}`, n, b)));
  // Orden de presentación: dificultad creciente dentro de bloques alternos.
  return items;
}

export const BANK: Item[] = buildBank();
export const BANK_VERSION = "v1";

/** Versión pública del banco: sin la respuesta correcta ni parámetros. */
export function publicBank() {
  return BANK.map((it) => {
    const { correct: _c, a: _a, b: _b, ...rest } = it as Item & { correct: number };
    return rest;
  });
}

export const nOptions = (it: Item) => it.options.length;
