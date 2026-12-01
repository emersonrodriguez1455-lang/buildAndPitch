# Plan completo — AgroAlerta AI (landing + app móvil sin internet)

> **Estado: SOLO PLAN, esperando aprobación de Emerson.** No se ejecuta nada (investigación, diseño, código, commits ni deploys) hasta que él diga "está bien el plan".
> AgroAlerta se construyó y se seguirá construyendo con ayuda de IA; en ningún texto se dice que Emerson escribió el código a mano.
> Datos de demo siempre inventados, nunca de Legumex. Nada se sube a repos de Roberto-Santizo. No se paga nada sin su aprobación.

---

## 1. Decisiones ya tomadas por Emerson (1 dic 2026)

| Tema | Decisión |
|---|---|
| Repo | **Reescribir `buildAndPitch`** conservando todo el historial (incluidos commits del compañero `HoE18adk`). No se borra el repo. |
| Plataforma | **PWA primero** (instalable desde el navegador), Play Store (Capacitor) después. |
| IA | **Dos niveles aprobados:** modelo chico en el teléfono (sin internet) + ConvNeXt en el servidor como 2ª opinión (con internet). Offline puede ser menos preciso. |
| Idioma | **Solo español** (voseo guatemalteco, palabras sencillas). |
| Nombre / logo | **"AgroAlerta AI"** con **logo nuevo**. |
| Landing | Menciona al **equipo del hackathon y a la UVG**. Sin precios. |
| Dirección | **agroalerta.vercel.app** hasta tener dominio propio. |
| Assets | Videos, imágenes, 3D y logo los crea el **agente de Diseño**; Emerson no tiene que aportar nada. |
| Commits | En `main` como `Emerson Sontay <emersonrodriguez1455@gmail.com>`, sin PRs, **solo después de su aprobación**. Mientras tanto se trabaja en ramas con vista previa de Vercel. |

## 2. Estado actual del sistema (revisado)

- **Frontend:** React 18 + Vite + TS + Tailwind + Recharts. Páginas: Dashboard, Diagnóstico, Seguimiento, Detalle, Historial, Fincas, Estadísticas. Pensado para PC.
- **Backend:** FastAPI + SQLAlchemy + **una sola SQLite en el servidor** (sin login). Tablas: Farm, Plot, Diagnosis (con cadena de seguimiento).
- **IA:** ConvNeXt-Small `ixrbhii/coffee-disease-convnext` (PyTorch/timm, 224×224, 7 clases: roya, cercospora, minador, phoma, ácaro rojo, mancha de baya, sana). Licencia CC-BY-4.0 (atribución obligatoria). Exactitud reportada 94,7 % / macro-F1 0,809, **no verificada**; Cercospora falla seguido y fotos de campo puntúan peor.
- **Deploy:** Dockerfile + Railway/Render. Imagen pesada (~1–2 GB por PyTorch).
- **Problemas:** sin internet no funciona; DB compartida (no "una por persona"); lenguaje técnico (%, nombres en inglés); no hay landing ni SEO.

## 3. Arquitectura elegida

- **Un solo proyecto Next.js** dentro de `buildAndPitch`: `/` = landing (SSG, SEO, video/3D) y `/app` = PWA offline (cliente). Deploy en **Vercel** (`agroalerta.vercel.app`).
- **DB por persona en el teléfono:** SQLite WASM (OPFS) o IndexedDB/Dexie (se decide con prueba en teléfono barato). Exportar/importar respaldo `.agroalerta`. El servidor no guarda datos de usuarios → crece sin escalar. Sync con PC = futuro.
- **IA dos niveles:** modelo chico (MobileNetV3/EfficientNet-Lite destilado de ConvNeXt, ONNX int8, ~5–15 MB) en el teléfono con ONNX Runtime Web; FastAPI adelgazado en **Railway** (onnxruntime en vez de PyTorch, imagen < 400 MB) con `/model/latest` y `/diagnose` (2ª opinión). Plan B si el modelo chico no alcanza: guardar la foto y diagnosticar al volver la señal (cola), o ConvNeXt int8 en el teléfono (~50 MB, lento).
- **Marca:** núcleo compartido (logo, paleta, tipografía, íconos, tono). Landing = intensidad alta (video, 3D, scroll). App = intensidad baja (clara, botones grandes, sin animación decorativa, rápida).

