import assert from "node:assert/strict";
import test from "node:test";
import { infoFor, voiceLine } from "./catalog.ts";
import { chooseRunner, tierFromSignals } from "./model/tier.ts";
import {
  centerOf,
  distanceM,
  geoFormEntries,
  locatedScans,
  parseGeoPref,
  readPosition,
  scanGeoFields,
  shouldAskConsent,
  validGeo,
  type GeoScan,
} from "./location.ts";
import { countsByLabel, farmCards, monthKey, shiftMonth } from "./stats.ts";

test("telefono fuerte baja el modelo completo", () => {
  assert.equal(tierFromSignals({ mem: 8, cores: 4, webgpu: false, ms: 80 }), "full");
  assert.equal(tierFromSignals({ mem: 2, cores: 8, webgpu: true, ms: 10 }), "lite");
  assert.equal(tierFromSignals({ mem: 4, cores: 8, webgpu: true, ms: 20 }), "full");
  assert.equal(tierFromSignals({ mem: 4, cores: 4, webgpu: false, ms: 90 }), "lite");
});

test("mes anterior", () => {
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
  assert.equal(monthKey("2026-11-20T00:00:00.000Z"), "2026-11");
});

test("espera sin inventar clase", () => {
  const wait = infoFor(null);
  assert.equal(wait.label, "En espera");
  assert.equal(wait.light, "wait");
  assert.match(voiceLine("Roya", ["Marcá la mata."]), /Roya/);
});

test("la finca va mejor si hay menos problemas", () => {
  const cards = farmCards(
    [{ id: 1, name: "Los Pinos", place: "Chimaltenango" }],
    [
      { farmId: 1, createdAt: "2026-10-02T00:00:00.000Z", light: "act", label: "Roya", example: true, reminderAt: null },
      { farmId: 1, createdAt: "2026-10-20T00:00:00.000Z", light: "act", label: "Roya", example: true, reminderAt: null },
      { farmId: 1, createdAt: "2026-11-18T00:00:00.000Z", light: "ok", label: "Sana", example: true, reminderAt: null },
    ],
    "2026-11-20T00:00:00.000Z",
  );
  assert.equal(cards[0].arrow, "up");
  assert.equal(cards[0].arrowText, "Va mejor");
  assert.equal(cards[0].light, "ok");
  assert.equal(countsByLabel(cards.flatMap(() => [])) .length, 0);
});

// ---------- modelo por dispositivo ----------
test("telefono liviano sin modelo chico encola la foto, no baja el de 50 MB", () => {
  assert.equal(chooseRunner({ tier: "lite", liteAvailable: false, fullCached: false, liteCached: false }), "queue");
  assert.equal(chooseRunner({ tier: "lite", liteAvailable: false, fullCached: true, liteCached: false }), "queue");
  assert.equal(chooseRunner({ tier: "lite", liteAvailable: true, fullCached: false, liteCached: true }), "lite");
  assert.equal(chooseRunner({ tier: "lite", liteAvailable: true, fullCached: false, liteCached: false }), "queue");
  assert.equal(chooseRunner({ tier: "full", liteAvailable: true, fullCached: true, liteCached: true }), "full");
  assert.equal(chooseRunner({ tier: "full", liteAvailable: true, fullCached: false, liteCached: true }), "queue");
});

// ---------- ubicación opcional ----------
type Fix = { coords: { latitude: number; longitude: number; accuracy?: number | null }; timestamp: number };
const fakeGeo = (behavior: "ok" | "denied" | "timeout" | "throw" | "never", fix?: Fix) => {
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    getCurrentPosition(ok: (p: Fix) => void, fail: (e: { code: number }) => void) {
      calls += 1;
      if (behavior === "throw") throw new Error("x");
      if (behavior === "ok") ok(fix ?? { coords: { latitude: 14.66111119, longitude: -90.81912345, accuracy: 12.34 }, timestamp: 0 });
      if (behavior === "denied") fail({ code: 1 });
      if (behavior === "timeout") fail({ code: 3 });
    },
  };
};
const fixedNow = () => new Date("2026-12-05T15:30:00.000Z");

test("preferencia de ubicacion: se pregunta solo si no hay respuesta", () => {
  assert.equal(parseGeoPref(undefined), "ask");
  assert.equal(parseGeoPref("cualquier"), "ask");
  assert.equal(parseGeoPref("allow"), "allow");
  assert.equal(parseGeoPref("deny"), "deny");
  assert.equal(shouldAskConsent("ask"), true);
  assert.equal(shouldAskConsent("deny"), false);
  assert.equal(shouldAskConsent("allow"), false);
});

