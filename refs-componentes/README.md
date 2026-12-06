# refs-componentes · insumos reales para la Ronda 4
Código fuente original (sin cambios) de galerías con licencia libre, más tokens extraídos de los sitios de referencia. Cada carpeta tiene su README: dónde va en AgroAlerta, origen, licencia y cómo adaptarlo.
- Sistema de diseño final: [`tokens.md`](tokens.md)
- Brief de implementación: [`../docs/design/SPEC-R4.md`](../docs/design/SPEC-R4.md)
- `manifest.json`: lista de componentes de registros (URL, licencia, dependencias originales).
- Licencias: Magic UI MIT · shadcn/ui MIT · Origin UI/coss.com MIT · Uiverse MIT (`LICENSE-uiverse-MIT.txt`) · html5-qrcode Apache-2.0 · MDN CC0 (código). Aceternity no se copió (su licencia prohíbe redistribuir el código fuente).
- No disponibles: 21st.dev (su registry pide login: `{"error":"Authentication required"}`), Refero (conector sin suscripción). No se pagó nada.

**Regla:** los archivos originales usan `motion`, `radix-ui`, `recharts`, `cn()`. NO instalar esas dependencias: reimplementar con CSS + React (ya están `lucide-react`, Tailwind 3). Peso extra máximo por ronda: 0 KB de JS de librerías.
