# Arquitectura

- **Vercel (`web/`)**: Next.js. `/` landing estática. `/app` PWA. `/guias/*` textos. La app no se indexa.
- **Teléfono**: IndexedDB (Dexie), una base por navegador. Respaldo `.agroalerta` (JSON). Service worker en producción, red primero y caché si falla.
- **Railway (`backend/`)**: FastAPI liviano, sin PyTorch en la imagen. `POST /api/diagnose` no guarda la foto. `GET /api/model/latest` dice que no hay modelo de teléfono. Las rutas viejas de fincas siguen para las pruebas del MVP.
- **IA**: plan B. No hay modelo ≤ 15 MB verificado. Ver `docs/model-report.md`.

`NEXT_PUBLIC_API_URL` apunta al API. Si está vacío, la foto queda en espera.
