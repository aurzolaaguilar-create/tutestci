# MenteIndex · Test de razonamiento freemium

MVP de un test de CI online: el test es gratis, el resultado aproximado es gratis y el **informe completo** se paga (pago único con Stripe). El dinero llega a tu cuenta de Stripe y de ahí a tu banco; el informe se envía por email automáticamente.

## 1. Base psicométrica (resumen honesto)

- **Qué mide:** 28 ítems originales en 3 áreas del modelo CHC: razonamiento fluido (matrices 3×3), cuantitativo (series) y visoespacial (rotación mental). Los ítems se generan por reglas, como los bancos abiertos ICAR y MaRs-IB. **No copia** Raven, WAIS ni otros tests con copyright.
- **Cómo puntúa:** Teoría de Respuesta al Ítem (3PL con azar fijo = 1/nº de opciones) y estimación bayesiana EAP. CI = 100 + 15·θ. Se dan IC al 90 % y 95 %, el percentil, índices por área y el índice de ajuste de persona lz, que detecta respuestas al azar.
- **Precisión:** en simulación, el error típico es de unos ±8 puntos de CI y el IC95 cubre el valor real el 94 % de las veces (`npm test`). Una puntuación "perfecta" no existe ni en tests clínicos. Lo que se vende es una **estimación detallada con intervalo de confianza**.
- **Baremos:** la dificultad de cada ítem es *a priori*: sale de su complejidad (nº de reglas o elementos), igual que en MaRs-IB, donde la complejidad explica cerca del 68 % de la dificultad. **Son provisionales.** Para tener baremos reales:
  1. Guarda las respuestas anónimas con consentimiento. Hace falta una base de datos (Supabase o Neon) y una casilla en la intro.
  2. Con unas 1.000 o más respuestas, recalibra los ítems con un 2PL/3PL (R `mirt` o Python `girth`) y fija la escala con una muestra de referencia.
  3. Haz baremos por edad (16–24, 25–34, 35–44, 45–54, 55–64, 65+) con al menos 300–500 personas por tramo. La muestra de anuncios está sesgada: pondera por edad y estudios o, mejor, consigue una muestra de referencia aparte (por ejemplo, un panel de Prolific).
  4. Añade más ítems y pasa a un test adaptativo (CAT): con las mismas preguntas se gana precisión.

## 2. Modelo de negocio

| | |
|---|---|
| Gratis | Test completo, nº de aciertos y rango de CI redondeado (ej. 90–120) |
| Informe | **4,99 €** de pago único (configurable con `PRICE_CENTS`). Prueba 2,99 € o 6,99 € con tests A/B |
| Sin suscripción | Las webs de CI con suscripciones ocultas acumulan contracargos, quejas y bloqueos de Stripe y Meta |
| Más ingresos | "Informe + certificado PDF" a 7,99 €, packs de práctica, test para parejas o amigos (viral) |

El precio se muestra **en la portada y antes de empezar**, así no hay patrón oscuro.

## 3. Flujo de pago (sin base de datos)

1. `/test` → `POST /api/score` devuelve el resultado gratis y un **token firmado (HMAC)** con las respuestas.
2. `POST /api/checkout` crea una sesión de Stripe Checkout y guarda el token en `metadata`. Antes se pide la casilla de renuncia al desistimiento, obligatoria en la UE para contenido digital.
3. Stripe cobra y redirige a `/informe?session_id=…`. La página comprueba con Stripe que el pago es `paid` y genera el informe.
4. El webhook `POST /api/webhook` (`checkout.session.completed`) envía el email con Resend, con clave de idempotencia para no duplicarlo en reintentos.

## 4. Puesta en marcha

```bash
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev                  # http://localhost:3000
npm test                     # integridad del banco + simulación de precisión
```

Para probar sin Stripe: `DEMO_MODE=1` en `.env.local`. **Nunca lo actives en producción.**

**Producción (unas 2 h):**
1. **Stripe:** crea la cuenta, verifica la identidad y añade tu IBAN para cobrar. Activa Stripe Tax si vendes en la UE (IVA OSS).
2. **Resend:** verifica tu dominio y pon `RESEND_API_KEY` y `EMAIL_FROM`.
3. **Vercel:** importa el repo, añade las variables de entorno y un dominio propio.
4. **Webhook:** en Stripe ve a Developers → Webhooks → `https://tudominio.com/api/webhook` con los eventos `checkout.session.completed` y `checkout.session.async_payment_succeeded`. Copia el `whsec_…` en `STRIPE_WEBHOOK_SECRET`.
5. Haz una compra de prueba con la tarjeta `4242 4242 4242 4242` en modo test y después cambia a las claves live.
6. Completa los datos [entre corchetes] de `/terminos` y `/privacidad` y haz que un asesor los revise.

## 5. Anuncios (TikTok, Instagram/Facebook, YouTube Shorts)

**Creatividades que funcionan y pasan revisión:** vídeos de 10–20 s con un puzle del test en pantalla ("¿Qué figura falta? 90 % falla la 3.ª" solo si lo has medido; si no, "¿Sabrías resolver esta?"). Usa retos, duetos o stitch en TikTok y carruseles de 3 puzles en Instagram. El gancho es el reto, no la promesa.

**Evita (motivo de rechazo o riesgo legal):**
- "Descubre tu CI exacto", "resultado 100 % preciso", "test oficial" o "certificado" → afirmación engañosa.
- "¿Eres superdotado?" o "¿Tienes TDAH?" → Meta prohíbe afirmar o insinuar atributos personales del usuario, y la salud mental es un atributo protegido.
- "Gratis" sin aclarar que el informe es de pago → la landing ya lo aclara. En el anuncio di "test gratis" y no "resultado gratis".
- Segmentar a menores. Usa 18+.

**Copy de ejemplo:**
- "Pon a prueba tu razonamiento con 28 puzles. Test gratis, informe detallado opcional."
- "Matrices, series y rotación mental: ¿en qué destacas más?"

**Medición:** el Meta Pixel / Conversions API y el TikTok Pixel / Events API **requieren banner de consentimiento** (RGPD/ePrivacy) antes de cargar. La conversión que conviene enviar es `Purchase` desde el webhook (lado servidor), sin el resultado del test.

**Presupuesto inicial:** 10–20 €/día por plataforma durante 7 días, con 3–5 creatividades. Métricas: coste por test iniciado, % que termina el test, % que compra y CAC frente a precio.

## 6. Pendiente / siguientes pasos
- Guardar respuestas anónimas para calibrar (paso 1 de baremos).
- Banner de cookies y píxeles.
- Página de "ejemplo de informe" para mejorar la conversión.
- Más ítems por área y versión adaptativa.
- Límite de peticiones en `/api/score` y `/api/checkout`.

Fuentes: [ICAR (Cambridge)](https://www.psychometrics.cam.ac.uk/research/the-international-cognitive-ability-resource-icar) · [MaRs-IB, análisis IRT](https://pmc.ncbi.nlm.nih.gov/articles/PMC10551052) · [Meta: atributos personales](https://transparency.meta.com/policies/ad-standards/objectionable-content/personal-attributes) · [Stripe: entrega de pedidos de Checkout](https://docs.stripe.com/checkout/custom-checkout/fulfill-orders)
