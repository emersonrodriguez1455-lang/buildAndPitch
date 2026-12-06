// Preferencia de ubicación guardada en el teléfono (Dexie, tabla meta) y captura para un escaneo.
import { getDb } from "./db";
import { GEO_PREF_KEY, parseGeoPref, readPosition, scanGeoFields, type GeoPref } from "./location";

export async function getGeoPref(): Promise<GeoPref> {
  const row = await getDb().meta.get(GEO_PREF_KEY);
  return parseGeoPref(row?.value);
}

/** Llamar solo cuando la persona tocó "Sí, guardar ubicación" o "No, gracias". */
export async function setGeoPref(pref: GeoPref): Promise<void> {
  await getDb().meta.put({ key: GEO_PREF_KEY, value: pref });
}

/**
 * Ubicación para la foto que se está guardando. Si no hay consentimiento, no llama al GPS.
 * Si el navegador niega el permiso, se guarda "deny" para no volver a molestar.
 * Nunca bloquea: si falla, devuelve campos en null y la foto se guarda igual.
 */
export async function captureGeoForScan() {
  const pref = await getGeoPref();
  const geo = typeof navigator !== "undefined" ? navigator.geolocation : undefined;
  const result = await readPosition(pref, geo);
  if (!result.ok && result.reason === "denied") await setGeoPref("deny");
  return scanGeoFields(result);
}
