/**
 * Career threads (2.24.1+). A choice does not only apply its Fx. It leaves a signed stance
 * (body, staff trust, craft, locker room, spotlight, loyalty) that later seasons still read.
 *
 * No new RNG draws. 2.24.0-beta careers have no `threads` field and never enter this file's
 * effects, so their replays stay bit-identical. Magnitudes are capped: a pattern can move
 * minutes, risk and which quiet story appears; it cannot buy an overall.
 */
import type { AttrKey, DraftCard, Fx, HiddenKey, PlayerState } from "./types";
import { versionAtLeast } from "./tuning";

/** First engine whose new careers keep this stance. Older careers never read it. */
export const THREADS_SINCE = "2.24.1";

export const THREAD_CAP = 8;
const STEP = 1.35;
/** A stance quieter than this does not echo and does not move the body or the staff. */
const LOUD = 1.05;

export interface CareerThreads {
  v: 1;
  body: number;
  trust: number;
  craft: number;
  room: number;
  spotlight: number;
  loyalty: number;
  /** Draft and summer leans. Style, not a second overall. */
  lean: Partial<Record<AttrKey, number>>;
  lastEcho?: string;
  /** Season already settled. A reload must not apply the echo twice. */
  settled?: number;
}

type Axis = "body" | "trust" | "craft" | "room" | "spotlight" | "loyalty";

const AXES: Axis[] = ["body", "trust", "craft", "room", "spotlight", "loyalty"];

export function newThreads(): CareerThreads {
  return { v: 1, body: 0, trust: 0, craft: 0, room: 0, spotlight: 0, loyalty: 0, lean: {} };
}

