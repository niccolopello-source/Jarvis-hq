import assert from "node:assert/strict";
import test from "node:test";
import { ATTR_LABELS, EURO_ROUNDS, NBA_ROUNDS } from "../../lib/pivot/data.ts";
import { chipLabel } from "../../lib/pivot/labels.ts";
import {
  CAREER_NAME_MAX,
  careerName,
  DELTA_FADE_MS,
  DELTA_READABLE_MS,
  EUROLEAGUE_FINALS_LABEL,
  NBA_FINALS_LABEL,
  UI_SEASON_ORIGIN,
  calendarLabel,
  chipsFromFx,
  chipsFromSnapshot,
  impactCaption,
  impactChipLabel,
  impactFromFx,
  consequenceSchedule,
  formatCareerTotal,
  seasonCountLabel,
  getSeasonDisplayLabel,
  isGenuineFinalsRound,
  isHighStakesPresentation,
} from "./presentation.ts";

test("season label starts at the UI origin and advances with the index", () => {
  assert.equal(UI_SEASON_ORIGIN, 2026);
  assert.equal(getSeasonDisplayLabel(1), "2026-27");
  assert.equal(getSeasonDisplayLabel(2), "2027-28");
  assert.equal(getSeasonDisplayLabel(3), "2028-29");
  assert.equal(getSeasonDisplayLabel(16), "2041-42");
  assert.equal(calendarLabel(3), getSeasonDisplayLabel(3));
});

test("season label boundaries stay on a calendar string", () => {
  assert.equal(getSeasonDisplayLabel(0), "2026-27");
  assert.equal(getSeasonDisplayLabel(-4), "2026-27");
  assert.equal(getSeasonDisplayLabel(Number.NaN), "2026-27");
  assert.equal(getSeasonDisplayLabel(75), "2100-01");
});

test("consequence chips stay readable for 1200ms before fade", () => {
  assert.equal(DELTA_READABLE_MS, 1200);
  assert.ok(DELTA_FADE_MS > 0);
  const schedule = consequenceSchedule(0);
  assert.equal(schedule.fadeStartsAt, 1200);
  assert.equal(schedule.removeAt, 1200 + DELTA_FADE_MS);
  assert.ok(schedule.removeAt > schedule.fadeStartsAt);
});

test("a later consequence schedule does not reuse an earlier removal time", () => {
  const first = consequenceSchedule(0);
  const next = consequenceSchedule(first.removeAt);
  assert.ok(next.fadeStartsAt > first.removeAt);
  assert.equal(next.fadeStartsAt - next.removeAt, first.fadeStartsAt - first.removeAt);
});

test("consequence chips show public deltas only", () => {
  const chips = chipsFromFx(
    {
      attrs: { shooting: 3.2, defense: -1.4, handle: 0.2 },
      morale: -1,
    },
    ATTR_LABELS,
  );
  assert.deepEqual(chips.filter((chip) => chip.includes("Morale") || chip.includes(ATTR_LABELS.shooting) || chip.includes(ATTR_LABELS.defense)).length, chips.length);
  assert.equal(chips.length <= 3, true);
  assert.equal(chips.some((chip) => chip.startsWith("+3")), true);
  assert.equal(chips.some((chip) => chip.includes("Morale")), true);
  assert.equal(chips.some((chip) => chip.includes("0")), false);
});

test("impact preview shows the real public deltas and hides hidden ratings", () => {
  const chips = impactFromFx({
    morale: 5,
    coachTrust: -2,
    development: 0.35,
    injuryRisk: 4,
    publicImage: 8,
    hidden: { clutch: 9, ego: 4 },
    attrs: { shooting: 0.4, defense: 2.2 },
    flavor: "ignored",
  });
  assert.deepEqual(chips.map((c) => c.key), ["morale", "coachTrust", "development", "injuryRisk"]);
  assert.equal(chips[0]?.value, "+5");
  assert.equal(chips[0]?.tone, "up");
  assert.equal(chips[1]?.value, "-2");
  assert.equal(chips[1]?.tone, "down");
  assert.equal(chips[2]?.value, "+0.4");
  assert.equal(chips[2]?.tone, "up");
  assert.equal(chips[3]?.tone, "down");
  assert.equal(chips.some((c) => c.key.startsWith("attr:") || c.value.includes("9")), false);
  assert.equal(impactChipLabel(chips[0]!, "it"), "Morale +5");
  assert.equal(impactChipLabel(chips[1]!, "en"), "Trust -2");
  assert.equal(impactChipLabel(chips[2]!, "es"), "Desarrollo +0.4");
  assert.equal(impactChipLabel(chips[3]!, "zh"), "风险 +4");
  assert.equal(impactCaption("it"), "Impatto previsto");
  assert.equal(impactCaption("en"), "Expected impact");
  assert.equal(impactCaption("zh"), "预计影响");
});

test("a lower injury risk reads as helpful, and empty fx stays quiet", () => {
  const chips = impactFromFx({ injuryRisk: -3, form: 0.6, flavor: "" });
  assert.equal(chips[0]?.key, "injuryRisk");
  assert.equal(chips[0]?.tone, "up");
  assert.equal(chips[1]?.key, "form");
  assert.equal(chips[1]?.value, "+0.6");
  assert.deepEqual(impactFromFx({ flavor: "niente", hidden: { workEthic: 3 }, attrs: { shooting: 0.3 } }), []);
  assert.deepEqual(impactFromFx(null), []);
});

