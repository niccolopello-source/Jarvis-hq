import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_LANGS, awardLabel, chromeGaps, demoLang, difficultyFace, msgKeys, t, tf } from "./i18n.ts";
import { confLabel, dossierPlace, nationLabel, playoffResultLabel, roleLabel, roundLabel } from "./labels.ts";

// Owner decision 2026-11-09 ("PIVOT 23 è sbarcato in Cina"): the selector offers Italian, English, Spanish and
// Simplified Chinese. This test previously pinned ["it", "en"] and demoLang("es") -> "it"; the expectation is
// updated to the new decision, not removed. Unknown languages still fall back to Italian.
test("the demo offers Italian, English, Spanish and Chinese (owner decision 2026-11-09)", () => {
  assert.deepEqual(DEMO_LANGS, ["it", "en", "es", "zh"]);
  assert.equal(demoLang("it"), "it");
  assert.equal(demoLang("en"), "en");
  assert.equal(demoLang("es"), "es");
  assert.equal(demoLang("zh"), "zh");
  assert.equal(demoLang("fr"), "it");
  assert.equal(demoLang(null), "it");
  assert.equal(demoLang(undefined), "it");
});

test("chrome strings exist in Italian, English and Spanish", () => {
  assert.deepEqual(chromeGaps(), []);
  assert.equal(t("saveMiss", "it").includes("$"), false);
  assert.equal(t("saveMiss", "en").includes("$"), false);
  assert.equal(t("saveMiss", "es").includes("$"), false);
});

test("award names stay official on every language", () => {
  for (const lang of ["it", "en", "es"] as const) {
    assert.equal(awardLabel("ROY", lang), "Rookie of the Year");
    assert.equal(awardLabel("DPOY", lang), "Defensive Player of the Year");
    assert.equal(awardLabel("FMVP", lang), "Finals MVP");
    assert.equal(awardLabel("MIP", lang), "Most Improved Player");
    assert.equal(awardLabel("6MOY", lang), "Sixth Man of the Year");
    assert.equal(awardLabel("All-NBA First Team", lang), "All-NBA First Team");
    assert.equal(awardLabel("NBA Champion", lang), "NBA Champion");
    assert.equal(t("allNba", lang), "All-NBA");
    assert.equal(t("allNba", lang).includes("All-League"), false);
  }
});

test("a missed save says the last successful write is kept", () => {
  const it = t("saveMiss", "it");
  assert.match(it, /non viene cancellato/);
  assert.match(it, /ricarichi/);
  assert.match(t("statLegend", "it"), /PPG/);
  assert.equal(t("advStats", "en"), "Advanced stats");
});

test("setup and difficulty chrome follow the active language", () => {
  assert.equal(t("setupDraft", "en"), "Enter the Draft");
  assert.equal(t("setupTitle", "it"), "Chi sei sul parquet");
  assert.equal(difficultyFace("esordio", "en").label, "Debut");
  assert.equal(difficultyFace("leggenda", "it").label, "Leggenda");
  assert.equal(difficultyFace("nope", "en").label, "Pro");
  assert.equal(t("guide1Body", "en").includes("Draft"), true);
});

/** Keys whose English text is intentionally identical to Italian: brand words and units. Award names are localized on screen. */
const SAME_IN_BOTH = new Set(["mvp", "allStar", "allNba", "overallN", "home", "draftLine"]);
const ITALIAN_WORDS = /(^|[^\p{L}])(il|lo|gli|di|che|non|una|sei|nel|della|alla|ancora|anni|stagione|carriera|squadra|tuo|tua|qui|dopo|prima|è|perché|più)(?=$|[^\p{L}])/iu;

test("English chrome is complete and contains no Italian", () => {
  assert.deepEqual(chromeGaps(["it", "en"]), []);
  for (const key of msgKeys()) {
    const it = t(key, "it");
    const en = t(key, "en");
    if (it === en) assert.ok(SAME_IN_BOTH.has(key), `${key} is identical in IT and EN: "${en}"`);
    assert.equal(ITALIAN_WORDS.test(en), false, `${key} looks Italian in EN: "${en}"`);
  }
});

test("placeholders survive in both languages", () => {
  for (const key of msgKeys()) {
    const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(names(t(key, "en")), names(t(key, "it")), `${key} placeholders differ`);
  }
  assert.equal(tf("seasonN", { n: 4 }, "en"), "Season 4");
  assert.equal(tf("seasonN", { n: 4 }, "it"), "Stagione 4");
});