```mermaid
flowchart LR
  subgraph Telefono["Teléfono del agricultor (sin internet)"]
    UI["PWA /app (Next.js)"] --> SW["Service Worker<br/>(caché app + modelo)"]
    UI --> DB[("DB local<br/>SQLite WASM / IndexedDB<br/>1 DB por persona")]
    UI --> AI["Modelo IA chico<br/>ONNX int8 ~10 MB"]
    UI --> EXP["Exportar / importar<br/>respaldo .agroalerta"]
  end
  subgraph Vercel["Vercel · agroalerta.vercel.app"]
    LAND["Landing / (SSG + SEO)"]
    APPHOST["Archivos de /app"]
  end
  subgraph Railway["Railway (opcional, con señal)"]
    API["FastAPI chico<br/>/model/latest · /diagnose"]
    BIG["ConvNeXt ONNX (2ª opinión)"]
  end
  LAND -->|"Probar la app"| APPHOST --> UI
  UI -. "con señal" .-> API --> BIG
  API -. "nueva versión del modelo" .-> SW
  EXP -. "futuro" .-> PC["PC del encargado<br/>(sync / control)"]
```

**Alternativas descartadas:** React Native/Expo (reescritura total, APK 25–40 MB, dos códigos); IA solo en servidor (no funciona offline); Postgres por usuario en servidor (hay que escalar y poner login); mantener la web online actual (no sirve en la finca sin señal). Capacitor queda para la fase Play Store.

## 4. Orden y dependencias

```mermaid
flowchart TD
  F0["Fase 0 · Aprobación del plan"] --> F1["Fase 1 · Diseño<br/>investigación + marca + specs + assets"]
  F0 --> F2B0["Fase 2B-0 · Backend: prueba de modelo chico<br/>(riesgo técnico, arranca en paralelo)"]
  F1 -->|"Emerson aprueba logo y dirección"| F2A["Fase 2A · Frontend landing"]
  F1 --> F3["Fase 3 · Frontend app PWA"]
  F2B0 --> F2B["Fase 2B · Backend completo<br/>DB local + modelo + API"]
  F2B -->|"contrato de datos e IA"| F3
  F2A --> F4["Fase 4 · QA integral + loop de mejora"]
  F3 --> F4
  F4 -->|"Emerson aprueba"| F5["Fase 5 · Publicar"]
  F5 --> F6["Futuro: Play Store, sync PC, dominio"]
```

- QA participa desde la Fase 2 en cada entrega (no solo al final).
- Puntos de control con Emerson (con capturas/videos): **(1)** logo y dirección visual, **(2)** landing en vista previa, **(3)** app instalable en su teléfono, **(4)** publicar.

## 5. Loop de mejora (igual para todos los agentes)

Cada ronda: el agente entrega → QA (y Diseño en lo visual) puntúa sobre 10 con rúbrica → lista **fortalezas, fallas y "bien pero…"** → se corrige → nueva ronda. Una fase cierra solo cuando la nota es **≥ 9/10** y **todos** sus criterios de aceptación pasan. Máximo 5 rondas por entrega; si no llega, se reporta a Emerson qué falta y por qué. Las notas y reportes se guardan en `docs/rondas/`.

---

## 6. Fase 1 — Agente de DISEÑO

**Qué hace:** define la marca, investiga a fondo y escribe las especificaciones que el frontend implementa sin adivinar; crea todos los assets visuales.

