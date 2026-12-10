"use client";
import { useEffect, useRef, useState } from "react";
import { CellSvg, PolySvg } from "@/components/Figures";
import type { Cell } from "@/lib/items.ts";

type PubItem =
  | { id: string; domain: "matrices"; grid: (Cell | null)[]; options: Cell[] }
  | { id: string; domain: "series"; terms: number[]; options: number[] }
  | { id: string; domain: "rotacion"; target: [number, number][]; options: [number, number][][] };

type Free = { correct: number; total: number; band: [number, number]; classification: string };
type State = { phase: "intro" | "test" | "done"; i: number; answers: number[]; times: number[]; age: number; token?: string; free?: Free };

const KEY = "iq-attempt-v1";
const LETTERS = "ABCDEF";

export default function TestClient({ items, priceLabel }: { items: PubItem[]; priceLabel: string }) {
  const blank: State = { phase: "intro", i: 0, answers: items.map(() => -1), times: items.map(() => 0), age: 0 };
  const [s, setS] = useState<State>(blank);
  const [consent, setConsent] = useState(false);
  const [email, setEmail] = useState("");
  const [waiver, setWaiver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const started = useRef(Date.now());

  useEffect(() => { const raw = sessionStorage.getItem(KEY); if (raw) try { setS(JSON.parse(raw)); } catch {} }, []);
  useEffect(() => { sessionStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  useEffect(() => { started.current = Date.now(); }, [s.i, s.phase]);

  const item = items[s.i];

  function choose(k: number) {
    const answers = s.answers.slice(); answers[s.i] = k;
    setS({ ...s, answers });
  }
  function next(dir: 1 | -1) {
    const times = s.times.slice();
    times[s.i] += Math.round((Date.now() - started.current) / 1000);
    const ni = s.i + dir;
    if (ni >= items.length) return finish(times);
    setS({ ...s, times, i: Math.max(0, ni) });
  }
  async function finish(times: number[]) {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/score", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ answers: s.answers, times, age: s.age }) });
      if (!res.ok) throw new Error(await res.text());
      const j = await res.json();
      setS({ ...s, times, phase: "done", token: j.token, free: j.free });
    } catch (e) { setErr("No se pudo calcular el resultado. Inténtalo de nuevo."); }
    setBusy(false);
  }
  async function buy() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: s.token, email, waiver }) });
      const j = await res.json();
      if (!res.ok || !j.url) throw new Error(j.error || "error");
      window.location.href = j.url;
    } catch (e) { setErr("No se pudo iniciar el pago. Inténtalo de nuevo en unos segundos."); setBusy(false); }
  }

  if (s.phase === "intro") {
    return (
      <div className="card">
        <h1>Antes de empezar</h1>
        <ul>
          <li>{items.length} preguntas de 3 tipos. Tardarás unos 20 minutos. Sin límite de tiempo estricto, pero se registra lo que tardas.</li>
          <li>Busca un sitio tranquilo y no uses ayuda externa: si no, la estimación será menos fiable.</li>
          <li>Al terminar verás <b>gratis</b> tus aciertos y un rango aproximado. El informe completo es <b>opcional</b> y cuesta <b>{priceLabel}</b> (pago único).</li>
          <li>Es una estimación orientativa, no un diagnóstico clínico.</li>
        </ul>
        <p><label>Tu edad<br /><input type="number" min={10} max={110} value={s.age || ""} onChange={(e) => setS({ ...s, age: Number(e.target.value) })} /></label></p>
        <label className="check small">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>He leído la <a href="/privacidad" target="_blank">política de privacidad</a> y acepto que mis respuestas (anónimas) se procesen para calcular el resultado.</span>
        </label>
        <button className="btn" disabled={!consent || !(s.age >= 10)} onClick={() => setS({ ...s, phase: "test", i: 0 })}>Comenzar</button>
      </div>
    );
  }

  if (s.phase === "done" && s.free) {
    const f = s.free;
    return (
      <div className="card">
        <span className="pill">Resultado gratuito</span>
        <h1>Has acertado {f.correct} de {f.total}</h1>
        <p>Tu CI estimado está aproximadamente entre <b>{f.band[0]} y {f.band[1]}</b>.</p>
        <p className="muted small">Este rango es amplio a propósito: incluye el margen de error de la prueba (IC 95 %) redondeado.</p>
        <hr />
        <h2>Informe completo · {priceLabel}</h2>
        <ul>
          <li>Tu estimación puntual con intervalos de confianza al 90 % y al 95 %</li>
          <li>Percentil y clasificación descriptiva</li>
          <li>Índices por área: fluido, cuantitativo y visoespacial</li>
          <li>Análisis de tiempos, fiabilidad de tu sesión e ítems inesperados</li>
          <li>Te lo enviamos por email y puedes guardarlo en PDF</li>
        </ul>
        <p><label>Email para recibir el informe<br /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" /></label></p>
        <label className="check small">
          <input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
          <span>Solicito que el informe (contenido digital) se me entregue de inmediato y entiendo que, una vez entregado, pierdo el derecho de desistimiento de 14 días.</span>
        </label>
        <button className="btn" disabled={busy || !waiver || !/^\S+@\S+\.\S+$/.test(email)} onClick={buy}>Pagar {priceLabel} y ver informe</button>
        <p className="small muted">Pago seguro con Stripe. Pago único, sin suscripción.</p>
        {err && <p className="ko">{err}</p>}
        <p><button className="btn secondary" onClick={() => { sessionStorage.removeItem(KEY); setS(blank); }}>Repetir desde cero</button></p>
      </div>
    );
  }

  const sel = s.answers[s.i];
  return (
    <div className="card">
      <div className="row"><span className="muted small">Pregunta {s.i + 1} de {items.length}</span><span className="pill">{item.domain === "matrices" ? "Matrices" : item.domain === "series" ? "Series" : "Rotación"}</span></div>
      <div className="progress" style={{ margin: "8px 0 14px" }}><div style={{ width: `${(s.i / items.length) * 100}%` }} /></div>

      {item.domain === "matrices" && (
        <>
          <p>¿Qué figura completa la matriz? Busca las reglas que se cumplen en filas y columnas.</p>
          <div className="matrix">{item.grid.map((c, k) => <CellSvg key={k} cell={c} size={88} />)}</div>
          <div className="options">{item.options.map((c, k) => (
            <button key={k} className={`opt ${sel === k ? "sel" : ""}`} onClick={() => choose(k)}><CellSvg cell={c} size={80} />{LETTERS[k]}</button>
          ))}</div>
        </>
      )}
      {item.domain === "series" && (
        <>
          <p>¿Qué número continúa la serie?</p>
          <div className="series">{item.terms.join(",  ")},  ?</div>
          <div className="options">{item.options.map((n, k) => (
            <button key={k} className={`opt ${sel === k ? "sel" : ""}`} onClick={() => choose(k)}>{n}</button>
          ))}</div>
        </>
      )}
      {item.domain === "rotacion" && (
        <>
          <p>¿Cuál de las opciones es <b>la misma pieza girada</b> (sin darle la vuelta como en un espejo)?</p>
          <div style={{ display: "flex", justifyContent: "center" }}><PolySvg cells={item.target} size={150} color="#00a58f" /></div>
          <div className="options">{item.options.map((c, k) => (
            <button key={k} className={`opt ${sel === k ? "sel" : ""}`} onClick={() => choose(k)}><PolySvg cells={c} size={100} />{LETTERS[k]}</button>
          ))}</div>
        </>
      )}

      <div className="row" style={{ marginTop: 18 }}>
        <button className="btn secondary" disabled={s.i === 0 || busy} onClick={() => next(-1)}>Anterior</button>
        <button className="btn" disabled={busy} onClick={() => next(1)}>{s.i === items.length - 1 ? "Terminar" : sel < 0 ? "Saltar" : "Siguiente"}</button>
      </div>
      {err && <p className="ko">{err}</p>}
    </div>
  );
}
