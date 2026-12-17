# AgroAlerta AI

Orientación de hojas de café en el teléfono, también sin señal. Landing en `/` y app en `/app`.

Nació en el Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala (UVG), campus zona 15. Equipo: Emerson Sontay y HoE18adk. Se construyó con ayuda de herramientas de IA.

No sustituye a un técnico. No publica precios. Los ejemplos de fincas son inventados (Los Pinos, Las Nubes). No hay datos de Legumex.

## Cómo correrlo

```bash
cd web
npm install
npm test
npm run dev
```

App: http://localhost:3000/app

API (sin el modelo pesado):

```bash
pip install -r backend/requirements-slim.txt
cd backend && uvicorn app.main:app --reload --port 8000
```

Para la segunda opinión con ConvNeXt hace falta `backend/requirements.txt` (PyTorch) y `AUTO_LOAD_MODEL=true`. La imagen Docker de producción **no** lo incluye. Informe: `docs/model-report.md`.

`NEXT_PUBLIC_API_URL` (en `web/`) es la base del API, por ejemplo `http://127.0.0.1:8000`.

## Deploy

- Web: Vercel, directorio raíz `web`, dominio previsto `agroalerta-emersonrodriguez1455-4551.vercel.app`.
- API: Railway con el `Dockerfile` (slim). No guarda historiales de personas.

No se pagó ningún servicio en esta implementación.

## Mapa

| Ruta | Qué es |
|---|---|
| `web/` | Next.js, landing, PWA, guías |
| `backend/` | FastAPI, 2ª opinión y pruebas del MVP |
| `frontend/` | Vite del hackathon. La app nueva no lo usa |
| `docs/design/` | Marca y specs |
| `docs/model-report.md` | Plan B, sin cifras inventadas |
| `research/` | Límite científico del ConvNeXt |

## Modelo

`ixrbhii/coffee-disease-convnext`, CC-BY-4.0, crédito a Multi-crop disease models, IXR (agritechixr). Exactitud 94.7 % reportada por los autores, no verificada aquí.
