"use client";
export default function PrintButton() {
  return <button className="btn secondary noprint" onClick={() => window.print()}>Guardar PDF / Imprimir</button>;
}