test("an attribute point is shown only when a louder public delta did not fill the row", () => {
  const chips = impactFromFx({
    attrs: { defense: 2.2, shooting: 0.4 },
    flavor: "",
  });
  assert.deepEqual(chips.map((c) => `${c.key} ${c.value} ${c.tone}`), ["attr:defense +2 up"]);
  assert.equal(impactChipLabel(chips[0]!, "it"), `${ATTR_LABELS.defense} +2`);
});

test("snapshot chips ignore noise under one point", () => {
  const before = {
    attrs: { ...blank(), shooting: 70, defense: 60 },
    morale: 50,
    overall: 74.2,
  };
  const after = {
    attrs: { ...blank(), shooting: 70.4, defense: 62.2 },
    morale: 50.2,
    overall: 75.1,
  };
  const chips = chipsFromSnapshot(before, after, ATTR_LABELS);
  assert.deepEqual(chips, [`+2 ${ATTR_LABELS.defense}`]);
});

test("career totals use the active locale thousands separator", () => {
  assert.equal(formatCareerTotal(999, "en"), "999");
  assert.equal(formatCareerTotal(999, "it"), "999");
  assert.equal(formatCareerTotal(999, "es"), "999");
  assert.equal(formatCareerTotal(1000, "en"), "1,000");
  assert.equal(formatCareerTotal(1000, "it"), "1.000");
  assert.equal(formatCareerTotal(1000, "es"), "1.000");
  assert.equal(formatCareerTotal(25000, "en"), "25,000");
  assert.equal(formatCareerTotal(25000, "it"), "25.000");
  assert.equal(formatCareerTotal(25000, "es"), "25.000");
});

test("one season is singular", () => {
  assert.equal(seasonCountLabel(1), "1 stagione");
  assert.equal(seasonCountLabel(0), "0 stagioni");
  assert.equal(seasonCountLabel(2), "2 stagioni");
  assert.equal(seasonCountLabel(1, "en"), "1 season");
  assert.equal(seasonCountLabel(2, "en"), "2 seasons");
});

test("gold is only the real championship rounds and MVP cards", () => {
  assert.deepEqual(NBA_ROUNDS.filter(isGenuineFinalsRound), [NBA_FINALS_LABEL]);
  assert.deepEqual(EURO_ROUNDS.filter(isGenuineFinalsRound), [EUROLEAGUE_FINALS_LABEL]);
  assert.equal(NBA_FINALS_LABEL, "Finali NBA");
  assert.equal(EUROLEAGUE_FINALS_LABEL, "Finale Eurolega");
  for (const label of [...NBA_ROUNDS, ...EURO_ROUNDS]) {
    assert.equal(isHighStakesPresentation({ roundLabel: label }), isGenuineFinalsRound(label), label);
  }
  assert.equal(isHighStakesPresentation({ roundLabel: "Semifinali Est/Ovest" }), false);
  assert.equal(isHighStakesPresentation({ roundLabel: "Finali Est/Ovest" }), false);
  assert.equal(isHighStakesPresentation({ roundLabel: "Quarti di finale" }), false);
  assert.equal(isHighStakesPresentation({ roundLabel: "Semifinale Final Four" }), false);
  assert.equal(isHighStakesPresentation({ roundLabel: "Finali NBA" }), true);
  assert.equal(isHighStakesPresentation({ roundLabel: "Finale Eurolega" }), true);
  assert.equal(isHighStakesPresentation({ title: "Corsa all'MVP" }), true);
  assert.equal(isHighStakesPresentation({ awards: ["MVP"] }), true);
  assert.equal(isHighStakesPresentation({ awards: ["FMVP"] }), true);
  assert.equal(isHighStakesPresentation({ title: "Mercato estivo", awards: ["All-Star"] }), false);
  assert.equal(isHighStakesPresentation({ roundLabel: "Primo turno", title: "L'ultimo inverno" }), false);
});

function blank() {
  return {
    shooting: 0,
    handle: 0,
    passing: 0,
    defense: 0,
    rebounding: 0,
    athleticism: 0,
    strength: 0,
    iq: 0,
  };
}

test("D-14 tidyText removes doubled punctuation and keeps ellipses", async () => {
  const { tidyText } = await import("./presentation.ts");
  assert.equal(tidyText("Il possesso è tuo.. Overall 70 → 71 (+1)."), "Il possesso è tuo. Overall 70 → 71 (+1).");
  assert.equal(tidyText("Fuori!. Dentro"), "Fuori! Dentro");
  assert.equal(tidyText("Aspetta... poi parte."), "Aspetta... poi parte.");
  assert.equal(tidyText("Uno ,  due ."), "Uno, due.");
  assert.equal(tidyText("Già finita…"), "Già finita…");
});

test("career name: 32 characters kept, longer input capped, whitespace tidied, empty falls back", () => {
  const long = "Massimiliano Della Valle-Giordano"; // 33
  assert.equal(CAREER_NAME_MAX, 32);
  assert.equal(careerName(long), long.slice(0, 32));
  assert.equal(careerName("  Ana   Maria  "), "Ana Maria");
  assert.equal(careerName("   "), "Il Rookie");
  assert.equal(careerName("Marco Ferrara"), "Marco Ferrara");
  assert.equal(Array.from(careerName("é".repeat(40))).length, 32);
});

test("log chips follow the language for morale and overall", () => {
  assert.equal(chipLabel("-1 Morale", "es"), "-1 Moral");
  assert.equal(chipLabel("-1 Morale", "zh"), "-1 士气");
  assert.equal(chipLabel("+1 Overall", "zh"), "+1 总评");
  assert.equal(chipLabel("+1 Overall", "it"), "+1 OVR");
});
