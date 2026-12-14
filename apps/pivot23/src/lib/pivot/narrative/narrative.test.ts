import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { NARRATIVE_EN } from "./catalog-en.ts";
import { extractFile } from "./extract.ts";
import { playCareerTexts, storyPoolTexts } from "./harness.ts";
import { t } from "../i18n.ts";
import { playCareerSim, verdictOf } from "../engine.ts";
import { buildLiveSave } from "../save.ts";
import type { PlayerState } from "../types.ts";
import { loadNarrativeEn, nx, nxCheck, itDisplay } from "./index.ts";
import { LEGACY_EN_IT, LEGACY_JOB_FACE } from "./legacy-it.ts";
import { EN_PROSE, IT_PROSE } from "./markers.ts";
import { NOT_PROSE } from "./not-prose.ts";
import { LEGACY_PRIOR_EN, legacyPitchEn, legacyProcEn } from "./__fixtures__/legacy-en.ts";
import { EN_WORLD } from "./en/world.ts";
import { ES_WORLD } from "./es/world.ts";
import { ZH_FEEL } from "./zh/feel.ts";
import { ZH_WORLD } from "./zh/world.ts";

/* Measured, not estimated: every number below is counted on the real sources and real careers. */

await loadNarrativeEn();

const here = dirname(fileURLToPath(import.meta.url));
const lib = join(here, "..");
const comp = join(here, "..", "..", "..", "components", "pivot");
/** Files that already carry both languages side by side (chrome dictionaries), not narrative. */
const BILINGUAL_DICTS = new Set(["i18n.ts", "labels.ts", "legacy-i18n.ts", "cosmetics.ts", "i18n-es.ts", "i18n-zh.ts"]);
const SOURCES = [
  ...readdirSync(lib).filter((f) => f.endsWith(".ts") && !f.includes(".test.") && !f.includes(".stats.") && !BILINGUAL_DICTS.has(f)).map((f) => join(lib, f)),
  ...readdirSync(comp).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test.")).map((f) => join(comp, f)),
];

function sourceKeys() {
  const keys = new Map<string, string>();
  for (const file of SOURCES) for (const f of extractFile(file)) if (!keys.has(f.key)) keys.set(f.key, `${file.split("/").slice(-2).join("/")}:${f.line}`);
  return keys;
}

test("every narrative string in the sources has an English entry (static coverage)", () => {
  const keys = sourceKeys();
  const skip = new Set(NOT_PROSE);
  const missing = [...keys].filter(([k]) => !skip.has(k) && !(typeof NARRATIVE_EN[k] === "string" && NARRATIVE_EN[k]!.trim()));
  const covered = keys.size - missing.length;
  console.log(`[i18n] static coverage: ${covered}/${keys.size} source strings (${((100 * covered) / keys.size).toFixed(2)}%), catalog entries ${Object.keys(NARRATIVE_EN).length}`);
  assert.deepEqual(missing.map(([k, at]) => `${at} ${k.slice(0, 90)}`), []);
});

test("demo hardening 2026-10-16: DOM selectors (closest/querySelector/matches) are not catalog prose", () => {
  // SwipePager.tsx (the original case) was retired with the four-doors navigation (2026-11-10);
  // CareerDoors.tsx now carries the closest()/querySelector() selectors.
  const found = extractFile(join(comp, "CareerDoors.tsx")).map((f) => f.key);
  assert.ok(!found.some((k) => k.includes("[role='dialog']") || k.includes("[data-door=") || k.includes(".door-sheet-head")), found.join(" | "));
  assert.ok(!Object.keys(NARRATIVE_EN).some((k) => /^button, a, input/.test(k)));
});

test("English entries only use placeholders that exist in their Italian key", () => {
  const bad: string[] = [];
  for (const [k, v] of Object.entries(NARRATIVE_EN)) {
    const slots = new Set([...k.matchAll(/\{([\w$]+)\}/g)].map((m) => m[1]));
    for (const m of v.matchAll(/\{([\w$]+)(?::ord)?(?:\|[^}]*)?\}/g)) if (!slots.has(m[1])) bad.push(`${k.slice(0, 60)} -> {${m[1]}}`);
  }
  assert.deepEqual(bad, []);
});

