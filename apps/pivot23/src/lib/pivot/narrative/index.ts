/**
 * Narrative layer for the UI. The engine writes canonical Italian; saves keep it. `nx()` turns a
 * stored text into the reader's language at render time:
 *  - English: the Italian source is looked up in the English catalog (keys = Italian source).
 *  - Italian: text is shown as stored, except English left behind by old saves (procedural
 *    scenes, pitches, stored chrome), which goes through the reverse catalog.
 * Fallback is always the stored text, unchanged: an unknown string is never blanked or guessed
 * (also while the English chunk is not loaded yet).
 */
import { italianTeamPreposition, formatEliminatedIt, formatPlayoffScoreLine } from "../labels";
import { NBA_TEAMS, EURO_TEAMS } from "../teams";
import { chromePairs, chromePairsFor, awardDisplay, type Lang } from "../i18n";
import { LEGACY_EN_IT } from "./legacy-it";
import { EN_PROSE, IT_PROSE } from "./markers";
import { agreeTeamsEn } from "./agreement";
import { buildCatalog, translateWith, type Catalog } from "./translate";

// The English catalog is a lazy chunk: Italian readers never download it.
let narrativeEn: Readonly<Record<string, string>> = {};
let enLoad: Promise<void> | null = null;
let toEn: Catalog | null = null;

/** Loads the English narrative catalog once. Registered as the "en" loader of setLang(). */
export function loadNarrativeEn(): Promise<void> {
  enLoad ??= import("./catalog-en").then((m) => {
    narrativeEn = m.NARRATIVE_EN;
    toEn = null;
  });
  return enLoad;
}
let toIt: Catalog | null = null;

/*
 * Spanish and Chinese (2026-11-09). Same keys as English (the Italian source). Each catalog is a
 * lazy chunk layered over the identity entries of the English catalog (proper names, numbers:
 * key === English text), so the switch no longer waits for the whole English catalog (~137 KB
 * gzip, 2026-11-10): every other English key has a Spanish and a Chinese entry
 * (identity.test.ts). The English catalog is still fetched right after, off the critical path,
 * for the rare text the language cannot resolve: that text keeps falling back to English, never
 * Italian, once it has arrived. Translations are NOT reviewed by native speakers yet.
 */
type Extra = "es" | "zh";
const narrativeExtra: Record<Extra, Readonly<Record<string, string>>> = { es: {}, zh: {} };
const extraLoad: Partial<Record<Extra, Promise<void>>> = {};
const toExtra: Partial<Record<Extra, Catalog>> = {};
const ownExtra: Partial<Record<Extra, Catalog>> = {};
let narrativeIdentity: Readonly<Record<string, string>> = {};
let identityLoad: Promise<void> | null = null;

/** The identity entries of the English catalog (a small lazy chunk shared by Spanish and Chinese). */
function loadIdentity(): Promise<void> {
  identityLoad ??= import("./catalog-identity").then((m) => {
    narrativeIdentity = m.NARRATIVE_IDENTITY;
    delete toExtra.es;
    delete toExtra.zh;
    delete ownExtra.es;
    delete ownExtra.zh;
  });
  return identityLoad;
}

/** The English fallback for Spanish and Chinese, started once their own text is in. */
function prefetchEnFallback() {
  void loadNarrativeEn().catch(() => undefined);
}

/** Loads the Spanish narrative catalog (and the identity entries it is layered on). */
export function loadNarrativeEs(): Promise<void> {
  extraLoad.es ??= Promise.all([loadIdentity(), import("./catalog-es")]).then(([, m]) => {
    narrativeExtra.es = m.NARRATIVE_ES;
    delete toExtra.es;
    delete ownExtra.es;
    prefetchEnFallback();
  });
  return extraLoad.es;
}

/** Loads the Chinese narrative catalog (and the identity entries it is layered on). */
export function loadNarrativeZh(): Promise<void> {
  extraLoad.zh ??= Promise.all([loadIdentity(), import("./catalog-zh")]).then(([, m]) => {
    narrativeExtra.zh = m.NARRATIVE_ZH;
    delete toExtra.zh;
    delete ownExtra.zh;
    prefetchEnFallback();
  });
  return extraLoad.zh;
}

