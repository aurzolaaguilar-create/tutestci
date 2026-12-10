import Link from "next/link";
import { PRICE_LABEL } from "@/lib/config.ts";
import { BANK } from "@/lib/items.ts";

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="pill">Test gratuito · {BANK.length} preguntas · ~20 min</span>
        <h1>¿Cómo razonas frente a problemas nuevos?</h1>
        <p className="lead">
          Un test de razonamiento con matrices, series numéricas y rotación mental, puntuado con
          Teoría de Respuesta al Ítem. Al terminar recibes gratis tu rango aproximado.
        </p>
        <Link className="btn" href="/test">Empezar el test gratis</Link>
        <p className="small muted" style={{ marginTop: 12 }}>
          Sin registro. El informe completo es opcional y cuesta <b>{PRICE_LABEL}</b> (pago único, sin suscripción).
        </p>
      </section>

      <section className="grid3">
        <div className="card">
          <h3>🧩 3 áreas</h3>
          <p className="muted">Razonamiento fluido (matrices), cuantitativo (series) y visoespacial (rotación mental).</p>
        </div>
        <div className="card">
          <h3>📏 Con margen de error</h3>
          <p className="muted">Ningún test es perfecto. Te damos la estimación con su intervalo de confianza al 90 % y al 95 %, como en psicometría profesional.</p>
        </div>
        <div className="card">
          <h3>🔒 Privado</h3>
          <p className="muted">No pedimos tu nombre. Solo tu edad (para la interpretación) y, si compras el informe, un email para enviártelo.</p>
        </div>
      </section>

      <section className="card">
        <h2>Qué es gratis y qué es de pago</h2>
        <div className="grid3">
          <div>
            <h3>Gratis</h3>
            <ul>
              <li>El test completo</li>
              <li>Número de aciertos</li>
              <li>Rango aproximado de CI (ej. 100–120)</li>
            </ul>
          </div>
          <div>
            <h3>Informe completo · {PRICE_LABEL}</h3>
            <ul>
              <li>Estimación de CI con intervalos de confianza 90 % y 95 %</li>
              <li>Percentil en la población de referencia</li>
              <li>Índice por área, puntos fuertes y débiles</li>
              <li>Análisis de tiempos, ítems inesperados y fiabilidad de tu sesión</li>
              <li>Informe por email y versión imprimible / PDF</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="card small muted">
        <h3>Transparencia</h3>
        <p>
          Este test es una herramienta orientativa, no un diagnóstico clínico. Una evaluación de inteligencia
          válida para fines clínicos, educativos o legales debe hacerla un psicólogo colegiado con pruebas estandarizadas
          aplicadas en persona. Nuestros baremos son provisionales y se recalibrarán con datos reales a medida que más personas completen el test.
        </p>
      </section>
    </>
  );
}
