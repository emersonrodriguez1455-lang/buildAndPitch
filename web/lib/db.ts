import Dexie, { type Table } from "dexie";
import type { Light } from "./catalog";

export type Farm = {
  id?: number;
  name: string;
  department: string;
  municipality: string;
  location: string;
  areaHa: number | null;
  description: string;
  createdAt: string;
};

export type Plot = {
  id?: number;
  farmId: number;
  name: string;
  variety: string;
  areaHa: number | null;
  altitude: number | null;
  notes: string;
  createdAt: string;
};

export type Scan = {
  id?: number;
  farmId: number;
  plotId: number;
  blob?: Blob;
  status: "pendiente" | "listo";
  className: string | null;
  label: string;
  light: Light;
  confidence: number | null;
  today: string[];
  days: number;
  createdAt: string;
  reminderAt: string | null;
  example: boolean;
  parentId: number | null;
  note: string;
  secondLabel?: string | null;
  alts?: { label: string; pct: number }[];
  // Ubicación opcional (solo con consentimiento). Sin índice: no cambia la versión de la base.
  lat?: number | null;
  lon?: number | null;
  accuracyM?: number | null;
  capturedAt?: string | null;
};

export type Meta = { key: string; value: string };

class AgroDB extends Dexie {
  farms!: Table<Farm, number>;
  plots!: Table<Plot, number>;
  scans!: Table<Scan, number>;
  meta!: Table<Meta, string>;

  constructor() {
    super("agroalerta");
    this.version(1).stores({
      farms: "++id, name",
      plots: "++id, farmId",
      scans: "++id, farmId, plotId, status, createdAt",
      meta: "key",
    });
  }
}

let db: AgroDB | null = null;

export function getDb(): AgroDB {
  if (!db) db = new AgroDB();
  return db;
}