test("loc-followup 2026-10-13: every Italian slot reaches the English text (no silently dropped values)", () => {
  // The rookie-contract line folds {3} ("anno"/"anni") into the English plural {2|year|years}: documented, allowed.
  // The playoff score line drops {3} ("serie"/"partita"): kind is applied in proseTidy / formatPlayoffScoreLine
  // (won series vs. game), so this ALLOWED entry is an intentional widening of the slot invariant.
  const ALLOWED = new Set([
    "{0} Sei la {1}ª scelta. Contratto: {2} {3} a {4} milioni.",
    "{0}-{1} (noi–{2}, {3})",
  ]);
  const bad: string[] = [];
  for (const [k, v] of Object.entries(NARRATIVE_EN)) {
    if (ALLOWED.has(k)) continue;
    const used = new Set([...v.matchAll(/\{([\w$]+)(?::ord)?(?:\|[^}]*)?\}/g)].map((m) => m[1]));
    for (const m of k.matchAll(/\{([\w$]+)\}/g)) if (!used.has(m[1])) bad.push(`${k.slice(0, 60)} -/-> {${m[1]}}`);
  }
  assert.deepEqual(bad, []);
});

test("loc-followup 2026-10-13: English copy fixes outside PR #93 stay in place", () => {
  assert.match(NARRATIVE_EN["Eliminati da {OPP}, {SCORE}. Si torna a casa con i possessi sbagliati in testa."]!, /replaying the bad possessions/);
  assert.match(NARRATIVE_EN["{0} punti · PER {1} · il salto sull'anno prima"]!, /from last season/);
  assert.doesNotMatch(Object.values(NARRATIVE_EN).join("\n"), /wrong possessions|the jump on last year/);
});

test("English entries carry no Italian prose", () => {
  const bad = Object.entries(NARRATIVE_EN)
    .filter(([k, v]) => k !== v && IT_PROSE.test(v.replace(/\{[^}]+\}/g, " ")))
    .map(([k, v]) => `${k.slice(0, 50)} => ${v.slice(0, 60)}`);
  assert.deepEqual(bad, []);
});

test("played careers and the whole story pool read entirely in English (runtime coverage)", () => {
  const texts = [
    ...storyPoolTexts(),
    ...Array.from({ length: 16 }, (_, k) => playCareerTexts(9000 + k, (["esordio", "pro", "allstar", "leggenda"] as const)[k % 4])).flat(),
  ];
  const misses = new Map<string, string>();
  const leaks: string[] = [];
  let ok = 0;
  for (const t of texts) {
    const r = nxCheck(t.text, "en");
    if (r.ok) ok++;
    else misses.set(t.text, t.where);
    if (r.ok && IT_PROSE.test(r.text)) leaks.push(`${t.where}: ${r.text.slice(0, 100)}`);
  }
  // Baseline for the report (= before this change, when the story was shown as stored): texts with
  // no Italian give-away word. An upper bound: short Italian labels without such a word count too.
  const before = texts.filter((t) => !IT_PROSE.test(t.text)).length;
  console.log(`[i18n] runtime coverage EN: ${ok}/${texts.length} texts resolved (${((100 * ok) / texts.length).toFixed(2)}%), unique misses ${misses.size}; before: ${before}/${texts.length} (${((100 * before) / texts.length).toFixed(2)}%)`);
  assert.deepEqual([...misses].slice(0, 20).map(([t, w]) => `${w}: ${t.slice(0, 120)}`), []);
  assert.deepEqual(leaks.slice(0, 20), []);
});

test("Italian mode shows stored Italian exactly as written", () => {
  for (const t of storyPoolTexts().slice(0, 400)) assert.equal(nx(t.text, "it"), t.text);
});

test("unknown text falls back to the stored text, never to a guess", () => {
  assert.equal(nx("Testo sconosciuto che nessuno ha mai scritto nel motore.", "en"), "Testo sconosciuto che nessuno ha mai scritto nel motore.");
  assert.equal(nx("Real Madrid", "en"), "Real Madrid");
  assert.equal(nx("", "en"), "");
  assert.equal(nx(undefined, "en"), "");
});

test("interpolated slots are translated recursively, ordinals and plurals follow English", () => {
  assert.equal(nx("Il Draft si avvicina. Alex Rivers, un playmaker greco, deve scegliere i primi passi da professionista.", "en"), "The Draft is coming. Alex Rivers, a Greek point guard, has to choose the first steps as a pro.");
  assert.match(nx("Dalla G-League al salto. Portland Trail Blazers firma corto. Niente alibi di campus, solo minuti da coprire. Sei la 1ª scelta. Contratto: 1 anno a 4.1 milioni.", "en"), /You are the 1st pick\. Contract: 1 year at 4\.1 million\.$/);
  assert.match(nx("Dalla G-League al salto. Portland Trail Blazers firma corto. Niente alibi di campus, solo minuti da coprire. Sei la 22ª scelta. Contratto: 3 anni a 4.1 milioni.", "en"), /22nd pick\. Contract: 3 years/);
  assert.equal(nx("Elim. Primo turno 1-4", "en"), "Out in the first round, 1-4");
});

