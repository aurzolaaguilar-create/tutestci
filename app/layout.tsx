import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_NAME } from "@/lib/config.ts";

export const metadata: Metadata = {
  title: `${SITE_NAME} · Test de razonamiento con informe detallado`,
  description: "Test online de razonamiento (matrices, series y rotación mental). Estimación de CI con intervalo de confianza. No es un diagnóstico clínico.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="top">
          <Link href="/" className="brand">🧠 {SITE_NAME}</Link>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <p>{SITE_NAME} ofrece una estimación orientativa con fines de entretenimiento y autoconocimiento. No es una evaluación clínica ni sustituye a un psicólogo colegiado.</p>
          <p><Link href="/terminos">Términos</Link> · <Link href="/privacidad">Privacidad</Link></p>
        </footer>
      </body>
    </html>
  );
}