/** Identity pairs, English chrome, then the language's chrome, then its narrative: last one wins. */
function extraCatalog(lang: Extra): Catalog {
  const hit = toExtra[lang];
  if (hit) return hit;
  const pairs: Record<string, string> = { ...narrativeIdentity };
  for (const [it, en] of chromePairs()) if (!(it in pairs)) pairs[it] = en;
  for (const [it, out] of chromePairsFor(lang)) pairs[it] = out;
  Object.assign(pairs, narrativeExtra[lang]);
  return (toExtra[lang] = buildCatalog(pairs));
}

/** Only the language's own text (plus proper names kept as-is): used to measure coverage. */
function ownCatalog(lang: Extra): Catalog {
  const hit = ownExtra[lang];
  if (hit) return hit;
  const pairs: Record<string, string> = { ...narrativeIdentity };
  for (const [it, out] of chromePairsFor(lang)) pairs[it] = out;
  Object.assign(pairs, narrativeExtra[lang]);
  return (ownExtra[lang] = buildCatalog(pairs));
}

const CJK = "\u3400-\u9fff\uf900-\ufaff";
const CJK_PUNCT = "\u3000-\u303f\uff00-\uffef";
/**
 * Chinese typesetting for text assembled from fragments: no spaces around ideographs or
 * full-width punctuation, Western separators between Chinese clauses become full-width.
 */
export function zhTidy(text: string): string {
  return text
    .replace(new RegExp(`([${CJK}])[,，]\\s*(?=[${CJK}])`, "gu"), "$1，")
    .replace(new RegExp(`([${CJK}]):\\s+(?=[${CJK}])`, "gu"), "$1：")
    .replace(new RegExp(`([${CJK}]);\\s+(?=[${CJK}])`, "gu"), "$1；")
    .replace(new RegExp(`([${CJK}])\\.(?=\\s|$)`, "gu"), "$1。")
    .replace(new RegExp(`([${CJK_PUNCT}])\\s+`, "gu"), "$1")
    .replace(new RegExp(`\\s+([${CJK_PUNCT}])`, "gu"), "$1")
    .replace(new RegExp(`([${CJK}])\\s+(?=[${CJK}])`, "gu"), "$1");
}

function extraNx(text: string, lang: Extra): string {
  const r = translateWith(extraCatalog(lang), text, IT_PROSE);
  if (!r.ok) return nx(text, "en");
  const tidied = proseTidy(r.text, lang);
  return lang === "zh" ? zhTidy(tidied) : tidied;
}

function enCatalog(): Catalog {
  if (!toEn) {
    const pairs: Record<string, string> = { ...narrativeEn };
    for (const [it, en] of chromePairs()) if (!(it in pairs)) pairs[it] = en;
    toEn = buildCatalog(pairs);
  }
  return toEn;
}

function itCatalog(): Catalog {
  if (!toIt) {
    const pairs: Record<string, string> = { ...LEGACY_EN_IT };
    for (const [it, en] of chromePairs()) if (!(en in pairs)) pairs[en] = it;
    toIt = buildCatalog(pairs);
  }
  return toIt;
}

/**
 * Italian display fixes for lines the engine still stores in their old wording. The stored text
 * stays byte-identical (saves, English catalog keys and golden hashes depend on it); only what an
 * Italian reader sees is corrected. Move the fix into the engine with a version gate (2.20).
 */
