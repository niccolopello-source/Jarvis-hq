import test from "node:test";
import assert from "node:assert/strict";
import { t } from "./i18n";
import { nx } from "./narrative";

// 2026-12-07 engine check (CHOICES-STATS-MAP §13): the top is often first reached at 25-27 and held until 26-28.
test("T2/T3 peak copy: reaches the top around 25-27, holds it until 26-28", () => {
  for (const k of ["guide4Body", "ovrCurveCap"] as const) {
    assert.match(t(k, "it"), /25-27/); assert.match(t(k, "it"), /26-28/);
    assert.match(t(k, "en"), /25–27/); assert.match(t(k, "en"), /26–28/);
    assert.match(t(k, "es" as never), /25-27/); assert.match(t(k, "es" as never), /26-28/);
    assert.match(t(k, "zh" as never), /25到27/); assert.match(t(k, "zh" as never), /26到28/);
  }
});
test("T4 draft three logic, T8 terminology, T11 brand", () => {
  assert.equal(t("draftThree", "it"), "Tre carte. Ne scegli una.");
  assert.equal(t("draftThree", "en"), "Three cards. You keep one.");
  assert.equal(t("ambContender", "it"), "corsa al titolo");
  assert.match(t("simSlow", "it"), /^PIVOT 23/); assert.match(t("simSlow", "en"), /^PIVOT 23/);
});
test("G League spelled officially in IT display", () => {
  assert.doesNotMatch(nx("Dalla G-League al salto. Boston firma corto. Niente alibi di campus, solo minuti da coprire.", "it"), /G-League/);
});
