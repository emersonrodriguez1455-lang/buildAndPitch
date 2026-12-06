import {
  CalendarClock,
  Cherry,
  ClipboardList,
  Clock,
  CloudRain,
  Droplets,
  Flag,
  Images,
  Leaf,
  Route,
  ScanSearch,
  Scissors,
  Sprout,
  Sun,
  SunMedium,
  Thermometer,
  Trash2,
  Trees,
  type LucideIcon,
} from "lucide-react";
import { WAIT_COPY } from "./catalog";

export type Tip = { icon: LucideIcon; text: string };

export const TIPS: Record<string, Tip[]> = {
  Rust: [
    { icon: ScanSearch, text: "Volteá la hoja y buscá polvo anaranjado." },
    { icon: Flag, text: "Marcá la mata para volver a verla." },
    { icon: Trees, text: "Revisá 10 matas alrededor y contá cuántas tienen manchas." },
    { icon: SunMedium, text: "Si hay mucha sombra y humedad, pedí consejo para regularla." },
    { icon: CalendarClock, text: "Volvé a revisar en 7 días." },
  ],
  "Cercospora Brown Eye Spot": [
    { icon: ScanSearch, text: "Buscá manchas redondas con centro claro." },
    { icon: Sprout, text: "Las matas débiles se enferman más: revisá su abono." },
    { icon: Trees, text: "Mirá las matas de al lado." },
    { icon: CloudRain, text: "Sacá otra foto después de la lluvia." },
  ],
  Phoma: [
    { icon: Thermometer, text: "Aparece con frío y viento: fijate en las partes altas y expuestas." },
    { icon: Scissors, text: "Anotá si los brotes nuevos se están secando." },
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
    { icon: Droplets, text: "Aparece más en época seca: fijate en hojas bronceadas." },
    { icon: CalendarClock, text: "Volvé en unos días al mismo lugar." },
  ],
  Healthy: [
    { icon: ScanSearch, text: "Mirá el envés de otras tres hojas." },
    { icon: Route, text: "Seguí el recorrido de la parcela." },
    { icon: Images, text: "Guardá esta foto para comparar después." },
  ],
};

export function tipsFor(className: string | null): Tip[] {
  if (className === "wait") return [{ icon: Clock, text: WAIT_COPY.today[0] }];
  if (!className) return TIPS.Healthy;
  return TIPS[className] ?? TIPS.Healthy;
}