**Qué investiga (con citas y enlaces):**
- Usuarios con poca lectura: NN/g (lower-literacy users: leen palabra por palabra, no escanean, una columna, texto nivel 6.º grado), Medhi et al. "Text-Free UIs" (íconos semi-realistas, voz, ayuda en cada pantalla), KrishiPustak y VideoKheti (agricultores, audio + foto), estudios de Plantix con agricultores (confianza, ángulo de foto, offline).
- Landing y conversión: NN/g (principios de homepage, el fold, scroll y atención), Baymard (credibilidad, imágenes de calidad, señales de confianza), estructura problema → solución → cómo funciona → prueba → CTA.
- Sistemas y accesibilidad: Material 3 (targets 48 dp, grilla de 8 dp, densidad), Apple HIG (44 pt, tipografía), WCAG 2.2 (contraste 4,5:1, target 2.5.8, foco visible), web.dev (Core Web Vitals, PWA, UX offline, video y LCP).
- Escalas: espaciado 4/8 pt, escala tipográfica (modular), alturas de línea, ancho de lectura.
- Referencias visuales: Refero (**ojo: la suscripción de Refero está vencida; sin pagar, se usan alternativas gratuitas** como Awwwards, Godly, Land-book, Mobbin free, sitios de cafés de especialidad y de agtech). Moodboard de café real (cafetal, hoja, cereza, pergamino, volcanes, manos) evitando el cliché "IA + circuitos + verde neón".

**Qué entrega (en `design/`):**
1. `investigacion.md` — hallazgos con cita, y la regla de diseño que sale de cada uno.
2. **Marca:** 3 direcciones de logo en SVG → elige 1 → la refina con el loop (≥ 9/10). Variantes: completo, ícono de app (maskable 512), favicon, monocromo. Paleta (núcleo + semáforo verde/ámbar/rojo), tipografías, íconos, tono de voz.
3. `tokens.json` / CSS — color, tipo, espacio, radios, sombras, motion; dos niveles: `landing` (intenso) y `app` (calmo).
4. `specs.md` — **landing sección por sección** (copy en español, sin precios, qué visual/3D/video va dónde, cómo se mantiene liviana) y **app pantalla por pantalla** (onboarding, escanear, resultado, Mi café, Ver más, historial, ajustes), con reglas de componentes (tamaño de botones, espaciado, estados normal/hover/foco/presionado/deshabilitado/error/sin señal), cada regla con su fuente.
5. **Assets (los crea Diseño):** video corto del hero (WebM/MP4 < 2 MB + póster), imágenes, ilustraciones de las 7 enfermedades/plagas, modelo 3D liviano (hoja/rama/cereza, glTF < 500 KB), ícono de app, imagen Open Graph, mockups de pantallas con datos inventados.
   - **Dónde ayudarían fotos reales:** hero, "El problema" y "Para quién" (cafetal, hoja con roya real, manos cosechando).
   - **Licencias:** generadas por IA → uso libre, pero nunca para mostrar síntomas "reales" ni personas reales; stock libre (Unsplash/Pexels/Pixabay) o CC-BY con atribución; fotos de datasets solo según su licencia. Todo registrado en `CREDITS.md`.

**Criterios de aceptación:** cada regla de `specs.md` tiene fuente; paleta con contraste AA comprobado; logo legible a 16 px y en monocromo, no parece "IA genérica"; specs cubren móvil (360 px) y PC (1366 px); copy en nivel de lectura sencillo; Emerson aprueba logo y dirección. **Loop:** rúbrica de marca (originalidad, raíz cafetalera, legibilidad, versatilidad, coherencia) ≥ 9/10.

## 7. Fase 2A — Agente de FRONTEND · Landing

**Qué hace:** reescribe el frontend en Next.js (App Router, TS, Tailwind) y construye la landing según `specs.md`.

**Qué investiga:** solo lo técnico: carga diferida de 3D (React Three Fiber/Three.js) y video, `next/image`, metadata API de Next, JSON-LD, presupuesto de rendimiento.

**Secciones (orden base, Diseño puede ajustar):** 1) Hero con titular claro + CTA "Probar AgroAlerta AI" + video/3D; 2) El problema (roya y plagas, con cifras con fuente); 3) Cómo funciona en 3 pasos; 4) Funciona sin internet; 5) Qué detecta (7 clases, honesto: orientación, no laboratorio); 6) Para quién (una parcela / varias fincas); 7) Tus datos son tuyos; 8) Mi café (seguimiento con datos inventados); 9) La ciencia (modelo, paper DOI 10.3390/s24248018, atribución CC-BY, límites); 10) Historia: Hackathon Build and Pitch 2026, **UVG y equipo**, hecho con ayuda de herramientas de IA; 11) Preguntas frecuentes; 12) CTA final + footer.

