import assert from "node:assert/strict";
import test from "node:test";
import { infoFor, voiceLine } from "./catalog.ts";
import { countsByLabel, farmCards, monthKey, shiftMonth } from "./stats.ts";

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
