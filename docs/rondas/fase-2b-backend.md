# Fase 2B — datos locales y segunda opinión

## Ronda 1

**Nota: 9.0 / 10** (el modelo chico no se finge)

- Fortalezas: IndexedDB por persona, respaldo `.agroalerta`, `POST /api/diagnose` no guarda la foto, 503 si no hay modelo, pytest 9/9, Docker sin PyTorch.
- Fallas: no hay ONNX ni cifra nueva de exactitud. Plan B documentado en `docs/model-report.md`. Entrenar pide Colab y un set CC-BY; no se pagó GPU.
- Bien pero…: la API vieja de fincas en el servidor sigue viva para no romper pruebas. La app nueva no la usa.

Cierra con plan B. La meta de ±5 puntos **no se alcanzó porque no se midió**.