test("stored Italian labels are translated at render time, not rewritten", () => {
  assert.equal(roleLabel("Playmaker", "en"), roleLabel("Playmaker", "en"));
  assert.notEqual(confLabel("East", "en"), "");
  assert.equal(playoffResultLabel("Campione", "it"), "Campione");
  assert.notEqual(playoffResultLabel("Campione", "en"), "Campione");
  assert.notEqual(playoffResultLabel("Fuori", "en"), "Fuori");
  assert.equal(playoffResultLabel(undefined, "en"), "");
  assert.equal(nationLabel("it", "it").length > 0, true);
  assert.equal(typeof roundLabel("Finale", "en"), "string");
  assert.equal(dossierPlace("Boston", "Atlantic", "East", "it"), "Boston · Atlantic · Est");
  assert.equal(dossierPlace("Madrid", "Eurolega", "Euro", "it"), "Madrid · Eurolega");
  assert.equal(dossierPlace("Madrid", "Eurolega", "Euro", "en"), "Madrid · EuroLeague");
  assert.equal(dossierPlace("—", "", "East", "it"), "— · Est");
});

test("league award notes read in English without touching Italian", async () => {
  const { awardNoteLabel } = await import("./labels.ts");
  assert.equal(awardNoteLabel("24.1 punti, 55 vittorie", "it"), "24.1 punti, 55 vittorie");
  assert.equal(awardNoteLabel("24.1 punti, 55 vittorie", "en"), "24.1 points, 55 wins");
  assert.equal(awardNoteLabel("Miglior difesa, 101.2 punti subiti", "en"), "Best defense, 101.2 points allowed");
  assert.equal(awardNoteLabel("Da 8.1 a 15.0 punti", "en"), "From 8.1 to 15.0 points");
  assert.equal(awardNoteLabel("1.9 palle rubate · 2.4 stoppate · 4.1 vittorie difensive", "en"), "1.9 steals · 2.4 blocks · 4.1 defensive win shares");
});