const IT_DISPLAY_FIXES: ReadonlyArray<readonly [RegExp, string | ((...m: string[]) => string)]> = [
  // engine.ts nationStory: "Dai una mano a la tua Nazionale / a la Nazionale Italiana"
  [/\bDai una mano a la (tua Nazionale|Nazionale Italiana)\b/g, "Dai una mano alla $1"],
  // world.ts draft news: "$STAR è il volto, si gioca a crescita."
  [/ è il volto, si gioca a crescita\./g, " è il volto del nuovo corso."],
  // legacy.ts closing: "Quindici stagioni, o più: 16 anni di referto." -> "16 stagioni a referto."
  [/Quindici stagioni, o più: (\d+) anni di referto\./g, "$1 stagioni a referto."],
  // legacy.ts closing: "Quattro maglie, o più. 5 squadre." -> "5 maglie diverse."
  [/Quattro maglie, o più\. (\d+) (squadre|città)\./g, (_m: string, n: string, w: string) => w === "città" ? `${n} città diverse.` : `${n} maglie diverse.`],
  // feel.ts: "Dalla G-League al salto." -> official spelling
  [/\bG-League\b/g, "G League"],
  // story-late.ts: "Fuori Elim. Primo turno 2-4" (Elim. already in last.playoff)
  [/Fuori Elim\. (.+?) (\d+-\d+)/g, (_m: string, round: string, score: string) => formatEliminatedIt(round, score)],
  // leftover stored "Elim. <round> <score>" inside running text
  [/\bElim\. (.+?) (\d+-\d+)/g, (_m: string, round: string, score: string) => formatEliminatedIt(round, score)],
  // TITLE_LINES: "$SCORE in sette, o meno" after a series already finished
  [/(\d+-\d+(?:\s*\([^)]+\))?)\s+in sette, o meno/gi, "$1"],
  // championship TITLE_LINES only: the ring, not a generic finger
  [/Il dito pesa, e la città canta\./g, "Il dito dell'anello pesa, e la città canta."],
  [/Il lutto, a modo tuo\./g, "Vivi la sconfitta a modo tuo."],
  // remaining "nudo/nuda" fragments, including lines concatenated in summer results
  [/Il premio è questo, nudo\./g, "Il premio è tutto qui."],
  [/, e il resto è mestiere nudo\./g, ", e il resto si decide in campo."],
  [/È un compito, nudo\./g, "È solo un lavoro da fare."],
  [/Isolamento vuole dire responsabilità, nuda\./g, "In isolamento, tocca solo a te."],
  [/L'estate, nuda:/g, "L'estate senza fronzoli:"],
  [/Palestra vuota, il gesto nudo\./g, "Palestra vuota, solo il gesto."],
  [/il gesto nudo/g, "solo il gesto"],
  [/Il gesto, nudo,/g, "Il gesto,"],
  [/Il polso, nudo,/g, "Solo il polso,"],
  [/Luglio sul mestiere, nudo,/g, "Luglio di solo lavoro,"],
  [/Tregua nuda,/g, "Tregua semplice,"],
  [/Tregua nuda\./g, "Una tregua semplice."],
  [/La palestra, nuda,/g, "La palestra vuota,"],
  // data.ts round ids read like a placeholder in Italian log titles and choice lines (review 2026-12-06).
  // Kept last so the "Elim. <round> <score>" fixes above still see the stored id.
  [/\bSemifinali Est\/Ovest\b/g, "Semifinali di conference"],
  [/\bFinali Est\/Ovest\b/g, "Finali di conference"],
];

/**
 * "mestiere / nudo" rewrite (R3). Exact whole-line replacements of stored Italian lines that read
 * as unclear or awkward ("nudo"). Display-only, like IT_DISPLAY_FIXES: the engine keeps storing
 * the old wording, so saves, voice keys (anti-repetition), English catalog keys and golden hashes
 * stay byte-identical, and no version gate is needed. English renders are updated in the catalog.
 */
const IT_ROUTE_REWRITES: ReadonlyArray<readonly [string,string]> = [
  ["Tutto è partito da un campus universitario.", "La tua preparazione pre-draft era il percorso NCAA."],
  ["Il ragazzo cresciuto in Europa è arrivato più lontano di quanto molti immaginassero.", "La tua preparazione pre-draft era l'accademia europea."],
  ["Chi ha bruciato le tappe non ha mai smesso di correre.", "La tua preparazione pre-draft era la G League."],
  ["Sei arrivato dall'Europa. Si sente ancora, nel modo in cui leggi il campo.", "Il tuo percorso pre-draft era europeo. Il resto lo raccontano le stagioni."],
  ["Hai bruciato le tappe. Il grezzo, all'inizio, era il punto di forza e il rischio.", "Il tuo percorso pre-draft era la G League. La carriera si è costruita stagione per stagione."],
];