**Entrega:** landing en vista previa de Vercel; SEO completo (metadata por página, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD `SoftwareApplication`/`Organization`/`FAQPage`, `lang="es-GT"`, canonical, `/app` con `noindex`); modo liviano automático (`prefers-reduced-motion`, `save-data`, poca memoria → póster en vez de 3D).

**Criterios de aceptación:** Lighthouse móvil ≥ 90 rendimiento y 100 en accesibilidad/SEO/buenas prácticas; LCP < 2,5 s, CLS < 0,1, INP < 200 ms; JS inicial < 150 KB sin el 3D; se ve bien en 360, 768, 1093 (tu laptop al 125 %) y 1366 px; sin precios; atribución del modelo visible. **Loop:** Diseño + QA puntúan fidelidad al spec, impacto visual, claridad del mensaje y rendimiento ≥ 9/10.

## 8. Fase 2B — Agente de BACKEND

**Qué hace:** (2B-0, arranca apenas se apruebe el plan, en paralelo a Diseño) prueba de concepto del modelo chico; luego (2B) la capa de datos local y la API adelgazada.

**Qué investiga:** SQLite WASM + OPFS vs Dexie (rendimiento y persistencia en Android barato), ONNX Runtime Web (WASM/WebGPU), destilación y cuantización int8, datasets de hojas de café con licencia (LeafNet u otros), `navigator.storage.persist()`.

**Entrega:**
1. **Modelo chico:** script de destilación (Colab gratis), export ONNX int8, **informe honesto** de exactitud vs ConvNeXt por clase, tamaño y tiempo de inferencia. Si no alcanza la meta → activa plan B y lo reporta.
2. **DB local:** esquema (fincas, parcelas, diagnósticos, seguimientos, recordatorios), migraciones, export/import `.agroalerta`, datos de demo inventados (fincas ficticias en Chimaltenango, Sacatepéquez, etc.).
3. **Paquete de dominio en TS** (`lib/`) que la app usa: guardar escaneo, historial, estadísticas simples (semáforo por finca, tendencia ↑↓, conteos) — mantiene todas las funciones actuales (fincas, parcelas, seguimiento, filtros, estadísticas).
4. **API FastAPI** en Railway: `/health`, `/model/latest` (versión, URL, hash), `/diagnose` (2ª opinión). Sin datos de usuarios. Docker < 400 MB. Tests con pytest.

**Criterios de aceptación:** modelo ≤ 15 MB; inferencia ≤ 3 s en gama baja emulada (CPU 6× más lenta); exactitud offline dentro de ~5 puntos de ConvNeXt en el set de prueba (o plan B documentado); datos sobreviven cierre de app y reinicio; export → import idéntico; API sin PyTorch; todos los tests pasan. **Loop:** QA puntúa funcionalidad, tamaño, velocidad y honestidad del informe ≥ 9/10.

## 9. Fase 3 — Agente de FRONTEND · App PWA

**Qué hace:** construye `/app` mobile-first (PC sin descuidar) según `specs.md`, usando el paquete del backend.

**Pantallas (flujo):**
1. **Bienvenida** (1 vez): logo, "Cuidemos tu café", botón "Empezar".
2. **¿Cómo trabajás?** dos tarjetas grandes con dibujo: "Tengo mi parcela" / "Manejo varias fincas" (modo simple o varias fincas; se cambia después).
3. **Inicio = Escanear:** botón gigante "Escaneá una hoja" + "Última revisión: hace 3 días · Sana".
4. **Guía de cámara:** dibujo "hoja entera, con luz, de cerca", marco en pantalla, cámara o galería.
5. **¿De dónde es la hoja?** (solo modo varias fincas): chips de finca/parcela; "Otra" crea una con solo el nombre.
6. **Resultado:** semáforo + dibujo + nombre simple ("Roya"), "Qué hacer hoy" en 2–3 pasos con íconos, 🔊 escuchar (voz en español), "No reemplaza al técnico", "Revisar de nuevo en 7 días" (recordatorio), "Pedir 2ª opinión" si hay señal.
7. **Mi café:** reemplaza Dashboard + Estadísticas en simple: tarjeta por finca con semáforo, hojas revisadas este mes, flecha "va mejorando/empeorando", alertas pendientes.
8. **Ver más:** las estadísticas completas (por tipo, por finca, por fecha) — no se borran, quedan un nivel abajo.
9. **Historial:** fotos por fecha, filtro por finca con chips.
10. **Ajustes:** mis fincas y parcelas, voz, respaldo (exportar/importar), estado del modelo, acerca de (atribución CC-BY).

