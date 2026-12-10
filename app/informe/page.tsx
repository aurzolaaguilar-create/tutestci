import Link from "next/link";
import { stripe } from "@/lib/stripe.ts";
import { decodeAttempt } from "@/lib/token.ts";
import { buildReport, type Report } from "@/lib/scoring.ts";
import { DEMO } from "@/lib/config.ts";
import PrintButton from "./PrintButton";

export const metadata = { title: "Tu informe", robots: { index: false } };
export const dynamic = "force-dynamic";

async function loadReport(sp: { session_id?: string; demo?: string }): Promise<{ r?: Report; msg?: string }> {
  if (sp.demo && DEMO) {
    const at = decodeAttempt(sp.demo);
    return at ? { r: buildReport(at) } : { msg: "Resultado no válido." };
  }
  if (!sp.session_id) return { msg: "Falta el identificador del pago." };
  try {
    const s = await stripe().checkout.sessions.retrieve(sp.session_id);
    if (s.payment_status !== "paid") return { msg: "El pago aún no se ha completado. Si acabas de pagar, recarga en unos segundos." };
    const at = decodeAttempt(s.metadata?.r || "");
    return at ? { r: buildReport(at) } : { msg: "No encontramos tu resultado." };
  } catch {
    return { msg: "No encontramos este pago." };
  }
}

const pct = (iq: number) => Math.min(100, Math.max(0, ((iq - 55) / 90) * 100));

function Scale({ iq, ci }: { iq: number; ci: [number, number] }) {
  return (
    <div>
      <div className="bar">
        <div className="ci" style={{ left: `${pct(ci[0])}%`, width: `${pct(ci[1]) - pct(ci[0])}%` }} />
        <div className="pt" style={{ left: `calc(${pct(iq)}% - 2px)` }} />
      </div>
      <div className="row small muted"><span>55</span><span>70</span><span>85</span><span>100</span><span>115</span><span>130</span><span>145</span></div>
    </div>
  );
}

const fmtTime = (s: number) => `${Math.floor(s / 60)} min ${s % 60} s`;