test("old saves: English procedural text from earlier releases reads in Italian", () => {
  const ctx = { age: 31, team: "Boston Celtics", rival: "Devon Marsh" };
  const texts: string[] = [];
  for (const row of Object.values(legacyProcEn(ctx))) {
    texts.push(row.title, row.subtitle, `${row.subtitle} ${LEGACY_PRIOR_EN[1]}`);
    for (const c of row.choices) texts.push(c.label, c.detail, c.flavor);
  }
  texts.push(...legacyPitchEn("Boston Celtics"), ...LEGACY_PRIOR_EN);
  const bad = texts.filter((t) => {
    const r = nxCheck(t, "it");
    return !r.ok || EN_PROSE.test(r.text) || nx(t, "it") === t;
  });
  console.log(`[i18n] legacy EN->IT: ${texts.length - bad.length}/${texts.length} old English texts read in Italian (${Object.keys(LEGACY_EN_IT).length} entries)`);
  assert.deepEqual(bad, []);
  assert.equal(nx("At 31, the body sends the bill", "it"), "A 31 anni il corpo presenta il conto");
});

test("legacy job lines stay stored as keys and do not say the job on screen", () => {
  const voice = "The voice becomes part of the job.";
  const role = "The job is already working.";
  assert.equal(LEGACY_EN_IT[voice], "La voce diventa parte del lavoro.");
  assert.equal(LEGACY_EN_IT[role], "Il ruolo funziona già.");
  assert.equal(nx(voice, "en"), LEGACY_JOB_FACE.en[voice]);
  assert.equal(nx(role, "en"), LEGACY_JOB_FACE.en[role]);
  assert.equal(nx(voice, "es"), LEGACY_JOB_FACE.es[voice]);
  assert.equal(nx(role, "es"), LEGACY_JOB_FACE.es[role]);
  assert.equal(nx(voice, "zh"), LEGACY_JOB_FACE.zh[voice]);
  assert.equal(nx(role, "zh"), LEGACY_JOB_FACE.zh[role]);
  assert.equal(nx(voice, "it"), "La voce diventa parte del lavoro.");
  assert.equal(nx(role, "it"), "Il ruolo funziona già.");
  for (const lang of ["en", "es", "zh", "it"] as const) {
    assert.equal(/\bthe job\b/i.test(nx(voice, lang)), false);
    assert.equal(/\bthe job\b/i.test(nx(role, lang)), false);
  }
  assert.equal(
    nx("Hai 28 anni e il mestiere ti guarda dall'alto. Tu rispondi coi possessi, non con le interviste.", "it"),
    "Hai 28 anni e la lega ti guarda dall'alto. Tu rispondi coi possessi, non con le interviste.",
  );
  assert.equal(
    nx("Niente verdetto, ancora. Solo il diario di come il mestiere ti sta attraversando.", "it"),
    "Niente verdetto, ancora. Solo il diario di come il gioco ti sta formando.",
  );
  const watched = "Hai {AGE} anni e il mestiere ti guarda dall'alto. Tu rispondi coi possessi, non con le interviste.";
  assert.equal(ZH_FEEL[watched], "你{AGE}岁了，联盟居高临下地看着你。你用回合回应，而不是采访。");
  assert.equal(ZH_FEEL[watched].includes("职业"), false);
});

test("age-swap trade lines do not assign youth to a side the engine never checked", () => {
  const ageKey = "{FROM} cede gli anni, {TO} cede il mestiere: {A} per {B}.";
  const youngKey = "Giovane per veterano: {A} a {TO}, {B} a {FROM}. Due progetti, uno scambio.";
  assert.equal(ageKey in EN_WORLD, true);
  assert.equal(youngKey in EN_WORLD, true);
  assert.equal(EN_WORLD[ageKey], "{FROM} and {TO} swap cycles: {A} for {B}.");
  assert.equal(EN_WORLD[youngKey], "A cycle swap: {A} to {TO}, {B} to {FROM}.");
  assert.equal(ES_WORLD[ageKey], "{FROM} y {TO} cierran un ciclo: {A} por {B}.");
  assert.equal(ES_WORLD[youngKey], "Cambio de ciclo: {A} a {TO}, {B} a {FROM}.");
  assert.equal(ZH_WORLD[ageKey], "{FROM}与{TO}完成一轮交换：{A}换{B}。");
  assert.equal(ZH_WORLD[youngKey], "一轮交换：{A}去{TO}，{B}去{FROM}。");
  const olderLeaves = "BOS cede gli anni, MIA cede il mestiere: Malik Crowe per Asher Quinn.";
  const youngerLeaves = "MIA cede gli anni, BOS cede il mestiere: Asher Quinn per Malik Crowe.";
  assert.equal(nx(olderLeaves, "it"), "Scambio di ciclo tra BOS e MIA: Malik Crowe per Asher Quinn.");
  assert.equal(nx(youngerLeaves, "it"), "Scambio di ciclo tra MIA e BOS: Asher Quinn per Malik Crowe.");
  assert.equal(nx(olderLeaves, "en"), "BOS and MIA swap cycles: Malik Crowe for Asher Quinn.");
  assert.equal(nx(youngerLeaves, "en"), "MIA and BOS swap cycles: Asher Quinn for Malik Crowe.");
  const chip = "Giovane per veterano: Malik Crowe a MIA, Asher Quinn a BOS. Due progetti, uno scambio.";
  assert.equal(nx(chip, "it"), "Scambio di ciclo: Malik Crowe verso MIA, Asher Quinn verso BOS.");
  assert.equal(nx(chip, "en"), "A cycle swap: Malik Crowe to MIA, Asher Quinn to BOS.");
  for (const text of [olderLeaves, youngerLeaves, chip]) {
    assert.equal(/youth|veteran|juventud|经验|年轻/.test(nx(text, "en") + nx(text, "it")), false);
  }
});

