import { CLASSES } from "./catalog";
import { getDb } from "./db";

const NOW = "2026-11-20T15:00:00.000Z";

export async function loadDemo(): Promise<void> {
  const db = getDb();
  await clearDemo();
  const pines = await db.farms.add({
    name: "Finca Los Pinos",
    department: "Chimaltenango",
    municipality: "San Martín Jilotepeque",
    location: "Caserío El Inventado",
    areaHa: 2.4,
    description: "Ejemplo inventado. No es una finca real.",
    createdAt: "2026-10-01T12:00:00.000Z",
  });
  const nubes = await db.farms.add({
    name: "Finca Las Nubes",
    department: "Sacatepéquez",
    municipality: "Alotenango",
    location: "Sector demo",
    areaHa: 5,
    description: "Ejemplo inventado.",
    createdAt: "2026-10-02T12:00:00.000Z",
  });
  const lote = await db.plots.add({
    farmId: pines,
    name: "Lote alto",
    variety: "Caturra",
    areaHa: 1,
    altitude: 1550,
    notes: "",
    createdAt: NOW,
  });
  const bajo = await db.plots.add({
    farmId: nubes,
    name: "Bajo el pino",
    variety: "Bourbon",
    areaHa: 1.5,
    altitude: 1400,
    notes: "",
    createdAt: NOW,
  });
  const samples: [number, number, keyof typeof CLASSES, string][] = [
    [pines, lote, "Rust", "2026-10-12T15:00:00.000Z"],
    [pines, lote, "Healthy", "2026-11-18T15:00:00.000Z"],
    [nubes, bajo, "Leaf Miner", "2026-11-02T15:00:00.000Z"],
  ];
  for (const [farmId, plotId, className, createdAt] of samples) {
    const info = CLASSES[className];
    await db.scans.add({
      farmId,
      plotId,
      status: "listo",
      className,
      label: info.label,
      light: info.light,
      confidence: null,
      today: info.today,
      days: info.days,
      createdAt,
      reminderAt: null,
      example: true,
      parentId: null,
      note: "Dibujo de ejemplo, no una foto real.",
    });
  }
  await db.meta.put({ key: "demo", value: "1" });
}

export async function clearDemo(): Promise<void> {
  const db = getDb();
  const examples = await db.scans.filter((s) => s.example).toArray();
  const farmIds = new Set(examples.map((s) => s.farmId));
  await db.scans.bulkDelete(examples.map((s) => s.id!).filter(Boolean));
  for (const id of farmIds) {
    const left = await db.scans.where("farmId").equals(id).count();
    if (left === 0) {
      await db.plots.where("farmId").equals(id).delete();
      await db.farms.delete(id);
    }
  }
  await db.meta.delete("demo");
}
