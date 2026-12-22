import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_LANGS, awardLabel, chromeGaps, demoLang, difficultyFace, msgKeys, t, tf } from "./i18n.ts";
import { NARRATIVE_EN } from "./narrative/catalog-en.ts";
import { NARRATIVE_ES } from "./narrative/catalog-es.ts";
import { NARRATIVE_ZH } from "./narrative/catalog-zh.ts";
import { loadNarrativeEn, loadNarrativeEs, loadNarrativeZh, nx } from "./narrative/index.ts";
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

test("chrome copy uses basketball terms, not calques (2026-12-13)", async () => {
  await Promise.all([loadNarrativeEn(), loadNarrativeEs(), loadNarrativeZh()]);
  assert.equal(t("yearRole", "en"), "Position");
  assert.equal(t("pendingChoice", "en"), "Choice pending");
  assert.equal(t("seasonNext", "en"), "Next season");
  assert.equal(t("resumeSub", "en").includes("The team"), true);
  assert.equal(t("resumeSub", "en").includes("group"), false);
  assert.equal(t("sysThreePoint", "en").startsWith("The three-point shot"), true);
  assert.equal(t("resumeSub", "es").includes("El equipo"), true);
  assert.equal(t("pendingChoice", "zh"), "还有选择没做");
  assert.equal(t("leagueSheetEuro", "zh"), "EuroLeague 赛季");
  const line = "Una stagione intera è un mestiere di gestione. Tu non sei di vetro, e non sei di ferro.";
  assert.equal(nx(line, "en").includes("job of management"), false);
  assert.equal(nx(line, "en").includes("managing your body"), true);
  assert.equal(nx(line, "es").includes("oficio de gestión"), false);
  assert.equal(nx("Resti professionale.", "zh"), "你保持职业态度。");
});

test("banned English calques stay out of the narrative catalog", () => {
  const banned = [/job of management/i, /the profession does/i, /\bthe craft\b/i];
  const hits: string[] = [];
  for (const [k, v] of Object.entries(NARRATIVE_EN)) {
    if (banned.some((re) => re.test(v))) hits.push(`${k.slice(0, 70)} => ${v.slice(0, 70)}`);
  }
  assert.deepEqual(hits, []);
});

test("English narrative no longer says the job; Spanish oficio is only the reviewed idioms", () => {
  const job = Object.entries(NARRATIVE_EN)
    .filter(([, v]) => /\bthe job\b/i.test(v))
    .map(([k]) => k.slice(0, 70));
  assert.deepEqual(job, []);
  const kept = new Set([
    "Una primavera, un rival. {OPP}. El resto es oficio.",
    "No es hambre. Es oficio, en el momento justo.",
    "Durar ya es un oficio.",
    "Identidad defensiva, mitad de la tabla. Un sitio para aprender el oficio.",
  ]);
  const oficio = Object.values(NARRATIVE_ES).filter((v) => /\boficio\b/i.test(v) && !kept.has(v));
  assert.deepEqual(oficio, []);
});

test("non chiede scuse is not an apology, and Spanish defense chrome is not oficio", () => {
  const key = "Creare dal palleggio è il mestiere, non l'eccezione. Lo staff non chiede scuse.";
  assert.equal(NARRATIVE_EN[key], "Creating off the dribble is the role, not the exception. The staff doesn't want excuses.");
  assert.equal(NARRATIVE_ES[key], "Crear desde el bote es el trabajo, no la excepción. El cuerpo técnico no pide excusas.");
  assert.equal(NARRATIVE_ZH[key], "运球创造机会是本职，不是例外。教练组不接受借口。");
  assert.match(t("sysDefense", "es"), /\{v\}/);
  assert.equal(/oficio/i.test(t("sysDefense", "es")), false);
  assert.match(t("sysDefense", "es"), /identidad/);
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

/** Keys whose English text is intentionally identical to Italian: official award names, units, brand words. */
const SAME_IN_BOTH = new Set(["mvp", "allStar", "allNba", "fmvp", "dpoy", "roy", "mip", "sixth", "overallN", "home", "draftLine"]);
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
  assert.match(t("raceNbaCap", "en"), /All-NBA First, Second and Third Team/);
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

test("demo hardening 2026-10-16: ES raceNbaCap matches IT/EN (three All-NBA tiers, no 'escalones')", () => {
  const es = t("raceNbaCap", "es" as never);
  assert.doesNotMatch(es, /escalones/);
  assert.match(es, /tres niveles: primer, segundo y tercer quinteto All-NBA/);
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