export const IT_LINE_REWRITES: ReadonlyArray<readonly [string, string]> = [
  ["Il mestiere cambia forma, non peso.", "Il ruolo cambia forma, non peso."],
  ["Tieni il mestiere, nudo", "Torni alle basi"],
  ["Ottobre, nudo, di nuovo", "Di nuovo ottobre, senza fronzoli"],
  ["Il palazzetto è vuoto. Restano le luci basse e i tuoi passi, nudi.", "Il palazzetto è vuoto. Restano le luci basse e l'eco dei tuoi passi."],
  ["Il mestiere, sentito da fuori, è un altro mestiere.", "Il basket, sentito da fuori, è un altro sport."],
  ["La palestra, nuda, di lunedì. Entri, e questo è già un mestiere.", "La palestra vuota, di lunedì. Entri, e questo è già lavoro."],
  ["Lasci correre la settimana. Il mestiere, nudo, basta.", "Lasci correre la settimana. Le basi bastano."],
  ["Niente copertine. Resta il lavoro, nudo, e tre modi di tenerlo.", "Niente copertine. Resta il lavoro quotidiano, e tre modi di tenerlo."],
  ["Niente fermo immagine. Il mestiere, nudo, vale più dell'anello in bacheca.", "Niente fermo immagine. Il lavoro di ogni giorno vale più dell'anello in bacheca."],
  ["La fame, nuda, sul possesso largo", "Pura fame, sul possesso largo"],
  ["Se arrivi fin qui da ragazzo, non restare educato. La fame, nuda, vale più del copione.", "Se arrivi fin qui da ragazzo, non restare educato. La fame pura vale più del copione."],
  ["L'ultimo possesso, nudo", "L'ultimo possesso, senza schemi"],
  ["L'isolamento è una responsabilità, nuda.", "In isolamento, tocca solo a te."],
  ["Luglio sul mestiere, nudo, già speso", "Luglio di solo lavoro, già speso"],
  ["L'estate, nuda: gli stessi tiri, lo stesso specchio, un polso che a settembre non è più una domanda.", "L'estate senza fronzoli: gli stessi tiri, lo stesso specchio, un polso che a settembre non è più una domanda."],
  ["Il gesto, nudo, ripetuto fino ad agosto", "Il gesto, ripetuto fino ad agosto"],
  ["Il polso, nudo, per tre settimane", "Solo il polso, per tre settimane"],
  ["Palestra vuota, il gesto nudo. A ottobre lo staff lo capisce dal polso.", "Palestra vuota, solo il gesto. A ottobre lo staff lo capisce dal polso."],
  ["Tregua nuda, già firmata", "Tregua semplice, già firmata"],
  ["Tregua nuda. Novembre ti trova in piedi, e questo basta.", "Una tregua semplice. Novembre ti trova in piedi, e questo basta."],
  ["Niente alibi di circolazione. Isolamento vuole dire responsabilità, nuda.", "Niente alibi di circolazione. In isolamento, tocca solo a te."],
  ["Il mestiere, nudo. Niente racconto che tenga il posto del lavoro.", "Solo il lavoro. Niente racconto che tenga il posto del campo."],
  ["La palestra, nuda, di lunedì", "La palestra vuota, di lunedì"],
  ["Il vuoto nel calendario non è un alibi. È un compito, nudo.", "Il vuoto nel calendario non è un alibi. È solo un lavoro da fare."],
  ["Il lutto, fatto mestiere.", "Trasformi l'eliminazione in lavoro."],
  ["Il lutto, fatto mestiere. I fotogrammi, riletti, tengono per l'inverno.", "Trasformi l'eliminazione in lavoro. I fotogrammi, riletti, tengono per l'inverno."],
  // Oct review P01-P03 (COPY-REVIEW-IT-EN-2026-10-13), still open on main: display only, stored text unchanged.
  ["Il primo tempo morto perso", "Il primo timeout per colpa tua"],
  ["Una gara da 40 punti, zero vittoria", "40 punti in una sconfitta"],
  ["Meno gioco in post, più transizione. I tifosi comprano le schiacciate.", "Meno gioco in post, più transizione. Le schiacciate vendono biglietti."],
  // The coach is on the sideline, not in the stands. Stored key stays, so saves and catalogs do not move.
  ["Non lo guardi. L'allenatore, dagli spalti, se ne accorge.", "Non lo guardi. L'allenatore, a bordo campo, se ne accorge."],
];
const IT_LINE_MAP: ReadonlyMap<string, string> = new Map(IT_LINE_REWRITES);

