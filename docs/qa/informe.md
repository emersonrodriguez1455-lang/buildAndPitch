# QA — ronda 1

Chrome headless y Firefox (Playwright). Servidor: `next start` en el puerto 3456.

## Pasó
- Landing en 360, 768, 1093 y 1366: `landing-*.png`.
- App: Empezar → parcela → guía de cámara. Tres toques.
- Modo avión: Mi café, Historial y Ajustes siguen. `app-offline-cafe.png`, `firefox-offline-cafe.png`.
- `robots.txt` bloquea `/app`. Sitemap trae las guías. JSON-LD FAQ. `lang=es-GT`.
- Lighthouse móvil (landing): rendimiento 99, accesibilidad 100, buenas prácticas 100, SEO 100. LCP 2.2 s. CLS 0.
- pytest del API: 9.

## No cerrado del todo
- No se midió CPU 6× aparte del throttling móvil de Lighthouse.
- No se instaló la PWA en un teléfono real.
- La 2ª opinión responde 503 sin el modelo. Es lo esperado. No hay URL de producción.

## Nota
**9.0 / 10.** Fortaleza: el flujo principal vive sin red en dos navegadores. Falla: sin teléfono físico. Bien pero…: las capturas de los cuatro anchos son de Chrome; Firefox solo cubrió el flujo de la app.