test("stored chrome strings follow the language both ways", () => {
  // Pending scenes saved with t() keep the language of the moment; they still follow the reader.
  assert.equal(nx(t("resumeGo", "it"), "en"), t("resumeGo", "en"));
  assert.equal(nx(t("resumeGo", "en"), "it"), t("resumeGo", "it"));
});

test("a Knicks or Pelicans offer keeps the city name in Italian", () => {
  assert.equal(nx("New York Knicks · 2×$24.8M", "it"), "New York Knicks · 2×$24.8M");
  assert.equal(nx("New Orleans Pelicans · 3×$12M", "it"), "New Orleans Pelicans · 3×$12M");
  assert.equal(nx("new", "it"), "novità");
});

test("a realistic Italian save round-trips and its stored prose reads in English", () => {
  const played = playCareerSim({ seed: 8801, difficulty: "pro", name: "Marco Ferrara", nationality: "Italia", number: 23, role: "SF", path: "NCAA" });
  const raw = JSON.parse(JSON.stringify(buildLiveSave(played, null, [], "career", "log", 1))) as { player: PlayerState };
  const p = raw.player;
  const end = verdictOf(p);
  const texts = [
    ...p.choiceLog.flatMap((c) => [c.title, c.pick]),
    ...p.seasonHistory.flatMap((r) => [r.mood, r.playoff]),
    end.verdict,
    end.closing,
  ].filter((x): x is string => typeof x === "string" && x.length > 0);
  const canonicalBefore = JSON.stringify(p);
  const misses: string[] = [];
  const leaks: string[] = [];
  for (const text of texts) {
    assert.equal(nx(text, "it"), itDisplay(text)); // display fixes are not save migrations
    const r = nxCheck(text, "en");
    if (!r.ok) misses.push(text.slice(0, 120));
    else if (IT_PROSE.test(r.text)) leaks.push(r.text.slice(0, 120));
  }
  console.log(`[i18n] realistic save seed 8801: ${texts.length - misses.length}/${texts.length} stored fields in English, leaks ${leaks.length}`);
  assert.deepEqual(leaks, []);
  assert.deepEqual(misses.slice(0, 12), []);
  assert.equal(JSON.stringify(p), canonicalBefore);
});

test("owner decisions 2026-10-14 (L-05/L-06/L-07/L-11/S03-S06): old and new Italian both reach correct English", async () => {
  await loadNarrativeEn();
  // L-07: Italian note left unchanged (stored in seasonHistory); English stays DWS
  assert.equal(nx("1.9 palle rubate · 2.4 stoppate · 4.1 vittorie difensive · 70 partite", "en"), "1.9 steals · 2.4 blocks · 4.1 defensive win shares · 70 games");
  // L-11: old stored detail still translated, new detail mentions shooting
  assert.equal(nx("Recupero prima della luce.", "en"), "Recovery before daylight.");
  assert.match(nx("Recupero, testa lucida e mano più ferma al tiro.", "en"), /clear head.*shooting/);
  assert.equal(nx("Chiedi i possessi della difesa", "en"), "You ask for the defensive film");
  assert.equal(nx("La tregua del mestiere", "en"), "A break from the grind");
  assert.equal(nx("Giugno è in una foto. Oggi è ottobre, e L'anello non copre i possessi.", "en").includes("won't play the minutes for you"), true);
  const all = Object.values(NARRATIVE_EN).join("\n");
  assert.doesNotMatch(all, /\bkilos?\b|the last possessions, cheaply|truce of the craft/i);
});
