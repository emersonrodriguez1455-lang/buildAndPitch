# Investigación de diseño

Cada hallazgo termina en una regla que usa `specs.md`. No se pagó Refero (suscripción vencida, plan: no gastar). Referencias gratis: NN/g, Baymard, Material 3, Apple HIG, WCAG 2.2, web.dev, papers de ICTD, sitios de café de especialidad (tono editorial, no “IA neón”).

## Poca lectura y campo

1. **NN/g, usuarios con poca lectura.** Leen palabra por palabra, no escanean; una columna; frases cortas; grado escolar bajo.  
   Fuente: Nielsen Norman Group, “Writing for Lower-Literacy Users” — https://www.nngroup.com/articles/writing-for-lower-literacy-users/  
   **Regla R1.** App en una columna, frases cortas, voseo, sin jerga (nada de “softmax”, “%”, nombres en inglés) en las pantallas principales.

2. **Medhi, Sagar y Toyama — interfaces casi sin texto.** Íconos reconocibles, voz y ayuda en cada pantalla ayudan más que un menú lleno de palabras.  
   Fuente: ICTD 2006, “Text-Free User Interfaces for Illiterate and Semi-Literate Users”.  
   **Regla R2.** Cada pantalla tiene un dibujo y un botón que se escucha. La acción principal es enorme.

3. **VideoKheti y KrishiPustak.** Agricultores con poca lectura se apoyan en voz, foto y ejemplos de gente como ellos, no en tablas.  
   Fuente: Cuendet, Medhi, Bali, Cutrell, CHI 2013, “VideoKheti”; Medhi-Thies et al., CSCW 2015, “KrishiPustak”.  
   **Regla R3.** El resultado se oye. El historial es fotos por fecha, no una tabla técnica. “Ver más” esconde las cifras.

4. **Ángulo, luz y confianza (lección de apps agrícolas tipo Plantix).** La foto mala produce un aviso falso. Hay que enseñar el encuadre antes de disparar.  
   Fuente: práctica publicada de asesoría por foto en campo (encuadre de la hoja completa, luz natural, una hoja). Resumen de diseño, no un claim médico.  
   **Regla R4.** Pantalla “Guía de cámara” antes del disparo: hoja entera, con luz, de cerca. El texto dice “orientación”, nunca “diagnóstico seguro”.

## Landing

5. **NN/g, homepage.** El titular dice qué es y para quién. El primer pantallazo tiene una acción. El scroll cuenta problema → solución → prueba → acción.  
   Fuente: https://www.nngroup.com/articles/homepage-design-principles/ y https://www.nngroup.com/articles/how-users-read-on-the-web/  
   **Regla R5.** Hero con titular claro y “Probar AgroAlerta AI”. Doce secciones en ese orden. Sin precios.

6. **Baymard, confianza.** Fotos o dibujos honestos, límites visibles, institución y equipo con nombre.  
   Fuente: Baymard Institute, investigación de credibilidad en páginas de producto — https://baymard.com/blog/users-perception-of-product-pages  
   **Regla R6.** Límites del modelo a la vista. Crédito UVG, equipo y CC-BY. Los dibujos no se presentan como fotos de síntomas reales.

## Sistema, acceso, rendimiento

7. **Material 3.** Toque mínimo 48 dp, grilla de 8 dp.  
   Fuente: https://m3.material.io/foundations/designing/structure  
   **Regla R7.** Botones de al menos 48 px. Espacios de 4/8/16/24/32.

8. **Apple HIG.** Toque cómodo cerca de 44 pt; texto que no compite con adornos.  
   Fuente: https://developer.apple.com/design/human-interface-guidelines/layout  
   **Regla R8.** App calma: sin animación decorativa. Landing puede moverse; la app no.

9. **WCAG 2.2.** Contraste 4.5:1 (texto normal). Foco visible. Tamaño de objetivo 2.5.8 (24 px CSS) como piso; usamos 48 px, más alto.  
   Fuente: https://www.w3.org/TR/WCAG22/  
   **Regla R9.** Pares de color medidos en `tokens.json` (todos ≥ 6:1 en texto). Foco con anillo. `lang="es-GT"`.

10. **web.dev, vitales y offline.** LCP < 2.5 s. El video no debe ser el LCP. La PWA guarda la app y los datos en el teléfono.  
    Fuente: https://web.dev/articles/lcp y https://web.dev/learn/pwa/offline-data  
    **Regla R10.** Hero pinta un póster. El movimiento entra después y se apaga con `prefers-reduced-motion`, `save-data` o poca memoria. Los datos viven en IndexedDB, no en el servidor.

## Escala

Texto de app ≥ 18 px. Ancho de lectura de la landing ≤ 68 caracteres. Escala del titular: `clamp(2.4rem, 6vw, 4.6rem)`.

## Lo que se evitó

Verde neón, circuitos, cerebro de robot, gradiente “startup IA”. La raíz visual es hoja, cereza, pergamino y el punto ámbar de “mirá esta hoja”.
