# Créditos y licencias — landing y app R2

Todas las fotos de esta ronda son de licencia libre. Ninguna es de pago ni se usó material con derechos reservados.

## Fotos nuevas (`web/public/photos/r3/`)

- **cafetal-dia-*.webp** — Cafetal en ladera, de día, con hileras verdes y cielo despejado. Espírito Santo, Brasil (café al frente, eucaliptos al fondo). Foto: Jens Lallensack. Licencia: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fuente: https://commons.wikimedia.org/wiki/File:Coffee_and_Eucalyptus_plantations_Esp%C3%ADrito_Santo.jpg — Recortes a 1920, 960 y 640 px, WebP.
- **minador-800.webp** — Mina de *Leucoptera coffeella* en una hoja. Foto: B. Phalan (iNaturalist). Licencia: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fuente: https://commons.wikimedia.org/wiki/File:Leucoptera_coffeella_-_B._Phalan_-_540148660.jpeg
- **sana-800.webp** — Hojas de cafeto sin manchas visibles. Foto: Truehmer. Licencia: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fuente: https://commons.wikimedia.org/wiki/File:Coffee_leaves.jpg

No hay foto libre clara de ácaro rojo *en café* en esta ronda. La ficha lo dice en la página; no se usó una imagen de otra planta.

## Fotos nuevas (`web/public/photos/r2/`)

- **solola-*.webp** — Amanecer sobre volcanes en Sololá, Guatemala. Foto: Diego Girón. Licencia: [Pexels License](https://www.pexels.com/license/) (uso libre, atribución apreciada). Fuente: https://www.pexels.com/photo/sunrise-over-volcanoes-in-solola-guatemala-38984026/
- **solola-ocaso-*.webp** — Recorte y grado de color (más oscuro y cálido) de la misma foto de Diego Girón, para el cierre. Misma licencia y fuente. No es una segunda toma.
- **cafetal-ladera-*.webp** — Ladera con hileras de café en el valle de Orosí, Costa Rica. Foto: Dirk van der Made (DirkvdM). Licencia: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Fuente: https://commons.wikimedia.org/wiki/File:DirkvdM_orosi_hill_plantation.jpg
- **cosecha-*.webp** — Caficultor cosechando en una ladera. Foto: 1500m Coffee. Licencia: [Pexels License](https://www.pexels.com/license/). Fuente: https://www.pexels.com/photo/coffee-farmer-harvesting-on-hill-plantation-30717831/
- **hoja-roya-*.webp** — Hoja de café con roya (*Hemileia vastatrix*). Foto: Smartse. Licencia: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Fuente: https://commons.wikimedia.org/wiki/File:Hemileia_vastatrix_-_coffee_leaf_rust.jpg

## Fotos que ya estaban en el repo (`web/public/photos/`)
Wikimedia Commons; ver también créditos anteriores. Se convirtieron a WebP. Siguen usándose en la app de ejemplo.

## Cifras (ninguna inventada)

- **15% menos café oro**, cosecha 2012-13 vs 2011-12; producción 4,1 millones de qq oro. Fuente: Anacafé, *El Cafetal* n.º 37 (oct–dic 2013), carta del presidente Nils Leporowski. https://www.anacafe.org/uploads/file/d875d9979c4a4f438c8c2a2b9835911a/El-Cafetal-12.pdf — también La Hora, 19 oct 2013: https://hemeroteca.lahora.gt/cierra-con-exito-ano-cafetero-pese-a-impacto-de-roya-y-precios/
- **70% del parque cafetalero** con presencia de roya en ese ciclo. Misma fuente Anacafé / La Hora.
- **+500 000 empleos al año** y **125 000 familias productoras**. Fuente: Anacafé, “Café de Guatemala: resultados de la cosecha 2023-2024”, 5 dic 2024. https://www.anacafe.org/cierre-cosecha-2023-2024/

## Icono y marca
Ícono nuevo (grano + hoja), SVG propio de este proyecto, colores `--ink` / `--coffee` / `--leaf`.

## UI (licencias libres, reescritos, no se copió código de terceros)
- Patrón InView / Reveal: idea de Motion Primitives (MIT), reescrito sin librería.
- Nav en píldora flotante y botones con relleno desde abajo: patrón visto en galerías públicas (21st.dev y bloques tipo marketing). CSS propio, sin copiar código.
- Demo con pestañas dentro de un teléfono: lógica de producto tipo Mercury (una pieza, varias pantallas). Markup y CSS propios.
- Esquinas de detección sobre la hoja: lógica visual tipo Scale (caja y etiqueta). CSS propio, sin assets de Scale.
- Bloques foto + paso: ritmo de ficha de producto tipo Fable. Fotos propias del proyecto, no capturas de Fable.
- Titular serif sobre foto de personas: ritmo editorial tipo Rox, con la foto de cosecha ya acreditada.
- Transiciones tipo Deskathon: `clip-path` / máscara CSS propias. No se copian assets de deskathon.deska.dev.
- Tarjetas de vidrio: `background` sólido de respaldo y `backdrop-filter` solo si el navegador lo soporta.
- Contadores y barras: `transform` / `requestAnimationFrame`, sin librería de gráficas.
- Fuentes: Fraunces y Outfit, SIL Open Font License, via `next/font`.

## Modelo
ConvNeXt — Multi-crop disease models, IXR (agritechixr), CC-BY-4.0.
