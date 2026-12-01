# Progreso — AgroAlerta AI

Actualizado al arrancar la implementación (plan aprobado).

## Hecho
- Plan leído. Decisiones de Emerson vigentes.
- Marca: 3 logos SVG, elegido **Hoja alerta** (hoja de café + punto ámbar). Tokens y contraste AA.
- Specs de landing (12) y app (flujo). Investigación con reglas citadas en `docs/design/`.

## Notas
- Diseño: 9.2/10 (`docs/rondas/fase-1-diseno.md`). Sin fotos de stock (peso y licencia). El “3D” es la hoja en CSS; el video pesado se evita a propósito (LCP).
- Modelo chico: **no entrenado** (hace falta GPU/Colab y un set con licencia). Plan B activo: cola local y 2ª opinión en el servidor.
- ConvNeXt sigue siendo la 2ª opinión. El servidor no inventa diagnósticos.

## Siguiente
1. Landing de 12 secciones + SEO (guías).
2. QA en navegador (avión, 360/768/1093/1366).
3. Deploy Vercel/Railway solo si no cuesta.

## Puntajes
| Fase | Nota | Estado |
|---|---|---|
| 1 Diseño | 9.2 | cerrada |
| 2B Backend / modelo | 9.0 | plan B; pytest 9; sin modelo chico |
| 2A Landing | — | placeholder |
| 3 App | 8.5 | flujo listo; falta QA en navegador |
| 4 QA | — | pendiente |
| 5 Deploy | — | no iniciado |
