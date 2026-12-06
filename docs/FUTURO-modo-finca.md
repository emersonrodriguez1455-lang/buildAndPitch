# Futuro: modo finca con empleados (NO construido)

Emerson lo dejó para más adelante (6 dic 2026). Esta nota guarda el diseño mínimo pensado para
cuando se retome. Nada de esto existe en el código.

## Idea
Los empleados toman fotos por parcela y mandan un aviso al encargado o al técnico, para que llegue
rápido a donde más importa. Encaja con la ubicación opcional por foto, que ya existe
(`lat`, `lon`, `accuracy_m`, `captured_at` en el diagnóstico).

## Diseño mínimo propuesto
- **Unirse sin contraseñas:** la finca genera un código de invitación corto (ej. `K7MP-Q2XR`).
  Quien lo escribe recibe un token aleatorio por dispositivo; el servidor guarda solo su hash.
- **Roles:** `owner` (encargado, puede atender avisos, ver miembros, revocar, rotar código) y `employee`.
- **Avisos:** `POST /api/alerts` (parcela, diagnóstico, gravedad, foto opcional, ubicación opcional,
  `client_id` para no duplicar al reintentar), `GET /api/alerts?farm&status`, `POST /api/alerts/{id}/attend`.
- **Sin señal:** la app encola el aviso en Dexie y `sync.ts` lo manda al volver la señal.
- **Aviso al encargado:** primero por consulta periódica cuando abre la app; notificaciones push después.
- **Uso individual sin cuenta:** sigue igual; el modo finca es opcional.

## Pendientes antes de construirlo
- Términos y privacidad: avisar que la ubicación de la foto la ve el encargado de la finca.
- Límite de intentos al unirse con código.
- Decidir dónde vive la base compartida (hoy el servidor no guarda datos de personas).
