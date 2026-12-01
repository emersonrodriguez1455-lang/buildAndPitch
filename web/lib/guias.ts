export type Guia = { slug: string; title: string; description: string; paragraphs: string[] };

export const GUIAS: Guia[] = [
  {
    slug: "enfermedades-del-cafe",
    title: "Enfermedades del café que se ven en la hoja",
    description: "Qué se mira en una hoja de café en Guatemala y qué no puede decir una foto.",
    paragraphs: [
      "En la parcela, la hoja avisa antes que la cosecha. La roya, el ojo de gallo, el ojo pardo, el minador y los ácaros dejan marcas distintas. No todas se curan igual y una foto no alcanza para recetar un producto.",
      "AgroAlerta AI orienta sobre siete clases que un modelo público ya conocía: roya, ojo pardo (Cercospora), phoma, manchas, minador, ácaro rojo y hoja sana. Sirve para decidir a quién visitar hoy. No cubre todo lo que puede tener un cafeto.",
      "La broca, por ejemplo, vive en la cereza, no en la hoja. El ojo de gallo (Mycena) tampoco está en esas siete clases. Si la mata se queda sin hojas o la mancha crece semana a semana, el paso correcto es llamar a un técnico de la zona.",
      "Un recorrido sencillo: cada semana, en época de lluvia, mirar hojas del medio y de abajo, el envés, y guardar la foto. Comparar la misma mata vale más que una sola imagen suelta.",
    ],
  },
  {
    slug: "roya-del-cafe",
    title: "Roya del café: cómo se ve y qué hacer hoy",
    description: "Señales de la roya (Hemileia vastatrix) en la hoja y los límites de una orientación por foto.",
    paragraphs: [
      "La roya es un hongo. En el envés de la hoja aparece un polvo anaranjado. En el haz se ven manchas amarillas. Si avanza, la mata bota la hoja y la cosecha baja.",
      "Anacafé contó, para la cosecha 2012-13, una caída cerca del 15 % del café oro exportable frente al ciclo anterior (de unos 4.8 a 4.1 millones de quintales) y presencia de roya en cerca del 70 % del parque cafetalero. Es historia del país, no un pronóstico de tu finca.",
      "Hoy, en la mata: volteá la hoja, buscá el polvo, mirá si las vecinas están iguales y marcá el surco. No eches un producto solo porque una pantalla dijo “roya”. El modelo ConvNeXt que usa AgroAlerta como segunda opinión acierta mejor con fotos parecidas a las de su entrenamiento y peor con fotos de campo. Cercospora, en la tabla de los autores, casi no la reconoce.",
      "La app puede guardar la foto sin señal. La segunda opinión llega cuando hay internet. Mientras tanto, el paso de hoy es mirar y anotar, no fumigar a ciegas.",
    ],
  },
  {
    slug: "broca-del-cafe",
    title: "Broca del café: la plaga está en el grano",
    description: "Qué es la broca y por qué una foto de la hoja no la diagnostica.",
    paragraphs: [
      "La broca (Hypothenemus hampei) es un insecto pequeño que perfora la cereza y se mete al grano. El daño se ve en el fruto: un hueco, a veces con aserrín, y grano picado al despulpar.",
      "AgroAlerta AI no detecta broca. El modelo mira hojas, no cerezas. Si sospechás broca, abrí frutos de varias bandolas, contá cuántos están picados y consultá el manejo que recomienda el técnico o Anacafé para tu altura y tu variedad.",
      "Confundir broca con una mancha de la hoja lleva a cuidar la parte equivocada de la mata. Por eso esta guía existe: para decir con claridad qué sí entra en la foto de la hoja y qué no.",
      "Una parcela sana de hoja puede tener broca igual. Recorré los frutos en la cosecha, no solo el follaje.",
    ],
  },
  {
    slug: "ojo-de-gallo",
    title: "Ojo de gallo en el cafeto",
    description: "Manchas redondas del ojo de gallo y la diferencia con el ojo pardo.",
    paragraphs: [
      "El ojo de gallo lo causa el hongo Mycena citricolor. Deja manchas redondas, a veces con un punto claro en el centro, y puede tirar la hoja en zonas húmedas y sombrías. No es lo mismo que el ojo pardo (Cercospora), aunque las dos se ven como manchas.",
      "El modelo de AgroAlerta tiene una clase de ojo pardo y no una clase de ojo de gallo. Si la app dice “ojo pardo”, tomalo como una pista para mirar de cerca, no como el nombre cerrado de la enfermedad.",
      "En campo ayuda bajar sombra excesiva, no dejar el suelo siempre mojado bajo la mata y seguir el mismo sector con fotos. El técnico distingue el ojo de gallo con la lupa y con el contexto de la finca. Una pantalla no lo hace.",
      "Si las manchas se multiplican después de varios días de llovizna, adelantá la visita técnica. No mezcles productos “por si acaso”.",
    ],
  },
  {
    slug: "diagnostico-de-hojas-de-cafe",
    title: "Diagnóstico de hojas de café con una foto",
    description: "Cómo tomar la foto y qué puede —y qué no puede— decir AgroAlerta AI.",
    paragraphs: [
      "Una buena foto muestra una hoja entera, con luz de día, de cerca, sin dedos tapando la mancha. Sacá el haz y, si podés, el envés. El fondo no tiene que ser un estudio: la mata misma alcanza.",
      "AgroAlerta guarda esa foto en el teléfono. Sin señal no inventa una enfermedad: deja la foto en espera y pide una segunda opinión al servidor cuando vuelve internet. Esa opinión es el modelo ConvNeXt publicado por IXR (licencia CC-BY-4.0). Los autores reportan 94.7 % en su propio set de prueba. AgroAlerta no repitió esa medida y no promete ese número en una finca de Guatemala.",
      "El resultado usa colores: verde si se ve sana, ámbar si hay que vigilar o si la foto espera, rojo suave si conviene actuar hoy (mirar, marcar, llamar). Los pasos son de monitoreo. No hay dosis ni nombres de veneno.",
      "Si el teléfono se borra, se borra el historial. Por eso Ajustes deja sacar un respaldo .agroalerta y meterlo en otro aparato. Los datos no se suben a una cuenta.",
    ],
  },
];

export function guiaBySlug(slug: string): Guia | undefined {
  return GUIAS.find((guia) => guia.slug === slug);
}