/**
 * Display-only rewrite of a stored playoffLineScore parenthetical (and leftover
 * catalog phrasing). If the line already names the opponent twice, the score
 * stays bare ("4-2"); otherwise the #165 phrasing is kept ("4-2 sui …" / "over the …").
 */
const PLAYOFF_TEAM_NAMES = [...NBA_TEAMS, ...EURO_TEAMS]
  .map((team) => team.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .sort((a, b) => b.length - a.length)
  .join("|");

export function rewritePlayoffScoreDisplay(text: string, lang: Lang): string {
  let out = text;
  const apply = (re: RegExp, kindOf: (score: string, kind?: string) => string, dest: Lang = lang) => {
    const src = out;
    out = src.replace(re, (_all: string, score: string, team: string, kindOrOffset: string | number) => {
      const kind = typeof kindOrOffset === "string" ? kindOrOffset : undefined;
      return formatPlayoffScoreLine(score, team, kindOf(score, kind), dest, src);
    });
  };
  apply(/(\d+-\d+)\s*\(noi–([^,]+), (serie|partita)\)/g, (_score, kind) => kind!);
  if (lang === "en") {
    apply(/(\d+-\d+)\s*\(us vs\. ([^,]+), (series|game)\)/g, (_score, kind) => kind!, "en");
    apply(new RegExp(`(\\d+-\\d+)\\s+against(?:\\s+the)?\\s+(${PLAYOFF_TEAM_NAMES})`, "g"), (score) => (Number(score.split("-")[0]) >= 3 ? "series" : "game"), "en");
  } else if (lang === "es") {
    apply(/(\d+-\d+)\s*\(nosotros–([^,]+), (serie|partido)\)/g, (_score, kind) => kind!, "es");
    apply(new RegExp(`(\\d+-\\d+)\\s+(?:contra|ante)(?:\\s+l[oa]s)?\\s+(${PLAYOFF_TEAM_NAMES})`, "g"), (score) => (Number(score.split("-")[0]) >= 3 ? "serie" : "partido"), "es");
  } else if (lang === "zh") {
    apply(/(\d+-\d+)（我们对([^，]+)，(?:serie|partita|系列赛|比赛)）/g, () => "serie", "zh");
    apply(new RegExp(`(\\d+-\\d+)，对(${PLAYOFF_TEAM_NAMES})`, "g"), (score) => (Number(score.split("-")[0]) >= 3 ? "serie" : "partita"), "zh");
  }
  return out;
}

/**
 * Post-translation tidy for English, Spanish and Chinese. Catalog keys stay the stored
 * Italian (including the old parenthetical score and "in sette, o meno"); only what the
 * player reads is cleaned. Official spelling: G League, not G-League.
 */
export function proseTidy(text: string, lang: Lang): string {
  let out = text.replace(/\bG-League\b/g, "G League");
  if (lang === "en") {
    out = out.replace(/(\d+-\d+)\s+in seven, or fewer/gi, "$1");
  } else if (lang === "es") {
    out = out.replace(/(\d+-\d+)\s+en siete, o menos/gi, "$1");
  } else if (lang === "zh") {
    out = out.replace(/(\d+-\d+)，七场或更少/g, "$1");
  }
  // Stored Italian parenthetical, or a catalog leftover, always finished here so articles and
  // "over/sui" for a won series apply in every language. Bare score if the line already names the opponent.
  return rewritePlayoffScoreDisplay(out, lang);
}

export function itDisplay(text: string): string {
  const face = awardDisplay(text, "it");
  if (face !== text) return face;
  const whole = IT_LINE_MAP.get(text);
  if (whole !== undefined) return whole;
  let out = text;
  // Stored team names are stable ids; articles belong to the Italian display only.
  for (const team of [...NBA_TEAMS,...EURO_TEAMS]) {
    const escaped=team.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    out=out.replace(new RegExp(`\\b(a|ad|da|con) ${escaped}\\b`,"gi"),(match, prep:string)=>{
      const key=prep.toLowerCase()==="ad"?"a":prep.toLowerCase() as "a"|"da"|"con";
      const phrase=italianTeamPreposition(team.name,key);
      return match[0]===match[0].toUpperCase()?phrase[0].toUpperCase()+phrase.slice(1):phrase;
    });
  }
  out = out.replace(/\bA Atlanta\b/g, "Ad Atlanta").replace(/\ba Atlanta\b/g, "ad Atlanta");
  out = out.replace(/(A|Ad) ([^,.]+), la piazza di \2 entra già caldo\./g, "$1 $2, il pubblico è già caldo.");
  out=out.replaceAll("Il gesto, a settembre, è un altro di un palmo.","Il gesto, a settembre, è cambiato di poco.")
    .replaceAll("Il ruolo, a settembre, è un altro di un palmo.","Il ruolo, a settembre, è leggermente cambiato.")
    .replaceAll("una uscita nuova","un'uscita nuova");
  for (const [from, to] of IT_ROUTE_REWRITES) out = out.replaceAll(from, to);
  for (const [re, to] of IT_DISPLAY_FIXES) out = typeof to === "string" ? out.replace(re, to) : out.replace(re, to);
  return rewritePlayoffScoreDisplay(out, "it");
}

/** Same round-id fix as IT_DISPLAY_FIXES, for short lines that take the reverse-catalog path. */
function itRoundIds(text: string): string {
  return text.replace(/\bSemifinali Est\/Ovest\b/g, "Semifinali di conference").replace(/\bFinali Est\/Ovest\b/g, "Finali di conference");
}

/** Stored narrative text -> text in `lang`. Unknown text comes back exactly as stored. */
export function nx(text: string | null | undefined, lang: Lang): string {
  if (!text) return text ?? "";
  // Exact award ids are stored in English. Italian has no catalog entry for them (the source
  // is already Italian, except these ids). Spanish and Chinese resolve the same ids in their catalogs.
  if (lang === "it") {
    const face = awardDisplay(text, "it");
    if (face !== text) return face;
  }
  if (lang === "es" || lang === "zh") return extraNx(text, lang);
  if (lang === "en") {
    const r = translateWith(enCatalog(), text, IT_PROSE);
    return r.ok ? proseTidy(agreeTeamsEn(r.text), "en") : proseTidy(text, "en");
  }
  // Italian prose is never sent through the reverse catalog; short English lines with no
  // give-away word ("No meeting. Just games.") still are, and only an exact full match changes them.
  if (lang === "it" && (EN_PROSE.test(text) || !IT_PROSE.test(text))) {
    const r = translateWith(itCatalog(), text, EN_PROSE);
    return r.ok ? itRoundIds(r.text) : itDisplay(text);
  }
  return lang === "it" ? itDisplay(text) : text;
}

/** Same as nx(), also telling whether every piece was resolved. Used by the coverage tests. */
export function nxCheck(text: string, lang: Lang): { text: string; ok: boolean } {
  if (lang === "es" || lang === "zh") {
    const r = translateWith(extraCatalog(lang), text, IT_PROSE);
    const tidied = proseTidy(r.text, lang);
    return lang === "zh" ? { ...r, text: zhTidy(tidied) } : { ...r, text: tidied };
  }
  if (lang === "en") {
    const r = translateWith(enCatalog(), text, IT_PROSE);
    return { ...r, text: proseTidy(agreeTeamsEn(r.text), "en") };
  }
  return translateWith(itCatalog(), text, EN_PROSE);
}

/**
 * Coverage of the language's own catalog (no English fallback). `ok` is true only when every
 * fragment of the text has a Spanish/Chinese entry (or is a proper name). Used by the tests.
 */
export function nxOwn(text: string, lang: Extra): { text: string; ok: boolean } {
  const r = translateWith(ownCatalog(lang), text, IT_PROSE);
  return lang === "zh" ? { ...r, text: zhTidy(r.text) } : r;
}