Navegación: barra inferior de 3 íconos con texto (Escanear · Mi café · Historial). En PC: misma app con panel lateral y tablas más amplias.

**Entrega:** PWA instalable (manifest, service worker con Serwist, ícono maskable), cámara, voz, offline completo; vista previa para instalar en tu teléfono.

**Criterios de aceptación:** primer escaneo en ≤ 3 toques y ≤ 60 s para usuario nuevo; todo funciona en modo avión (escanear, guardar, historial, Mi café, respaldo); targets ≥ 48 px, contraste AA, texto base ≥ 16 px; JS de la app < 2 MB sin el modelo; sin palabras técnicas (%, nombres en inglés) en la vista principal; funciona en Android barato (Chrome) y en PC. **Loop:** Diseño + QA puntúan fidelidad al spec, claridad para baja lectura, velocidad y offline ≥ 9/10.

## 10. Fase 4 — Agente de QA (activo desde la Fase 2)

**Qué hace:** prueba cada entrega y da la nota de cada ronda.

**Qué investiga:** cómo emular gama baja (throttling CPU/red en Chrome DevTools/Playwright), pruebas de PWA offline, axe-core.

**Pruebas:** E2E con Playwright (onboarding, escanear offline en modo avión, guardar, historial, Mi café, Ver más, respaldo/restauración, instalación PWA, 2ª opinión con señal); regresión de todas las funciones viejas (fincas, parcelas, seguimiento, estadísticas, filtros); Lighthouse CI y axe; tamaños 360/768/1093/1366; teléfono barato emulado (CPU 6×, 3G); pytest del backend; SEO (sitemap, robots, JSON-LD válidos).

**Entrega:** reporte por ronda con nota, fortalezas/fallas/"bien pero…", capturas y videos.

**Criterios de aceptación:** 0 fallas críticas; 100 % de pruebas E2E pasando en Chrome y Firefox; todos los criterios de las fases 2A, 2B y 3 verificados con evidencia.

## 11. Fase 5 — Publicación (solo con tu "sí")

Merge a `main` (autor Emerson Sontay), deploy en Vercel (`agroalerta.vercel.app`) y Railway; QA repite las pruebas en producción; Google Search Console cuando haya dominio; README actualizado (honesto: hecho con ayuda de IA, créditos del equipo y del modelo). Se te mandan capturas.

**Futuro (no incluido ahora):** Capacitor + Play Store, sync con PC del encargado, dominio propio (sin pagar nada sin tu aprobación).

## 12. Riesgos (honestos)

1. **IA offline en teléfonos baratos es lo más difícil:** el modelo chico puede perder exactitud y necesita dataset con licencia + GPU (Colab gratis). Mitigación: prueba temprana (2B-0) y plan B.
2. **Modelo no verificado en campo guatemalteco:** se habla de "orientación", nunca de diagnóstico seguro.
3. **Datos solo en el teléfono:** si se borra el navegador se pierden. Mitigación: almacenamiento persistente y recordatorio de respaldo.
4. **iOS/Safari limita PWA;** se prioriza Android.
5. **Landing pesada por 3D/video:** presupuesto de rendimiento y modo liviano.
6. **Refero vencido:** se usan referencias gratuitas (renovarlo cuesta dinero, solo con tu sí).
7. **Reescribir `buildAndPitch`** cambia el proyecto del hackathon; el historial y los créditos del compañero se conservan.
8. **Consumo de Cursor:** varios agentes en paralelo gastan bastante de tu plan.

## 13. Lo que falta de Emerson

- **Aprobar este plan** para arrancar la Fase 1 (y la prueba 2B-0 en paralelo).
- Opcional: fotos reales de cafetales u hojas (con permiso), si las consigue.