function finite(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

export function validThreads(m: unknown): m is CareerThreads {
  if (!m || typeof m !== "object") return false;
  const r = m as CareerThreads;
  return r.v === 1 && AXES.every((k) => finite(r[k])) && !!r.lean && typeof r.lean === "object";
}

export function usesThreads(s: { engineVersion?: string }): boolean {
  // 2.25+ stays on the package that was already measured. The live game is 2.24.1.
  return versionAtLeast(s.engineVersion, THREADS_SINCE) && !versionAtLeast(s.engineVersion, "2.25.0");
}

/** Create the sheet on a new threaded career, drop a stale one on an older career. */
export function ensureThreads(s: PlayerState) {
  if (!usesThreads(s)) {
    delete s.threads;
    return;
  }
  if (!validThreads(s.threads)) s.threads = newThreads();
}

export function threadsOf(s: PlayerState): CareerThreads | null {
  if (!usesThreads(s) || !validThreads(s.threads)) return null;
  return s.threads;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function round2(v: number) {
  return Math.round(v * 100) / 100;
}

function add(cur: number, d: number) {
  if (!d) return cur;
  return round2(clamp(cur + clamp(d, -STEP, STEP), -THREAD_CAP, THREAD_CAP));
}

function leanAdd(t: CareerThreads, key: AttrKey, d: number) {
  if (!d) return;
  t.lean[key] = round2(clamp((t.lean[key] ?? 0) + d, -3, 3));
}

/** Mechanical read of a story choice. From the Fx numbers, never from the label. */
export function depositChoice(s: PlayerState, fx: Fx) {
  const t = threadsOf(s);
  if (!t) return;
  const h = fx.hidden ?? {};
  t.body = add(t.body, -(fx.injuryRisk ?? 0) * 0.2 - (fx.injuryDrag ?? 0) * 0.25 + (h.durability ?? 0) * 0.12);
  t.trust = add(t.trust, (fx.coachTrust ?? 0) * 0.22);
  t.craft = add(t.craft, (fx.development ?? 0) * 1.1 + (h.workEthic ?? 0) * 0.12 + (h.consistency ?? 0) * 0.08);
  t.room = add(t.room, (h.chemistry ?? 0) * 0.16 - (h.ego ?? 0) * 0.1 + (fx.attrs?.passing ?? 0) * 0.2);
  t.spotlight = add(t.spotlight, (fx.publicImage ?? 0) * 0.18 + Math.max(0, h.ego ?? 0) * 0.12);
  const trust = fx.coachTrust ?? 0;
  if (trust <= -3) t.loyalty = add(t.loyalty, -0.7);
  else if (trust >= 3 && (h.chemistry ?? 0) > 0) t.loyalty = add(t.loyalty, 0.45);
}

export function depositDraft(s: PlayerState, card: DraftCard) {
  const t = threadsOf(s);
  if (!t) return;
  leanAdd(t, card.primary.key, card.primary.delta * 0.35);
  for (const sec of card.secondary) leanAdd(t, sec.key, sec.delta * 0.2);
  const h = card.hidden ?? {};
  t.craft = add(t.craft, (h.workEthic ?? 0) * 0.08 + (h.consistency ?? 0) * 0.05);
  t.body = add(t.body, (h.durability ?? 0) * 0.08);
  t.spotlight = add(t.spotlight, (h.ego ?? 0) * 0.06 + (h.mediaSavvy ?? 0) * 0.05);
  t.room = add(t.room, (h.chemistry ?? 0) * 0.08);
}

/** The pre-draft path is a decision. It tilts the first seasons; it does not set the ceiling. */
export function depositPath(s: PlayerState, path: string) {
  const t = threadsOf(s);
  if (!t) return;
  if (path === "NCAA") {
    t.trust = add(t.trust, 1.05);
    t.craft = add(t.craft, 0.55);
    t.loyalty = add(t.loyalty, 0.4);
  } else if (path === "Europa") {
    t.craft = add(t.craft, 1.05);
    t.room = add(t.room, 0.7);
    t.trust = add(t.trust, 0.45);
  } else {
    t.body = add(t.body, -0.85);
    t.spotlight = add(t.spotlight, 0.55);
    t.craft = add(t.craft, 0.35);
  }
}

export function depositOffseason(
  s: PlayerState,
  focus: { injury: number; development: number; hidden?: Partial<Record<HiddenKey, number>>; gains: { key: AttrKey; base: number }[] },
) {
  const t = threadsOf(s);
  if (!t) return;
  const h = focus.hidden ?? {};
  t.body = add(t.body, -focus.injury * 0.1 + (h.durability ?? 0) * 0.1);
  t.craft = add(t.craft, focus.development * 0.8 + (h.workEthic ?? 0) * 0.1);
  t.room = add(t.room, (h.chemistry ?? 0) * 0.1);
  for (const g of focus.gains) leanAdd(t, g.key, g.base * 0.15);
}

/** A move spends loyalty. Refusing one banks it. */
export function depositTrade(s: PlayerState) {
  const t = threadsOf(s);
  if (!t) return;
  t.loyalty = add(t.loyalty, t.loyalty > 0.4 ? -1.3 : -0.7);
  t.room = add(t.room, -0.8);
  t.trust = round2(clamp(t.trust * 0.4, -THREAD_CAP, THREAD_CAP));
}

export function depositLoyaltyStay(s: PlayerState) {
  const t = threadsOf(s);
  if (!t) return;
  t.loyalty = add(t.loyalty, 1.1);
  t.trust = add(t.trust, 0.4);
  t.room = add(t.room, 0.35);
}

export function depositRetirement(s: PlayerState, playOn: boolean) {
  const t = threadsOf(s);
  if (!t || !playOn) return;
  t.body = add(t.body, -0.7);
  t.craft = add(t.craft, 0.4);
}

/** A contract is a decision: stay, chase a ring, take the money, or prove it again. */
export function depositOffer(s: PlayerState, kind: string) {
  const t = threadsOf(s);
  if (!t) return;
  if (kind === "extension") {
    t.loyalty = add(t.loyalty, 0.9);
    t.trust = add(t.trust, 0.4);
    t.room = add(t.room, 0.25);
    return;
  }
  if (kind === "ring") {
    t.loyalty = add(t.loyalty, -0.35);
    t.spotlight = add(t.spotlight, 0.4);
    t.room = add(t.room, 0.2);
    return;
  }
  if (kind === "max") {
    t.spotlight = add(t.spotlight, 0.75);
    t.loyalty = add(t.loyalty, -0.65);
    t.room = add(t.room, -0.3);
    return;
  }
  if (kind === "euro") {
    t.spotlight = add(t.spotlight, 0.35);
    t.loyalty = add(t.loyalty, -0.45);
    return;
  }
  if (kind === "prove") {
    t.craft = add(t.craft, 0.4);
    t.spotlight = add(t.spotlight, 0.2);
    return;
  }
  t.room = add(t.room, 0.2);
  t.trust = add(t.trust, 0.15);
}

/** Added to the trade offer chance. Negative loyalty (you asked out) raises it, at most about five points. */
export function threadTradePush(s: PlayerState): number {
  const t = threadsOf(s);
  if (!t) return 0;
  return clamp(-t.loyalty, -THREAD_CAP, THREAD_CAP) * 0.006;
}

export interface ThreadMods {
  min: number;
  usage: number;
  miss: number;
}

/** Season box. At the cap, minutes move a few percent and missed games move by a fraction. */
export function threadMods(s: PlayerState): ThreadMods {
  const t = threadsOf(s);
  if (!t) return { min: 1, usage: 1, miss: 0 };
  const trust = clamp(t.trust, -THREAD_CAP, THREAD_CAP);
  const room = clamp(t.room, -THREAD_CAP, THREAD_CAP);
  const spot = clamp(t.spotlight, -THREAD_CAP, THREAD_CAP);
  const body = clamp(t.body, -THREAD_CAP, THREAD_CAP);
  const leanShot = clamp((t.lean.shooting ?? 0) - (t.lean.passing ?? 0) * 0.5, -2, 2);
  return {
    min: 1 + trust * 0.004 + room * 0.0025,
    usage: 1 + spot * 0.006 - room * 0.0025 + leanShot * 0.008,
    miss: -body * 0.045,
  };
}

/** When no louder signal exists, the loudest stance names the kind of decision. */
export function threadStoryBias(s: PlayerState): "corpo" | "panchina" | "contratto" | "caldo" | "anni" | "spogliatoio" | "mestiere" | "porta" | null {
  const t = threadsOf(s);
  if (!t) return null;
  let top: Axis | null = null;
  let mag = 0;
  for (const k of AXES) {
    const a = Math.abs(t[k]);
    if (a > mag) {
      mag = a;
      top = k;
    }
  }
  if (!top || mag < 2) return null;
  const v = t[top];
  if (top === "body") return s.age >= 33 ? "anni" : "corpo";
  if (top === "trust" && v <= -2) return "panchina";
  if (top === "spotlight" && v >= 2 && s.form >= 1) return "caldo";
  if (top === "loyalty" && v <= -2 && (s.contract?.yearsRemaining ?? 9) <= 1) return "contratto";
  if (top === "room") return "spogliatoio";
  if (top === "craft") return "mestiere";
  if (top === "loyalty") return "porta";
  return null;
}

/** Small tilt on the story pool. Close calls follow the path; a clear story still wins. */
export function threadContextNudges(s: PlayerState, tags: readonly string[]): { k: number; why: string }[] {
  const t = threadsOf(s);
  if (!t) return [];
  const out: { k: number; why: string }[] = [];
  const push = (cond: boolean, k: number, why: string) => {
    if (cond) out.push({ k, why });
  };
  push(tags.includes("injury") && t.body <= -1.5, 1.08, "thread-body");
  push(tags.includes("injury") && t.body >= 1.5, 0.94, "thread-body-care");
  push(tags.includes("coach") && t.trust <= -1.5, 1.08, "thread-trust-low");
  push(tags.includes("coach") && t.trust >= 2, 0.94, "thread-trust-high");
  push(tags.includes("ego") && t.spotlight >= 1.5, 1.08, "thread-spotlight");
  push(tags.includes("locker") && t.room <= -1.5, 1.08, "thread-room");
  push(tags.includes("work") && t.craft >= 1.5, 1.06, "thread-craft");
  push(tags.includes("contract") && t.loyalty <= -1.5, 1.08, "thread-loyalty");
  return out;
}

/** Italian source. English, Spanish and Chinese live in the narrative catalogs. */
const ECHO: Record<string, string> = {
  "body+": "Il corpo che hai protetto ti lascia più serate in campo.",
  "body-": "Il corpo che hai forzato chiede qualche notte in meno.",
  "trust+": "Lo staff ti cerca perché hai tenuto la linea, non solo i numeri.",
  "trust-": "Lo staff ti tiene a distanza: le scelte di prima pesano ancora.",
  "craft+": "Il lavoro ripetuto, lontano dai riflettori, si vede nel gesto.",
  "craft-": "Hai cercato il risultato subito. Il gesto, sotto, è rimasto indietro.",
  "room+": "Il gruppo gioca più largo quando il pallone non resta solo tuo.",
  "room-": "Il pallone passa da te. Qualcuno nello spogliatoio fa un passo indietro.",
  "spotlight+": "La città ti guarda ancora per quello che hai detto, non solo per i punti.",
  "spotlight-": "Stai fuori dai titoli. Lo staff, in compenso, sa dove trovarti.",
  "loyalty+": "Restare ha un prezzo, e anche un credito, in questo spogliatoio.",
  "loyalty-": "Hai chiesto un'altra porta. Il mercato, prima o poi, ascolta.",
};

function loudest(t: CareerThreads): { key: string; axis: Axis } | null {
  let top: Axis | null = null;
  let mag = 0;
  for (const k of AXES) {
    const a = Math.abs(t[k]);
    if (a > mag) {
      mag = a;
      top = k;
    }
  }
  if (!top || mag < LOUD) return null;
  return { axis: top, key: `${top}${t[top] >= 0 ? "+" : "-"}` };
}

/**
 * One lingering consequence at the start of the season, then the stance fades.
 * Direct field writes. They do not pass through applyFx, so they do not buy overall.
 * Craft can nudge the development rate by a fraction. The same season settles once.
 */
export function settleThreads(s: PlayerState, n = s.season): string {
  const t = threadsOf(s);
  if (!t || t.settled === n) return "";
  t.settled = n;
  const u = (v: number) => clamp(v, -THREAD_CAP, THREAD_CAP) / THREAD_CAP;
  if (Math.abs(t.body) >= LOUD) {
    s.injuryRisk = clamp(s.injuryRisk - u(t.body) * 1.2, 0, 100);
    if (t.body < 0) s.form = clamp(s.form + 0.06, -12, 12);
  }
  if (Math.abs(t.trust) >= LOUD) s.coachTrust = clamp(s.coachTrust + u(t.trust) * 0.8, 0, 100);
  if (t.craft >= LOUD) s.development = round2(clamp(s.development + u(t.craft) * 0.15, -8, 16));
  if (Math.abs(t.room) >= LOUD) s.hidden.chemistry = clamp(s.hidden.chemistry + u(t.room) * 0.8, 0, 100);
  if (Math.abs(t.spotlight) >= LOUD) s.publicImage = clamp(s.publicImage + u(t.spotlight) * 0.7, 0, 100);
  if (t.loyalty >= LOUD && s.yearsOnTeam >= 1) s.coachTrust = clamp(s.coachTrust + 0.25, 0, 100);
  if (t.loyalty <= -LOUD) s.morale = clamp(s.morale - 0.3, 0, 100);
  const hit = loudest(t);
  let note = "";
  if (hit && hit.key !== t.lastEcho) {
    note = ECHO[hit.key] ?? "";
    if (note) t.lastEcho = hit.key;
  }
  for (const k of AXES) t[k] = round2(t[k] * 0.82);
  for (const k of Object.keys(t.lean) as AttrKey[]) {
    const next = round2((t.lean[k] ?? 0) * 0.88);
    if (Math.abs(next) < 0.05) delete t.lean[k];
    else t.lean[k] = next;
  }
  return note;
}