/* Copy review IT/EN 2026-10-13 (docs/pivot23/COPY-REVIEW-IT-EN-2026-10-13.md). */
test("copy review 2026-10-13: corrected chrome lines keep their verified meaning", () => {
  assert.equal(t("resume", "it"), "Riprendi la carriera");
  assert.equal(t("resume", "en"), "Resume career");
  assert.equal(t("setupTitle", "en"), "Create your player");
  // MVP: 65 games on awards v2 (AWARD_MIN_GAMES), 58 only on careers before 2.15.
  assert.match(t("raceMvpCap", "it"), /65 partite \(58 /);
  assert.match(t("raceMvpCap", "en"), /65 games \(58 /);
  // DPOY: the metric is an estimate of defensive win shares (awards-helpers.ts nbaDpoyScore), not team wins.
  for (const l of ["it", "en"] as const) {
    assert.match(t("dpoyCap", l), /defensive win shares/);
    assert.doesNotMatch(t("dpoyCap", l), /vittorie difensive|defensive wins\b/);
  }
  assert.match(t("raceNbaCap", "en"), /All-NBA First Team, Second Team and Third Team|All-NBA First, Second and Third Team/);
  assert.match(t("raceMipCap", "en"), /points per game/);
  // Draft: 10 rounds, 3 cards dealt out of 4, one picked (PivotApp DraftView, data.ts + draft-character.ts).
  assert.match(t("guide1Body", "it"), /dieci round/);
  assert.match(t("guide1Body", "en"), /ten rounds, and in each one you pick one of the three cards/);
});

test("copy review 2026-10-13: English chrome avoids the known calques", () => {
  const banned = [/\bcraft\b/i, /playoff doors/i, /Resume this life/, /defensive wins\b/, /roll of honour/i, /lift the ring/i, /\bthe year too many\b/, /\bsuffer it\b/];
  const bad: string[] = [];
  for (const k of msgKeys()) for (const re of banned) if (re.test(t(k, "en"))) bad.push(`${k}: ${t(k, "en")}`);
  assert.deepEqual(bad, []);
});

test("copy review 2026-10-13: Italian and English chrome carry the same placeholders", () => {
  const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  const bad = msgKeys().filter((k) => slots(t(k, "it")) !== slots(t(k, "en")));
  assert.deepEqual(bad, []);
});

test("owner decisions 2026-10-14: guide4Body (L-01; qualified local-save claim 2026-11-07), difficulty EN (L-02); es on since 2026-11-09", () => {
  assert.match(t("guide4Body", "it"), /ultimo salvataggio riuscito/);
  assert.match(t("guide4Body", "en"), /last successful save/);
  for (const l of ["it", "en"] as const) assert.doesNotMatch(t("guide4Body", l), /stessa carta|same card/);
  assert.equal(difficultyFace("esordio", "en").desc, "Generous growth, rare injuries, more open playoffs. Made for learning the game.");
  assert.equal(difficultyFace("leggenda", "en").desc, "Injuries pile up and the playoffs are a war. Only the special ones survive.");
  // 2026-11-09: Spanish is switched on by the owner (was: assert es is NOT offered).
  assert.ok((DEMO_LANGS as readonly string[]).includes("es"));
});

test("demo hardening 2026-10-16: ES raceNbaCap names three All-NBA tiers, no 'escalones'", () => {
  const es = t("raceNbaCap", "es");
  assert.doesNotMatch(es, /escalones/);
  assert.match(es, /Primer quintetto All-NBA/);
  assert.match(es, /Segundo quintetto All-NBA/);
  assert.match(es, /Tercer quintetto All-NBA/);
  assert.doesNotMatch(es, /First Team/);
});

// Text/UI review 2026-12-06: the league-leaders "VITTORIE" label stayed Italian in EN/ES/ZH, and the Italian
// playoff header showed the raw round id "Semifinali Est/Ovest". Display only: stored ids are unchanged.
test("text-ui review 2026-12-06: wins label translated, Italian round headers without 'Est/Ovest'", async () => {
  const { loadNarrativeEn, loadNarrativeEs, loadNarrativeZh, nx } = await import("./narrative/index.ts");
  await loadNarrativeEn();
  await loadNarrativeEs();
  await loadNarrativeZh();
  assert.equal(nx("VITTORIE", "it"), "VITTORIE");
  assert.equal(nx("VITTORIE", "en"), "WINS");
  assert.equal(nx("VITTORIE", "es"), "VICTORIAS");
  assert.equal(nx("VITTORIE", "zh"), "胜场");
  assert.equal(roundLabel("Semifinali Est/Ovest", "it"), "Semifinali di conference");
  assert.equal(roundLabel("Finali Est/Ovest", "it"), "Finali di conference");
  assert.equal(roundLabel("Finali NBA", "it"), "Finali NBA");
  assert.equal(roundLabel("Semifinali Est/Ovest", "en"), "Conference semifinals");
  assert.equal(nx("Semifinali Est/Ovest", "it"), "Semifinali di conference");
  assert.equal(nx("Finali Est/Ovest: Set lunghi, letture lente", "it"), "Finali di conference: Set lunghi, letture lente");
  assert.equal(playoffResultLabel("Elim. Semifinali Est/Ovest 1-4", "it"), "Eliminato in semifinale di conference (1-4)");
});

// Coherence register 2026-12-12: award names are localized on screen only. awardLabel() stays the
// canonical English id in every language. English keeps the official name.
test("coherence 2026-12-12: localized award display, canonical ids, imperial units in EN, fischi disambiguated", async () => {
  const { loadNarrativeEn, loadNarrativeEs, loadNarrativeZh, nx } = await import("./narrative/index.ts");
  await loadNarrativeEn();
  await loadNarrativeEs();
  await loadNarrativeZh();
  const { awardDisplay } = await import("./i18n.ts");
  assert.equal(awardDisplay("Rookie of the Year", "en"), "Rookie of the Year");
  assert.equal(awardDisplay("Sixth Man", "en"), "Sixth Man of the Year");
  assert.equal(awardDisplay("Rookie of the Year", "it"), "Rookie dell'anno");
  assert.equal(awardDisplay("Sixth Man", "it"), "Sesto uomo dell'anno");
  assert.equal(awardDisplay("DPOY", "es"), "Jugador defensivo del año");
  assert.equal(awardDisplay("All-NBA First Team", "es"), "Primer quintetto All-NBA");
  assert.equal(awardDisplay("Finals MVP", "zh"), "总决赛MVP");
  assert.equal(awardDisplay("All-Star", "zh"), "全明星");
  assert.equal(awardDisplay("NBA Champion", "it"), "Campione NBA");
  assert.equal(nx("Rookie of the Year", "es"), "Novato del Año");
  assert.equal(nx("Rookie of the Year", "zh"), "年度最佳新秀");
  assert.equal(nx("NBA Champion", "it"), "Campione NBA");
  for (const l of ["it", "en", "es", "zh"] as const) assert.equal(awardLabel("ROY", l), "Rookie of the Year");
  const key = "Cresci alla luce dei fischi. È scomodo, e per questo funziona.";
  assert.match(nx(key, "en"), /getting booed/);
  assert.match(nx(key, "es"), /abucheos/);
  assert.match(nx(key, "zh"), /嘘声/);
  assert.doesNotMatch(nx("Uno spazio, una ricezione, un canestro da tre metri. Lo schema, per una volta, è una preghiera esaudita.", "en"), /meter/);
  assert.equal(nx("Possessi al buio", "en"), "Late-game possessions");
});