test("sin consentimiento no se toca el GPS y la foto queda sin ubicacion", async () => {
  for (const pref of ["ask", "deny"] as const) {
    const geo = fakeGeo("ok");
    const r = await readPosition(pref, geo);
    assert.deepEqual(r, { ok: false, reason: "no-consent" });
    assert.equal(geo.calls, 0);
    assert.deepEqual(scanGeoFields(r), { lat: null, lon: null, accuracyM: null, capturedAt: null });
  }
});

test("con consentimiento guarda lat, lon, precision y hora", async () => {
  const r = await readPosition("allow", fakeGeo("ok"), { now: fixedNow });
  assert.equal(r.ok, true);
  assert.deepEqual(scanGeoFields(r), { lat: 14.661111, lon: -90.819123, accuracyM: 12.3, capturedAt: "2026-12-05T15:30:00.000Z" });
});

test("si el navegador niega, falla o no hay GPS, no se rompe", async () => {
  assert.deepEqual(await readPosition("allow", fakeGeo("denied")), { ok: false, reason: "denied" });
  assert.deepEqual(await readPosition("allow", fakeGeo("timeout")), { ok: false, reason: "timeout" });
  assert.deepEqual(await readPosition("allow", fakeGeo("throw")), { ok: false, reason: "unavailable" });
  assert.deepEqual(await readPosition("allow", undefined), { ok: false, reason: "unsupported" });
  assert.deepEqual(await readPosition("allow", fakeGeo("never"), { timeoutMs: 10 }), { ok: false, reason: "timeout" });
  const bad = fakeGeo("ok", { coords: { latitude: 200, longitude: 0 }, timestamp: 0 });
  assert.deepEqual(await readPosition("allow", bad), { ok: false, reason: "unavailable" });
});

test("campos para el servidor solo si hay ubicacion valida", () => {
  assert.deepEqual(geoFormEntries({}), []);
  assert.deepEqual(geoFormEntries({ lat: 14.66, lon: null }), []);
  assert.deepEqual(geoFormEntries({ lat: 14.66, lon: -90.81, accuracyM: 8, capturedAt: "2026-12-05T15:30:00.000Z" }), [
    ["lat", "14.66"],
    ["lon", "-90.81"],
    ["accuracy_m", "8"],
    ["captured_at", "2026-12-05T15:30:00.000Z"],
  ]);
  assert.equal(validGeo({ lat: Number.NaN, lon: 1 }), false);
});

test("diagnosticos con ubicacion por finca y parcela", () => {
  const scans: GeoScan[] = [
    { id: 1, farmId: 1, plotId: 10, createdAt: "2026-11-01T10:00:00.000Z", label: "Roya", light: "act", lat: 14.7801, lon: -90.7905, accuracyM: 9 },
    { id: 2, farmId: 1, plotId: 10, createdAt: "2026-11-20T10:00:00.000Z", label: "Sana", light: "ok", lat: 14.7806, lon: -90.7899, capturedAt: "2026-11-20T09:58:00.000Z" },
    { id: 3, farmId: 1, plotId: 11, createdAt: "2026-11-05T10:00:00.000Z", label: "Minador", light: "watch" },
    { id: 4, farmId: 2, plotId: 20, createdAt: "2026-11-06T10:00:00.000Z", label: "Roya", light: "act", lat: 14.48, lon: -90.88 },
  ];
  const farm1 = locatedScans(scans, { farmId: 1 });
  assert.deepEqual(farm1.items.map((p) => p.id), [2, 1]);
  assert.equal(farm1.withoutLocation, 1);
  assert.equal(farm1.items[0].when, "2026-11-20T09:58:00.000Z");
  assert.deepEqual(locatedScans(scans, { plotId: 11 }), { items: [], withoutLocation: 1 });
  assert.deepEqual(locatedScans(scans, { farmId: 1, onlyProblems: true }).items.map((p) => p.id), [1]);
  assert.equal(locatedScans(scans).items.length, 3);
  const d = distanceM({ lat: 14.7801, lon: -90.7905 }, { lat: 14.7806, lon: -90.7899 });
  assert.ok(d > 75 && d < 90, `distancia ${d}`);
  assert.deepEqual(centerOf(farm1.items), { lat: 14.78035, lon: -90.7902 });
  assert.equal(centerOf([]), null);
});
