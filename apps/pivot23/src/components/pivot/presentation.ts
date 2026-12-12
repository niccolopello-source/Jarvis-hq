import { EURO_ROUNDS, NBA_ROUNDS } from "../../lib/pivot/data";
import { byLang, type Lang } from "../../lib/pivot/i18n";
import { attrLabel, seasonCountZh } from "../../lib/pivot/labels";
import type { AttrKey, Fx, PlayerState } from "../../lib/pivot/types";

/** First simulated season is shown as this calendar year. Display only. */
export const UI_SEASON_ORIGIN = 2026;

/** Full-opacity time before a consequence chip starts to fade. */
export const DELTA_READABLE_MS = 1200;
export const DELTA_FADE_MS = 400;

const LOCALES: Record<Lang, string> = {
  it: "it-IT",
  en: "en-US",
  es: "es-ES",
  zh: "zh-CN",
};

/**
 * Calendar label for a simulated season index.
 * Index 1 is the opening season. Values below 1 stay on that opening season.
 */
export function getSeasonDisplayLabel(simulatedSeasonIndex: number): string {
  const raw = Number.isFinite(simulatedSeasonIndex) ? Math.floor(simulatedSeasonIndex) : 1;
  const season = Math.max(1, raw);
  const year = UI_SEASON_ORIGIN + season - 1;
  const end = String((year + 1) % 100).padStart(2, "0");
  return `${year}-${end}`;
}

export function calendarLabel(season: number): string {
  return getSeasonDisplayLabel(season);
}

export function consequenceSchedule(now = 0) {
  return {
    fadeStartsAt: now + DELTA_READABLE_MS,
    removeAt: now + DELTA_READABLE_MS + DELTA_FADE_MS,
  };
}

/** Championship rounds only. Matched by exact supported round value, not by substring. */
export const NBA_FINALS_LABEL = NBA_ROUNDS.find((label) => label === "Finali NBA") ?? "";
export const EUROLEAGUE_FINALS_LABEL = EURO_ROUNDS.find((label) => label === "Finale Eurolega") ?? "";

export function isGenuineFinalsRound(label: string): boolean {
  return label.length > 0 && (label === NBA_FINALS_LABEL || label === EUROLEAGUE_FINALS_LABEL);
}

/** Finals and MVP surfaces only. Not a rarity model. */
export function isHighStakesPresentation(input: { roundLabel?: string; title?: string; awards?: string[] }): boolean {
  if (input.roundLabel && isGenuineFinalsRound(input.roundLabel)) return true;
  if (mentionsMvp(input.title ?? "")) return true;
  return (input.awards ?? []).some((award) => mentionsMvp(award));
}

function mentionsMvp(value: string) {
  return value === "MVP" || value === "FMVP" || /\bMVP\b/i.test(value);
}

export function seasonCountLabel(count: number, lang: Lang = "it"): string {
  const n = Math.max(0, Math.round(count));
  if (lang === "zh") return seasonCountZh(n);
  const word = lang === "en"
    ? (n === 1 ? "season" : "seasons")
    : lang === "es"
      ? (n === 1 ? "temporada" : "temporadas")
      : (n === 1 ? "stagione" : "stagioni");
  return `${n} ${word}`;
}

