import {
  CalendarClock,
  Cherry,
  ClipboardList,
  Clock,
  Images,
  Leaf,
  Route,
  ScanSearch,
  Sprout,
  Sun,
  Trees,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { AaIconName } from "../components/brand/icons";
import { WAIT_COPY } from "./catalog";

export type Tip = { icon: LucideIcon | AaIconName; text: string };

export function isAaIcon(i: Tip["icon"]): i is AaIconName {
  return typeof i === "string";
}

export const TIPS: Record<string, Tip[]> = {
  Rust: [
    { icon: "voltear-hoja", text: "Volteá la hoja y buscá polvo anaranjado." },
    { icon: "marcar-mata", text: "Marcá la mata para volver a verla." },
    { icon: Trees, text: "Revisá 10 matas alrededor y contá cuántas tienen manchas." },
    { icon: "clima", text: "Si hay mucha sombra y humedad, pedí consejo para regularla." },
    { icon: CalendarClock, text: "Volvé a revisar en 7 días." },
  ],
  "Cercospora Brown Eye Spot": [
    { icon: ScanSearch, text: "Buscá manchas redondas con centro claro." },
    { icon: Sprout, text: "Las matas débiles se enferman más: revisá su abono." },
    { icon: Trees, text: "Mirá las matas de al lado." },
    { icon: "clima", text: "Sacá otra foto después de la lluvia." },
  ],
  Phoma: [
    { icon: "clima", text: "Aparece con frío y viento: fijate en las partes altas y expuestas." },
    { icon: "poda", text: "Anotá si los brotes nuevos se están secando." },
    { icon: CalendarClock, text: "Volvé a revisar en 5 días." },
  ],
  "Berry Blotch": [
    { icon: Cherry, text: "Mirá también las cerezas cercanas." },
    { icon: Trash2, text: "No dejés hojas enfermas en el suelo." },
    { icon: CalendarClock, text: "Volvé a sacar foto en una semana." },
  ],
  "Leaf Miner": [
    { icon: ScanSearch, text: "Buscá caminitos claros dentro de la hoja." },
    { icon: Leaf, text: "Revisá los brotes nuevos." },
    { icon: ClipboardList, text: "Anotá si es una mata o varias." },
  ],
  "Red Spider Mite": [
    { icon: Sun, text: "Mirá el envés con buena luz." },
    { icon: "clima", text: "Aparece más en época seca: fijate en hojas bronceadas." },
    { icon: CalendarClock, text: "Volvé en unos días al mismo lugar." },
  ],
  Healthy: [
    { icon: "voltear-hoja", text: "Mirá el envés de otras tres hojas." },
    { icon: Route, text: "Seguí el recorrido de la parcela." },
    { icon: Images, text: "Guardá esta foto para comparar después." },
  ],
};

export function tipsFor(className: string | null): Tip[] {
  if (className === "wait") return [{ icon: Clock, text: WAIT_COPY.today[0] }];
  if (!className) return TIPS.Healthy;
  return TIPS[className] ?? TIPS.Healthy;
}
