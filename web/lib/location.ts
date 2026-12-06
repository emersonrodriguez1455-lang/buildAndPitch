// Ubicación opcional por foto. Funciona sin internet (el GPS no necesita señal de datos).
// Regla: solo se pide permiso si la persona dijo que sí en la app. Si dice que no, o el
// navegador lo niega, la foto se guarda igual, sin ubicación.
// Este archivo no importa nada en tiempo de ejecución para poder probarlo con node --test.
import type { Light } from "./catalog";

export type GeoPref = "ask" | "allow" | "deny";

export type PhotoGeo = {
  lat: number;
  lon: number;
  accuracyM: number | null;
  capturedAt: string;
};

export type GeoResult =
  | { ok: true; geo: PhotoGeo }
  | { ok: false; reason: "no-consent" | "unsupported" | "denied" | "timeout" | "unavailable" };

type GeoLike = {
  getCurrentPosition: (
    ok: (p: { coords: { latitude: number; longitude: number; accuracy?: number | null }; timestamp: number }) => void,
    fail: (e: { code: number }) => void,
    opts?: { enableHighAccuracy?: boolean; timeout?: number; maximumAge?: number },
  ) => void;
};

export const GEO_PREF_KEY = "geo-consent";

export function parseGeoPref(value: string | null | undefined): GeoPref {
  return value === "allow" || value === "deny" ? value : "ask";
}

/** La pantalla de consentimiento solo aparece mientras no haya respuesta guardada. */
export function shouldAskConsent(pref: GeoPref): boolean {
  return pref === "ask";
}

export function roundCoord(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}

export function validGeo(g: Partial<PhotoGeo> | null | undefined): g is PhotoGeo {
  if (!g || typeof g.lat !== "number" || typeof g.lon !== "number") return false;
  if (!Number.isFinite(g.lat) || !Number.isFinite(g.lon)) return false;
  return g.lat >= -90 && g.lat <= 90 && g.lon >= -180 && g.lon <= 180;
}

/**
 * Pide la posición solo con consentimiento. Nunca rechaza: si algo falla, devuelve el motivo
 * y la app guarda la foto sin ubicación. `denied` indica que conviene guardar la preferencia "deny".
 */
export function readPosition(
  pref: GeoPref,
  geo: GeoLike | undefined,
  opts: { timeoutMs?: number; maxAgeMs?: number; now?: () => Date } = {},
): Promise<GeoResult> {
  if (pref !== "allow") return Promise.resolve({ ok: false, reason: "no-consent" });
  if (!geo) return Promise.resolve({ ok: false, reason: "unsupported" });
  const now = opts.now ?? (() => new Date());
  return new Promise((resolve) => {
    let done = false;
    const finish = (r: GeoResult) => {
      if (!done) {
        done = true;
        resolve(r);
      }
    };
    const timeout = opts.timeoutMs ?? 8000;
    const timer = setTimeout(() => finish({ ok: false, reason: "timeout" }), timeout + 500);
    try {
      geo.getCurrentPosition(
        (p) => {
          clearTimeout(timer);
          const candidate = {
            lat: roundCoord(p.coords.latitude),
            lon: roundCoord(p.coords.longitude),
            accuracyM: typeof p.coords.accuracy === "number" ? Math.round(p.coords.accuracy * 10) / 10 : null,
            capturedAt: now().toISOString(),
          };
          finish(validGeo(candidate) ? { ok: true, geo: candidate } : { ok: false, reason: "unavailable" });
        },
        (e) => {
          clearTimeout(timer);
          finish({ ok: false, reason: e.code === 1 ? "denied" : e.code === 3 ? "timeout" : "unavailable" });
        },
        { enableHighAccuracy: true, timeout, maximumAge: opts.maxAgeMs ?? 120000 },
      );
    } catch {
      clearTimeout(timer);
      finish({ ok: false, reason: "unavailable" });
    }
  });
}

/** Campos para guardar en el escaneo (Scan). Sin ubicación quedan en null. */
export function scanGeoFields(result: GeoResult | null): {
  lat: number | null;
  lon: number | null;
  accuracyM: number | null;
  capturedAt: string | null;
} {
  if (!result || !result.ok) return { lat: null, lon: null, accuracyM: null, capturedAt: null };
  return { ...result.geo };
}

/** Campos de formulario para POST /api/diagnosis (lat, lon, accuracy_m, captured_at). */
export function geoFormEntries(scan: {
  lat?: number | null;
  lon?: number | null;
  accuracyM?: number | null;
  capturedAt?: string | null;
}): [string, string][] {
  const out: [string, string][] = [];
  if (validGeo({ lat: scan.lat ?? undefined, lon: scan.lon ?? undefined })) {
    out.push(["lat", String(scan.lat)], ["lon", String(scan.lon)]);
    if (typeof scan.accuracyM === "number") out.push(["accuracy_m", String(scan.accuracyM)]);
  }
  if (scan.capturedAt) out.push(["captured_at", scan.capturedAt]);
  return out;
}

export type GeoScan = {
  id?: number;
  farmId: number;
  plotId: number;
  createdAt: string;
  label: string;
  light: Light;
  lat?: number | null;
  lon?: number | null;
  accuracyM?: number | null;
  capturedAt?: string | null;
};

export type GeoPoint = {
  id?: number;
  farmId: number;
  plotId: number;
  lat: number;
  lon: number;
  accuracyM: number | null;
  when: string;
  label: string;
  light: Light;
};

/** Diagnósticos con ubicación por finca y/o parcela (igual que GET /api/diagnosis/locations). */
export function locatedScans(
  scans: GeoScan[],
  filter: { farmId?: number; plotId?: number; onlyProblems?: boolean } = {},
): { items: GeoPoint[]; withoutLocation: number } {
  const mine = scans.filter(
    (s) =>
      (filter.farmId === undefined || s.farmId === filter.farmId) &&
      (filter.plotId === undefined || s.plotId === filter.plotId) &&
      (!filter.onlyProblems || s.light === "act" || s.light === "watch"),
  );
  const items: GeoPoint[] = [];
  let withoutLocation = 0;
  for (const s of mine) {
    if (validGeo({ lat: s.lat ?? undefined, lon: s.lon ?? undefined })) {
      items.push({
        id: s.id,
        farmId: s.farmId,
        plotId: s.plotId,
        lat: s.lat as number,
        lon: s.lon as number,
        accuracyM: s.accuracyM ?? null,
        when: s.capturedAt ?? s.createdAt,
        label: s.label,
        light: s.light,
      });
    } else {
      withoutLocation += 1;
    }
  }
  items.sort((a, b) => b.when.localeCompare(a.when));
  return { items, withoutLocation };
}

/** Distancia en metros (haversine). Sirve para "esta foto está a 120 m de la anterior". */
export function distanceM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Centro aproximado de los puntos de una parcela (para centrar un mapa). */
export function centerOf(points: { lat: number; lon: number }[]): { lat: number; lon: number } | null {
  if (!points.length) return null;
  const lat = points.reduce((acc, p) => acc + p.lat, 0) / points.length;
  const lon = points.reduce((acc, p) => acc + p.lon, 0) / points.length;
  return { lat: roundCoord(lat), lon: roundCoord(lon) };
}

/** Enlace para abrir el punto en el mapa del teléfono (necesita señal para ver el mapa). */
export function mapsLink(p: { lat: number; lon: number }): string {
  return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`;
}
