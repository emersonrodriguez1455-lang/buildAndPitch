import type { Light } from "./catalog";

export type ScanLite = {
  farmId: number;
  createdAt: string;
  light: Light;
  label: string;
  example: boolean;
  reminderAt: string | null;
};

export type FarmLite = { id: number; name: string; place: string };

export type FarmCard = {
  farmId: number;
  name: string;
  place: string;
  light: Light;
  monthCount: number;
  arrow: "up" | "down" | "flat" | "new";
  arrowText: string;
  alerts: number;
};

const PROBLEM = new Set<Light>(["act", "watch"]);

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

function rank(light: Light): number {
  if (light === "act") return 3;
  if (light === "watch" || light === "wait") return 2;
  return 1;
}

export function farmCards(farms: FarmLite[], scans: ScanLite[], nowIso: string): FarmCard[] {
  const nowMonth = monthKey(nowIso);
  const prev = shiftMonth(nowMonth, -1);
  return farms.map((farm) => {
    const mine = scans.filter((s) => s.farmId === farm.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const latest = mine[mine.length - 1];
    const thisMonth = mine.filter((s) => monthKey(s.createdAt) === nowMonth);
    const lastMonth = mine.filter((s) => monthKey(s.createdAt) === prev);
    const problems = (list: ScanLite[]) => list.filter((s) => PROBLEM.has(s.light)).length;
    let arrow: FarmCard["arrow"] = "new";
    let arrowText = "Recién empieza";
    if (lastMonth.length && thisMonth.length) {
      const delta = problems(thisMonth) - problems(lastMonth);
      if (delta < 0) {
        arrow = "up";
        arrowText = "Va mejor";
      } else if (delta > 0) {
        arrow = "down";
        arrowText = "Va peor";
      } else {
        arrow = "flat";
        arrowText = "Sigue igual";
      }
    }
    const alerts = mine.filter((s) => s.reminderAt && s.reminderAt <= nowIso && s.light !== "ok").length;
    return {
      farmId: farm.id,
      name: farm.name,
      place: farm.place,
      light: latest?.light ?? "ok",
      monthCount: thisMonth.length,
      arrow,
      arrowText,
      alerts,
    };
  });
}

export function worstLight(lights: Light[]): Light {
  return lights.reduce<Light>((acc, light) => (rank(light) > rank(acc) ? light : acc), "ok");
}

export function countsByLabel(scans: ScanLite[]): { label: string; count: number }[] {
  const map = new Map<string, number>();
  for (const scan of scans) map.set(scan.label, (map.get(scan.label) ?? 0) + 1);
  return [...map.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}