export function formatCareerTotal(value: number, lang: Lang): string {
  const locale = LOCALES[lang] ?? LOCALES.it;
  const rounded = Math.round(value);
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  if (format.format(1000) !== "1000") return format.format(rounded);
  const separator = lang === "en" || lang === "zh" ? "," : ".";
  const sign = rounded < 0 ? "-" : "";
  const digits = String(Math.abs(rounded));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

function pushChip(chips: string[], delta: number, label: string) {
  const shown = Math.round(delta);
  if (!shown) return;
  chips.push(`${shown > 0 ? "+" : ""}${shown} ${label}`);
}

/** Public consequence chips. Hidden ratings and formulas stay off the card. */
export function chipsFromFx(fx: Pick<Fx, "attrs" | "morale">, labels: Record<AttrKey, string>): string[] {
  const chips: string[] = [];
  if (fx.attrs) {
    for (const key of Object.keys(labels) as AttrKey[]) {
      const delta = fx.attrs[key];
      if (delta) pushChip(chips, delta, labels[key]);
    }
  }
  if (fx.morale) pushChip(chips, fx.morale, "Morale");
  return chips.slice(0, 3);
}

export type ImpactField =
  | "morale"
  | "coachTrust"
  | "development"
  | "injuryRisk"
  | "publicImage"
  | "form"
  | "rivalry"
  | "games"
  | "injuryDrag";

export interface ImpactChip {
  key: ImpactField | `attr:${AttrKey}`;
  /** Signed display of the real Fx number. Not a rescaled score. */
  value: string;
  tone: "up" | "down";
}

const IMPACT_ORDER: { key: ImpactField; field: keyof Fx; bad?: boolean; soft?: boolean }[] = [
  { key: "morale", field: "morale" },
  { key: "coachTrust", field: "coachTrust" },
  { key: "development", field: "development", soft: true },
  { key: "injuryRisk", field: "injuryRisk", bad: true },
  { key: "publicImage", field: "publicImage" },
  { key: "games", field: "gamesPenalty", bad: true },
  { key: "injuryDrag", field: "injuryDrag", bad: true },
  { key: "form", field: "form", soft: true },
  { key: "rivalry", field: "rivalry" },
];

const ATTR_ORDER: AttrKey[] = ["shooting", "handle", "passing", "defense", "rebounding", "athleticism", "strength", "iq"];

const IMPACT_NAME: Record<ImpactField, { it: string; en: string; es: string; zh: string }> = {
  morale: { it: "Morale", en: "Morale", es: "Moral", zh: "士气" },
  coachTrust: { it: "Fiducia", en: "Trust", es: "Confianza", zh: "信任" },
  development: { it: "Sviluppo", en: "Growth", es: "Desarrollo", zh: "成长" },
  injuryRisk: { it: "Rischio", en: "Risk", es: "Riesgo", zh: "风险" },
  publicImage: { it: "Immagine", en: "Image", es: "Imagen", zh: "形象" },
  form: { it: "Forma", en: "Form", es: "Forma", zh: "状态" },
  rivalry: { it: "Rivalità", en: "Rivalry", es: "Rivalidad", zh: "宿敌" },
  games: { it: "Partite", en: "Games", es: "Partidos", zh: "缺席" },
  injuryDrag: { it: "Infortunio", en: "Injury", es: "Lesión", zh: "伤病" },
};

function formatWhole(n: number): string | null {
  if (!Number.isFinite(n)) return null;
  const shown = Math.round(n);
  if (!shown) return null;
  return `${shown > 0 ? "+" : "-"}${Math.abs(shown)}`;
}

/** Fractional levers (growth, form) stay visible below one point. Anything under 0.2 is noise. */
function formatSoft(n: number): string | null {
  if (!Number.isFinite(n) || Math.abs(n) < 0.2) return null;
  const shown = Math.round(n * 10) / 10;
  if (!shown) return null;
  const abs = Math.abs(shown);
  const digits = Number.isInteger(shown) ? String(abs) : abs.toFixed(1);
  return `${shown > 0 ? "+" : "-"}${digits}`;
}

/**
 * Public preview of an Fx the choice already returns. Hidden ratings stay off the card.
 * At most four chips, in a fixed order, so a loud attribute cannot hide trust or risk.
 * Numbers are the engine's own deltas: nothing here is scaled up.
 */
export function impactFromFx(fx: Partial<Fx> | null | undefined): ImpactChip[] {
  if (!fx) return [];
  const out: ImpactChip[] = [];
  for (const row of IMPACT_ORDER) {
    const raw = fx[row.field];
    if (typeof raw !== "number") continue;
    const value = row.soft ? formatSoft(raw) : formatWhole(raw);
    if (!value) continue;
    const helpful = row.bad ? raw < 0 : raw > 0;
    out.push({ key: row.key, value, tone: helpful ? "up" : "down" });
    if (out.length >= 4) return out;
  }
  if (fx.attrs) {
    for (const key of ATTR_ORDER) {
      const raw = fx.attrs[key];
      if (typeof raw !== "number") continue;
      const value = formatWhole(raw);
      if (!value) continue;
      out.push({ key: `attr:${key}`, value, tone: raw > 0 ? "up" : "down" });
      if (out.length >= 4) break;
    }
  }
  return out;
}

export function impactCaption(lang: Lang): string {
  return byLang(lang, {
    it: "Impatto previsto",
    en: "Expected impact",
    es: "Impacto previsto",
    zh: "预计影响",
  });
}

export function impactChipLabel(chip: ImpactChip, lang: Lang): string {
  const name = chip.key.startsWith("attr:")
    ? attrLabel(chip.key.slice(5) as AttrKey, lang)
    : byLang(lang, IMPACT_NAME[chip.key as ImpactField]);
  return `${name} ${chip.value}`;
}

export function chipsFromSnapshot(
  before: Pick<PlayerState, "attrs" | "morale" | "overall">,
  after: Pick<PlayerState, "attrs" | "morale" | "overall">,
  labels: Record<AttrKey, string>,
): string[] {
  const chips: string[] = [];
  for (const key of Object.keys(labels) as AttrKey[]) {
    pushChip(chips, after.attrs[key] - before.attrs[key], labels[key]);
  }
  pushChip(chips, after.morale - before.morale, "Morale");
  if (!chips.length) pushChip(chips, after.overall - before.overall, "Overall");
  return chips.slice(0, 3);
}

/** Closes a fragment that may be a bare label ("Tre settimane di mestiere, già fatte") with a full stop. */
export function endSentence(text: string): string {
  const t = text.trim();
  return !t || /[.!?…:]$/.test(t) ? t : `${t}.`;
}

/**
 * Joins narrative fragments without doubled punctuation ("è tuo.. Overall"), stray spaces
 * before punctuation, or double spaces. Ellipses ("…" or "...") are kept.
 */
export function tidyText(text: string): string {
  return text
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/([!?…])\.(?!\.)/g, "$1")
    .replace(/(^|[^.])\.\.(?!\.)/g, "$1.")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Longest career name the setup accepts (was 20 until 12 Oct 2026). Older saves with shorter names load unchanged. */
export const CAREER_NAME_MAX = 32;

/** Name used for a new career: trimmed, inner whitespace collapsed, capped at CAREER_NAME_MAX, "Il Rookie" when empty. */
export function careerName(raw: string): string {
  const clean = raw.replace(/\s+/g, " ").trim();
  return Array.from(clean).slice(0, CAREER_NAME_MAX).join("").trim() || "Il Rookie";
}
