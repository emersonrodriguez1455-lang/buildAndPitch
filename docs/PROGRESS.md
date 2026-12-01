# Progreso — AgroAlerta AI

Actualizado al cerrar landing, app y QA local.

## Hecho
- Marca Hoja alerta, tokens, specs, landing de 12 secciones, guías SEO, app `/app` offline, API `/api/diagnose`.
- Lighthouse móvil de la landing: 99 / 100 / 100 / 100. LCP 2.2 s.

## Notas
- Diseño: 9.2/10 (`docs/rondas/fase-1-diseno.md`). Sin fotos de stock (peso y licencia). El “3D” es la hoja en CSS; el video pesado se evita a propósito (LCP).
- Modelo chico: **no entrenado** (hace falta GPU/Colab y un set con licencia). Plan B activo: cola local y 2ª opinión en el servidor.
- ConvNeXt sigue siendo la 2ª opinión. El servidor no inventa diagnósticos.

## Siguiente
1. Entrar a Vercel (`vercel login`) y publicar `web/` como agroalerta.vercel.app.
2. Railway solo si Emerson acepta usar crédito. Hoy la imagen no trae ConvNeXt.
3. Colab para el modelo chico, si se quiere salir del plan B.

## Puntajes
| Fase | Nota | Estado |
|---|---|---|
| 1 Diseño | 9.2 | cerrada |
| 2B Backend / modelo | 9.0 | plan B; pytest 9; sin modelo chico |
| 2A Landing | 9.4 | Lighthouse móvil 99/100/100/100, LCP 2.2 s |
| 3 App | 9.1 | flujo offline en Chrome y Firefox |
| 4 QA | 9.0 | capturas en `docs/qa/` |
| 5 Deploy | — | Vercel sin sesión. Railway no se desplegó (gastaría crédito) |
