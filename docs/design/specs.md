# Specs — landing y app

Reglas R1–R10: `investigacion.md`. Tokens: `tokens.json`.

## Landing `/` (intensidad alta)

Anchos: 360, 768, 1093, 1366. Una columna bajo 800 px; texto máximo 68ch. Sin precios.

| # | Sección | Copy (base) | Visual | Liviano |
|---|---|---|---|---|
| 1 | Hero | “Mirá la hoja. Cuidá el café.” Sub: “Una orientación en el teléfono, también sin señal.” CTA “Probar AgroAlerta AI” | Póster de hoja. Si el teléfono aguanta, la hoja se mece | Póster primero (R10) |
| 2 | Problema | Roya 2012-13: Anacafé reportó cerca de 15% menos café oro (4.8 a 4.1 millones de quintales) y roya en cerca del 70% del parque. Fuente en la página | Tres cifras, no un gráfico pesado | Estático |
| 3 | Cómo funciona | 1 Sacá la foto. 2 Mirá el color. 3 Seguí el paso de hoy | Tres íconos | — |
| 4 | Sin internet | “En la finca a veces no hay señal. La foto se guarda en tu teléfono.” | Dibujo de teléfono | — |
| 5 | Qué detecta | 7 clases, nombres simples. “Es una orientación, no un laboratorio.” | 7 dibujos esquemáticos | SVG |
| 6 | Para quién | “Tengo mi parcela” / “Manejo varias fincas” | Dos tarjetas | — |
| 7 | Tus datos | “Las fotos se quedan en tu teléfono. Podés sacar un respaldo.” | — | — |
| 8 | Mi café | Ejemplo inventado: Finca Los Pinos, Chimaltenango, “va mejor” | Tarjeta semáforo | Datos ficticios |
| 9 | Ciencia | ConvNeXt, DOI 10.3390/s24248018, CC-BY-4.0 IXR. Exactitud 94.7% **reportada por autores, no verificada aquí**. Cercospora falla. El modelo chico de teléfono **no está listo**: plan B | Texto | — |
| 10 | Historia | Hackathon Build and Pitch 2026, UVG zona 15. Emerson Sontay y HoE18adk. Hecho con ayuda de herramientas de IA | — | — |
| 11 | FAQ | 6 preguntas cortas | Acordeón nativo `<details>` | Sin JS |
| 12 | Cierre | Mismo CTA + footer (créditos, licencia del modelo) | — | — |

## App `/app` (intensidad baja)

Barra inferior (desde 360): Escanear · Mi café · Historial. En ≥1024 px la misma barra pasa a columna izquierda. Ajustes se abre desde Mi café. R8: sin motion decorativo.

| Pantalla | Qué se ve | Toques |
|---|---|---|
| Bienvenida | Logo, “Cuidemos tu café”, “Empezar” | 1 |
| ¿Cómo trabajás? | “Tengo mi parcela” / “Manejo varias fincas” | 2 |
| Inicio | “Escaneá una hoja” + última revisión | 3 llega a la guía |
| Guía de cámara | “Hoja entera, con luz, de cerca.” Cámara o galería | R4 |
| ¿De dónde es? | Solo varias fincas. Chips. “Otra” pide un nombre | — |
| Resultado | Semáforo, nombre simple, “Qué hacer hoy” (2–3 pasos), Escuchar, “No reemplaza al técnico”, recordatorio, “Pedir 2ª opinión” si hay señal. Sin señal: “En espera” | R1 R2 |
| Mi café | Tarjeta por finca, semáforo, hojas del mes, flecha, alertas | R3 |
| Ver más | Conteos por tipo, finca y mes. Sin palabras de modelo | — |
| Historial | Fotos por fecha, chips de finca | — |
| Ajustes | Fincas, parcelas, voz, respaldo `.agroalerta`, estado del modelo, acerca de (CC-BY) | — |

Estados de botón: normal, hover (solo PC), foco (anillo 3 px `#C47B16`), presionado (oscuro), deshabilitado (opacidad .45), error (texto cereza), sin señal (ámbar “En espera”). R7 R9.

Primer escaneo: Empezar → parcela → Escaneá. Tres toques hasta la guía. Todo el flujo usa la base local. Avión: escanear, guardar, historial, Mi café, respaldo. La 2ª opinión espera.

## Componentes

- Botón primario: fondo `#0E3D28`, texto `#F4EFE6`, alto ≥ 48 px, radio 12.
- Botón secundario: borde `#0E3D28`, fondo transparente.
- Tarjeta: fondo `#FFF8EE`, borde `#E0D2C0`, radio 20, padding 16.
- Texto de app ≥ 18 px. Contraste según `tokens.json`.
