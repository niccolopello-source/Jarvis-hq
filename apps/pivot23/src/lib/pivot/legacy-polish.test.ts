import assert from "node:assert/strict";
import { test } from "node:test";
import { fmtInt, legacyAwardLabel, lt, pickLabel, timelineLine } from "./legacy-i18n.ts";
import { roleLabel, playoffResultLabel } from "./labels.ts";
import { nx } from "./narrative/index.ts";
import { EN_LEGACY } from "./narrative/en/legacy.ts";

test("draft label has a single ordinal mark", () => {
  const it = lt("draftValue", "it", { pick: pickLabel(24, "it"), team: "Denver Nuggets" });
  assert.equal(it, "24ª scelta · Denver Nuggets");
  assert.ok(!it.includes("ªª"));
  assert.equal(lt("draftValueNoTeam", "it", { pick: pickLabel(3, "it") }), "3ª scelta");
});

test("integers are grouped the same way at any size", () => {
  assert.equal(fmtInt(2649, "it"), "2.649");
  assert.equal(fmtInt(15473, "it"), "15.473");
  assert.equal(fmtInt(2649, "en"), "2,649");
  assert.equal(fmtInt(812, "it"), "812");
});

test("award names: official in English, localized on the other screens", () => {
  assert.equal(legacyAwardLabel("Most Improved Player", "it"), "Giocatore più migliorato");
  assert.equal(legacyAwardLabel("Sixth Man", "it"), "Sesto uomo dell'anno");
  assert.equal(legacyAwardLabel("Sixth Man", "en"), "Sixth Man of the Year");
  assert.equal(legacyAwardLabel("Sixth Man", "es"), "Sexto hombre del año");
  assert.equal(legacyAwardLabel("Sixth Man", "zh"), "年度最佳第六人");
  assert.equal(legacyAwardLabel("MVP", "it"), "MVP");
  assert.equal(legacyAwardLabel("Finals MVP", "it"), "MVP delle Finali");
  assert.equal(legacyAwardLabel("NBA Champion", "it"), "Campione NBA");
  assert.equal(legacyAwardLabel("All-NBA First Team", "es"), "Primer quintetto All-NBA");
  assert.equal(legacyAwardLabel("DPOY", "zh"), "年度最佳防守球员");
});

test("Italian playoff exits read as a sentence; stored text untouched", () => {
  assert.equal(playoffResultLabel("Elim. Finali Est/Ovest 2-4", "it"), "Eliminato in finale di conference (2-4)");
  assert.equal(playoffResultLabel("Campione", "it"), "Campione");
  assert.equal(playoffResultLabel("Fuori", "it"), "Fuori");
});

test("legacy closing lines drop the redundant 'o più' count", () => {
  assert.equal(nx("Quindici stagioni, o più: 16 anni di referto. La longevità, qui, non è un incidente.", "it"), "16 stagioni a referto. La longevità, qui, non è un incidente.");
  assert.equal(nx("Quattro maglie, o più. 5 squadre. Il mestiere è stato un viaggio, non una casa.", "it"), "5 maglie diverse. Il mestiere è stato un viaggio, non una casa.");
  assert.equal(EN_LEGACY["Quattro maglie, o più. {0} squadre. Il mestiere è stato un viaggio, non una casa."], "{0} different jerseys. Your career was a journey, not a home.");
});

// Presentation only: the timeline must use the same award label as chips/card/PNG.
test("timeline award labels follow the Legacy UI language", () => {
  const item = { kind: "award" as const, subject: "Sixth Man", yearLabel: "2026-27", value: 1 };
  assert.equal(timelineLine(item, "it"), "Sesto uomo dell'anno");
  assert.equal(timelineLine(item, "en"), "Sixth Man of the Year");
  assert.equal(timelineLine(item, "es"), "Sexto hombre del año");
  assert.equal(timelineLine(item, "zh"), "年度最佳第六人");
});

test("SG presentation has equivalent precise IT/EN role labels", () => {
  assert.equal(roleLabel("SG", "it"), "Guardia tiratrice");
  assert.equal(roleLabel("SG", "en"), "Shooting guard");
});

test("ceremony title uses the real jersey number and states the retirement", () => {
  assert.equal(lt("ceremonyTitleNumber", "it", { n: 23 }), "Il 23 sale tra le travi.");
  assert.equal(lt("ceremonyTitleNumber", "en", { n: 23 }), "Number 23 is raised to the rafters.");
  assert.equal(lt("ceremonyTitleNumber", "es", { n: 23 }), "Retiran el 23: ya cuelga del techo del pabellón.");
  assert.equal(lt("ceremonyTitleNumber", "zh", { n: 23 }), "23号球衣退役，高挂球馆上空。");
  assert.equal(lt("ceremonyTitle", "it"), "La maglia sale tra le travi.");
  assert.doesNotMatch(lt("ceremonyTitleNumber", "it", { n: 23 }), /\bi travi\b/);
});
