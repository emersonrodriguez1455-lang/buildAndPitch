export type Light = "ok" | "watch" | "act" | "wait";

export type ClassInfo = {
  label: string;
  light: Exclude<Light, "wait">;
  days: number;
  today: string[];
};

export const CLASSES: Record<string, ClassInfo> = {
  Rust: {
    label: "Roya",
    light: "act",
    days: 7,
    today: [
      "Volteá la hoja y buscá polvo anaranjado.",
      "Marcá la mata para volver en una semana.",
      "Si hay muchas hojas así, llamá al técnico.",
    ],
  },
  "Cercospora Brown Eye Spot": {
    label: "Ojo pardo",
    light: "act",
    days: 5,
    today: [
      "Buscá manchas redondas con centro claro.",
      "Mirá las matas de al lado.",
      "Sacá otra foto después de la lluvia.",
    ],
  },
  Phoma: {
    label: "Phoma",
    light: "act",
    days: 7,
    today: [
      "Revisá los brotes nuevos.",
      "Marcá el surco.",
      "Pedí al técnico que lo vea antes de echar algo.",
    ],
  },
  "Berry Blotch": {
    label: "Manchas",
    light: "act",
    days: 7,
    today: [
      "Mirá hojas y cerezas cercanas.",
      "No dejés hojas enfermas en el suelo.",
      "Volvé a sacar foto en una semana.",
    ],
  },
  "Leaf Miner": {
    label: "Minador",
    light: "watch",
    days: 7,
    today: [
      "Buscá caminitos claros dentro de la hoja.",
      "Revisá los brotes nuevos.",
      "Anotá si es una mata o varias.",
    ],
  },
  "Red Spider Mite": {
    label: "Ácaro rojo",
    light: "watch",
    days: 5,
    today: [
      "Mirá el envés con buena luz.",
      "Fijate si la hoja se ve bronceada.",
      "Volvé en unos días al mismo lugar.",
    ],
  },
  Healthy: {
    label: "Sana",
    light: "ok",
    days: 14,
    today: [
      "Mirá el envés de otras tres hojas.",
      "Seguí el recorrido de la parcela.",
      "Guardá esta foto para comparar después.",
    ],
  },
};

export const WAIT_COPY = {
  label: "En espera",
  light: "wait" as const,
  days: 0,
  today: [
    "La foto quedó guardada en tu teléfono.",
    "Sacá otra foto de cerca, con luz de día.",
    "No eches nada hasta tener un resultado claro.",
  ],
};

export function infoFor(className: string | null): { label: string; light: Light; days: number; today: string[] } {
  if (!className || !CLASSES[className]) return WAIT_COPY;
  return CLASSES[className];
}

export function voiceLine(label: string, today: string[]): string {
  return `${label}. Qué hacer hoy. ${today.join(" ")} Esto no reemplaza al técnico.`;
}
