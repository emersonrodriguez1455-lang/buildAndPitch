import { infoFor } from "./catalog";
import { getDb } from "./db";

export async function flushQueue(apiBase: string): Promise<number> {
  if (!apiBase) return 0;
  if (typeof navigator !== "undefined" && !navigator.onLine) return 0;
  const db = getDb();
  const pending = await db.scans.where("status").equals("pendiente").toArray();
  let done = 0;
  for (const scan of pending) {
    if (!scan.blob || !scan.id) continue;
    const body = new FormData();
    body.append("image", scan.blob, "hoja.jpg");
    let response: Response;
    try {
      response = await fetch(`${apiBase.replace(/\/$/, "")}/api/diagnose`, { method: "POST", body });
    } catch {
      break;
    }
    if (!response.ok) break;
    const data = (await response.json()) as { predicted_class?: string };
    const info = infoFor(data.predicted_class ?? null);
    if (info.light === "wait") break;
    const when = new Date(scan.createdAt);
    when.setDate(when.getDate() + info.days);
    await db.scans.update(scan.id, {
      status: "listo",
      className: data.predicted_class ?? null,
      label: info.label,
      light: info.light,
      today: info.today,
      days: info.days,
      reminderAt: when.toISOString(),
    });
    done += 1;
  }
  return done;
}
