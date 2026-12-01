import { getDb, type Farm, type Plot, type Scan } from "./db";

type FileScan = Omit<Scan, "blob" | "id"> & { id: number; image: string | null };

export type BackupFile = {
  format: "agroalerta";
  version: 1;
  exportedAt: string;
  farms: Farm[];
  plots: Plot[];
  scans: FileScan[];
  meta: { key: string; value: string }[];
};

function toB64(blob: Blob): Promise<string> {
  return blob.arrayBuffer().then((buf) => {
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  });
}

function fromB64(data: string, type = "image/jpeg"): Blob {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}

export async function buildBackup(): Promise<BackupFile> {
  const db = getDb();
  const [farms, plots, scans, meta] = await Promise.all([
    db.farms.toArray(),
    db.plots.toArray(),
    db.scans.toArray(),
    db.meta.toArray(),
  ]);
  const packed: FileScan[] = [];
  for (const scan of scans) {
    const { blob, id, ...rest } = scan;
    packed.push({ ...rest, id: id ?? 0, image: blob ? await toB64(blob) : null });
  }
  return { format: "agroalerta", version: 1, exportedAt: new Date().toISOString(), farms, plots, scans: packed, meta };
}

export async function replaceWithBackup(file: BackupFile): Promise<void> {
  if (file.format !== "agroalerta" || file.version !== 1) throw new Error("Este archivo no es un respaldo de AgroAlerta.");
  const db = getDb();
  await db.transaction("rw", db.farms, db.plots, db.scans, db.meta, async () => {
    await db.farms.clear();
    await db.plots.clear();
    await db.scans.clear();
    await db.meta.clear();
    if (file.farms.length) await db.farms.bulkAdd(file.farms);
    if (file.plots.length) await db.plots.bulkAdd(file.plots);
    if (file.meta.length) await db.meta.bulkAdd(file.meta);
    for (const scan of file.scans) {
      const { image, ...rest } = scan;
      await db.scans.add({ ...rest, blob: image ? fromB64(image) : undefined });
    }
  });
}