export default async function Informe({ searchParams }: { searchParams: Promise<{ session_id?: string; demo?: string }> }) {
  const { r, msg } = await loadReport(await searchParams);
  if (!r) return <div className="card"><h1>Informe</h1><p>{msg}</p><Link href="/">Volver al inicio</Link></div>;

  return (
    <>
      <div className="card">
        <div className="row"><span className="pill">Informe completo</span><PrintButton /></div>
        <h1>Tu estimación de CI</h1>
        <div className="big">{r.iq}</div>
        <p>
          Con un 90 % de confianza tu CI está entre <b>{r.ci90[0]} y {r.ci90[1]}</b>; con un 95 %, entre <b>{r.ci95[0]} y {r.ci95[1]}</b>.
          Clasificación descriptiva: <b>{r.classification}</b>. Percentil aproximado: <b>{r.percentile.toFixed(0)}</b>
          {" "}(puntuarías por encima de ~{r.percentile.toFixed(0)} de cada 100 personas de la población de referencia).
        </p>
        <Scale iq={r.iq} ci={r.ci90} />
        <p className="small muted">Barra: la franja es el intervalo de confianza al 90 %; la marca, tu estimación puntual. Escala CI: media 100, desviación típica 15.</p>
        {r.warnings.map((w, i) => <div key={i} className="warn small">⚠️ {w}</div>)}
      </div>

      <div className="card">
        <h2>Índices por área</h2>
        {r.domains.map((d) => (
          <div key={d.domain} style={{ marginBottom: 14 }}>
            <div className="row"><b>{d.label}</b><span><b>{d.index}</b> <span className="muted small">(IC 90 %: {d.ci90[0]}–{d.ci90[1]} · {d.correct}/{d.total} aciertos)</span></span></div>
            <Scale iq={d.index} ci={d.ci90} />
          </div>
        ))}
        <p className="small muted">Cada área tiene menos preguntas que el test completo, así que su estimación es menos precisa y la estadística bayesiana la acerca más a la media (100). Por eso los índices por área pueden quedar todos por encima o por debajo de tu CI global: lo importante es la comparación entre áreas.</p>
        <p>
          Tu área más fuerte es <b>{r.strongest.label.toLowerCase()}</b> y la menos fuerte, <b>{r.weakest.label.toLowerCase()}</b>.{" "}
          {r.spread >= 20
            ? "La diferencia entre áreas es notable: tu perfil es desigual, y la cifra global resume capacidades bastante distintas."
            : "La diferencia entre áreas es moderada; como cada área tiene pocas preguntas, diferencias pequeñas pueden deberse al azar (fíjate en si los intervalos se solapan)."}
        </p>
      </div>

      <div className="card">
        <h2>Qué mide cada área</h2>
        <ul>
          <li><b>Razonamiento fluido (Gf):</b> descubrir reglas y relaciones en material nuevo, sin depender de conocimientos previos. Es el núcleo de la mayoría de modelos de inteligencia (modelo CHC).</li>
          <li><b>Razonamiento cuantitativo (Gq/RQ):</b> inducir patrones numéricos. Combina razonamiento fluido y soltura con operaciones básicas.</li>
          <li><b>Visoespacial (Gv):</b> manipular mentalmente formas, aquí mediante rotación mental de piezas.</li>
        </ul>
        <p className="small muted">El test no mide conocimientos verbales, memoria de trabajo ni velocidad de procesamiento, que también forman parte de un CI completo en pruebas clínicas (p. ej. escalas Wechsler).</p>
      </div>

      <div className="card">
        <h2>Fiabilidad de tu sesión</h2>
        <table><tbody>
          <tr><td>Aciertos</td><td>{r.correct} de {r.total}</td></tr>
          <tr><td>Error típico de medida</td><td>± {r.seIQ.toFixed(1)} puntos de CI</td></tr>
          <tr><td>Fiabilidad estimada para tu nivel</td><td>{r.reliability.toFixed(2)} (0 a 1)</td></tr>
          <tr><td>Ajuste del patrón de respuestas (lz)</td><td>{r.personFit.toFixed(2)} {r.personFit < -1.645 ? "· atípico" : "· normal"}</td></tr>
          <tr><td>Tiempo total</td><td>{fmtTime(r.totalTime)}</td></tr>
          <tr><td>Respuestas muy rápidas (&lt; 2 s)</td><td>{r.rapid}</td></tr>
          <tr><td>Sin responder</td><td>{r.skipped}</td></tr>
        </tbody></table>
        <p className="small muted">La puntuación se calcula con Teoría de Respuesta al Ítem (modelo logístico con parámetro de azar) y estimación bayesiana EAP. Por eso dos personas con el mismo número de aciertos pueden obtener puntuaciones algo distintas: pesa más acertar preguntas difíciles.</p>
      </div>

      <div className="card">
        <h2>Pregunta a pregunta</h2>
        <table>
          <thead><tr><th>#</th><th>Área</th><th>Dificultad</th><th>Resultado</th><th>Tiempo</th></tr></thead>
          <tbody>{r.items.map((it) => (
            <tr key={it.n}>
              <td>{it.n}</td><td>{{ matrices: "Matrices", series: "Series", rotacion: "Rotación" }[it.domain]}</td>
              <td>{it.b < -1 ? "Fácil" : it.b < 0.5 ? "Media" : it.b < 1.5 ? "Difícil" : "Muy difícil"}</td>
              <td className={it.ok ? "ok" : "ko"}>{it.ok ? "Acierto" : "Fallo"}</td><td>{it.time} s</td>
            </tr>
          ))}</tbody>
        </table>
        {r.surprises.length > 0 && (
          <p className="small">Respuestas inesperadas para tu nivel: {r.surprises.map((s) => `#${s.n} (${s.ok ? "acierto difícil" : "fallo fácil"})`).join(", ")}. Los fallos inesperados suelen deberse a despistes; revisarlos con calma suele subir la puntuación en un re-test.</p>
        )}
      </div>

      <div className="card small muted">
        <h2>Cómo interpretar este informe</h2>
        <p>Esta es una <b>estimación orientativa</b>, no un diagnóstico. Toda medida psicológica tiene error: por eso te damos intervalos y no solo una cifra. Tu resultado puede variar por cansancio, distracciones, experiencia previa con este tipo de puzles o el dispositivo usado.</p>
        <p>Los baremos (la población de referencia) son <b>provisionales</b>: la escala se ha fijado a partir de la dificultad teórica de cada pregunta y se recalibrará con datos reales de personas que hagan el test. No hay todavía normas específicas por edad; tu edad ({r.age} años) se usa solo para avisos de interpretación.</p>
        <p>Si necesitas una evaluación con validez clínica, educativa o legal (por ejemplo, altas capacidades o dificultades de aprendizaje), acude a un psicólogo colegiado.</p>
      </div>
    </>
  );
}
