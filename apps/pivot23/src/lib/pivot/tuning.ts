import type { DifficultyId } from "./types";
/**
 * Balance experiments (see docs/pivot23-balance-experiments.md). D-11 (seeded story windows)
 * and D-23 (DPOY streak fatigue) are ON for careers created by engine BALANCE_SINCE or later,
 * pending Pello's final approval. Careers created earlier keep the rules they started with
 * (LEGACY_RULES), so a running save does not change its story calendar or DPOY odds.
 * The other experiments keep the shipped rule; only the offline comparison script changes them.
 *
 * None of these alternatives draws from the RNG stream on its own; seeded variations use
 * seedHash(), so a fixed seed stays deterministic under every setting.
 */
export const TUNING = {
  /** D-11: seasons of the scripted stories. fixed = 1/6/8/10 (rule before 2.12.0). */
  scriptWindows: "seeded" as "fixed" | "seeded" | "seeded-wide",
  /** D-10: when low minutes or injuries end a career. */
  retirement: "current" as "current" | "graded" | "path",
  /** D-08 option B (proposal, OFF: turn on with bust = "choices-b"): for careers from engine BUST_B81_SINCE (2.18.0), a career whose choices and training lag
   *  behind the typical path realises less of its potential. Downside only: choices above the
   *  reference never add. Reference points are the median imprint/development of pot >= 80 careers
   *  at their apex (G4 sample: choiceOvr 4.07, development 6.5). */
  bustB81: { choiceRef: 4.0, choiceK: 0.12, devRef: 6.0, devK: 0.04 },
  /** A2 (proposal): from engine RETIRE_SINCE, a serious injury can end a career before 33.
   *  Bars by summer age (the last season played is one year younger): heavier drag ends earlier.
   *  From 33 the shipped rule (2.5) applies unchanged. */
  injuryRetireBars: { 30: 5.0, 31: 3.6, 32: 3.2 } as Readonly<Record<number, number>>,
  /** P1-INJ recalibration (careers from RULES_INJURY_SINCE, 2.19.0), per difficulty: load-based injuries
   *  spread the drag differently, so the A2 bars above let only ~190/1000 careers close at 29-32 (2.18: 336).
   *  These bars replace them for 2.19+ careers only. Owner targets (Pello, 2026-10-13), last season at 29-32
   *  per 1000 careers: Esordio <= 20; Pro, All-Star, Leggenda 300-340. A key 33 overrides the shipped 2.5 bar. */
  injuryRetireBars219: {
    // Esordio keeps the A2 bars and lifts the summer-33 bar (shipped 2.5) so load injuries do not
    // close Esordio careers at 32 (owner target: <= 20/1000 at 29-32).
    esordio: { 30: 5.0, 31: 3.6, 32: 3.2, 33: 3.5 },
    pro: { 30: 3.6, 31: 2.8, 32: 1.9 },
    allstar: { 30: 3.6, 31: 2.0, 32: 1.7 },
    // Leggenda is at saturation: lower bars no longer add 29-32 exits.
    leggenda: { 30: 3.6, 31: 2.0, 32: 1.0 },
  } as Readonly<Record<DifficultyId, Readonly<Record<number, number>>>>,
  /** Leggenda early exits (careers from LEGEND_RETIRE_SINCE, 2.20.0), Leggenda only. On 2.19 the injury bars
   *  are saturated for Leggenda: every career still playing at 29-32 carries injuryDrag 0, so no injury bar
   *  can add exits (280/1000 on seeds 900000-900999, 319/1000 on the stats-test seeds 91000+13i; owner
   *  target 300-340). A fading role closes the career instead: it ends when the minutes per game of the last
   *  season are at or below the bar for the age checked. The check runs after the season (age = last season)
   *  and again after the summer ageing (age = last season + 1), like the injury bars; in practice keys 31 and
   *  32 close careers at 31 and 32. Calibrated on both seed sets pooled (2000 careers), aiming at the middle
   *  of the band. Only ages below 33: from 33 the shipped 11.5 minutes bar applies unchanged. */
  minutesRetireBars220: {
    leggenda: { 31: 13.1, 32: 11.9 },
  } as Readonly<Partial<Record<DifficultyId, Readonly<Record<number, number>>>>>,
  /** Option A1 (Pello, 21 Oct 2026): injury bars for careers created on 2.22.0+ (A1_BARS_SINCE; was 2.21 before 2.21.0-beta shipped without them), with OVR
   *  balance and procedural depth on. Same as injuryRetireBars219 except the age-32 bar: Pro 1.9 -> 1.8,
   *  All-Star 1.7 -> 1.8. Keeps last season at 29-32 in the owner bands (report options-221.md). */
  /** Option A "minimum scar" (Pello, 22 Oct 2026), careers created on 2.22.0+ only (A1_BARS_SINCE): every injury card leaves
   *  at least this injuryDrag (before the severity scale), whatever the answer, so always choosing the prudent
   *  path no longer erases early exits. Esordio 0 (owner target <= 20/1000). The 2.22 bars below compensate. */
  injuryScar221: { esordio: 0, pro: 1.2, allstar: 1.2, leggenda: 1.2 } as Readonly<Record<DifficultyId, number>>,
  injuryRetireBars221: {
    esordio: { 30: 5.0, 31: 3.6, 32: 3.2, 33: 3.5 },
    // Option A (22 Oct 2026): A1 bars raised to compensate the minimum scar (Pro x1.25, All-Star x1.45, Leggenda x2.8).
    pro: { 30: 4.5, 31: 3.5, 32: 2.25 },
    allstar: { 30: 5.22, 31: 2.9, 32: 2.61 },
    leggenda: { 30: 10.08, 31: 5.6, 32: 2.8 },
  } as Readonly<Record<DifficultyId, Readonly<Record<number, number>>>>,
  /** D-08 option B, on for careers from BUST_SINCE. High ceilings only. Downside only. */
  bustB: { potFloor: 86, choiceRef: 5.0, choiceSlope: 0.04, choiceK: 0.1, devRef: 7, devK: 0.012, cap: 0.1 },
  /** D-08 option B stays off. The high-ceiling drag is in the code; turning it on
   *  (`bust: "choices-b"`) did not create pot≥86 busts and cut award counts. */
  bust: "current" as "current" | "choices" | "events" | "choices-b",
  /** D-09: title spread across simulated worlds. */
  world: "regress" as "current" | "jitter" | "regress",
  /** D-23: DPOY voter fatigue. current = 5.5% per DPOY won, capped at 22% (rule before 2.12.0). */
  dpoyFatigue: "streak" as "current" | "steeper" | "streak",
  /** D-23 streak: fatigue per consecutive DPOY and its cap. Step 0.16 for careers from 2.13.0
   *  (keeps DPOY totals within ~1% of the pre-2.12 rule, max streak <= 5); 0.12 before. */
  dpoyStreakStep: 0.16,
  dpoyStreakCap: 0.36,
  /** Games needed to win the player DPOY, per competition. Only the NBA awards a player DPOY;
   *  58 is the existing rule (full availability weight at 65, see nbaDpoyScore). */
  dpoyMinGames: { NBA: 58 } as Readonly<Record<string, number>>,
  /** STATS -> OVR (Pello, 25 Oct 2026), careers created on 2.23.0+ only (STATS_OVR_SINCE). The OVR is read from the
   *  attributes: ovr = start + k * (weighted role skill - weighted skill at creation). Natural growth and ageing are a
   *  yearly attribute budget (the age curve), every choice/event pulse lands on the attributes, start OVR 50.
   *  lambda = share of the OVR taken from the attributes (1 = option B, pure; 0.5 = option A, hybrid).
   *  Report: docs/pivot23/STATS-OVR-REBALANCE.md. */
  statsOvr: {
    start: 50,
    lambda: 0.5,
    k: 1.4,
    pulseToAttrs: 0.3,
    twilightFloorK: 0.74,
    twilightFloorMin: 52,
    twilightFloorMax: 72,
    draftStockRef: 62,
    catchUpMax: 1.5,
    peakShift: -8,
    /** 2.23 CPU rookie class: OVR lift on top of the lottery lift, so the class debuts at the player's ~60. */
    cpuRookieLift: 1.5,
    /** 2.23 end-of-career lever: multiplier on the injury retirement bars at ages 29-33 (per difficulty, 1 = 2.22 bar).
     *  Higher bar = fewer early exits. Deterministic threshold, consumes no randomness. */
    retireBarScale: { esordio: 1, pro: 1.04, allstar: 1.08, leggenda: 1.12 } as Record<DifficultyId, number | Readonly<Record<number, number>>>,
    /** 2.23: OVR at which the minutes formula gives its base share (2.22 rule: 60). 2.23 careers sit ~2 OVR higher
     *  through the prime, so the same OVR buys fewer minutes. Deterministic, no RNG. */
    minutesRef: 62,
    /** 2.23: MVP score cost per career MVP beyond mvpCareerFree (caps runaway MVP careers on Esordio). */
    mvpCareerFree: 2,
    mvpCareerCost: 4,
    /** Injury drags cluster just under one bar (Pro 32, All-Star/Leggenda 33), so a uniform scale jumps from ~350 to ~292 early exits.
     *  This share of careers (picked by seedHash, no RNG) gets the split scale at that age instead. */
    retireBarSplit: { pro: { age: 32, scale: 1.12, share: 0.25 }, allstar: { age: 33, scale: 1.04, share: 0.5 }, leggenda: { age: 33, scale: 1.18, share: 0.5 } } as Partial<Record<DifficultyId, { age: number; scale: number; share: number }>>,
  },
  /** 2.24.0+ only (OVR_CURVE_SINCE): career-shape levers. Older careers never read these. Deterministic (seedHash), no RNG. */
  ovrCurve: {
    /** (1) Post-apex yearly decline base by age (OVR points), scaled by wear; jitter spreads it (can hold or tick up). */
    declineBase: { 27: 0.5, 28: 0.6, 29: 0.7, 30: 0.8, 31: 1.0, 32: 1.25, 33: 1.55, 34: 1.85, 35: 2.15, 36: 2.4 } as Record<number, number>,
    declineJitter: 4.2,
    /** Slope of the 2.23 "peak - (age-28)*1.05" wall; 2.24 starts it a year later and softer. */
    wallFrom: 28,
    wallSlope: 0.7,
    /** (2) Soft potential cap: before softAge the ceiling sits softGap points per year under potential+1.4,
     *  and growth slows inside the last softRoom points. */
    softAge: 25,
    softGap: 1.2,
    softRoom: 5,
    /** (3) Season swing in OVR points used by the box score (hot/cold year) and attribute boost for hot years. */
    swing: 5.5,
    /** Above this OVR the swing grows by swingHiGain per point (stars' box score is noisier than their OVR). */
    swingHiFrom: 80,
    swingHiGain: 0.07,
    hotFrom: 0.35,
    hotBoost: 0.6,
    /** (4) Gradual exits 33-35 tied to decline from peak: retire when (peak-ovr)*declineW + (age-32)*ageW > hash share. */
    exitDeclineW: 0.03,
    exitAgeW: 0.04,
    exitFrom: 34,
    /** Extra exit lean by age: the healthy careers that reach 35 would otherwise all play on to 36. */
    exitAgeBonus: { 35: 0.3 } as Record<number, number>,
    /** Per-difficulty override of statsOvr.retireBarScale (injury bar at 29-33) for 2.24 careers; the age split still applies. */
    retireBarScale: { leggenda: 1.3 } as Partial<Record<DifficultyId, number>>,
  },
  /** 2.25.0+ only (OVR_CURVE_225_SINCE): overrides of ovrCurve plus new levers. Deterministic (seedHash), no RNG. */
  ovrCurve225: {
    softAge: 27,
    softGap: 0.45,
    softRoom: 7,
    exitDeclineW: 0.02,
    exitAgeW: 0.032,
    exitAgeBonus: { 35: 0.35 } as Record<number, number>,
    /** Injury/minutes bar multiplier at 31-33 (fewer early exits, smaller cliff at 33). */
    lateBarScale: 1.25,
    /** Late minutes-retirement bar by summer age (2.24 and older: 11.5 at every age from 33). */
    lateMinutesBar: { 33: 8.5, 34: 10 } as Record<number, number>,
    /** Soft potential ceiling for low-potential careers: pot+1.4 - floorDrop ± floorJitter (seed), fading out by floorUntilPot. */
    floorDrop: 2.5,
    floorJitter: 3,
    floorUntilPot: 74,
  },
  /** 2.25.0+ only: "everything affects everything". Soft state (morale, trust, image, rivalry) feeds form, minutes and the OVR pulse,
   *  with moderate weights. Older careers never read these. */
  depth225: {
    /** Minutes multiplier per morale point away from 55 (±~9% at the extremes). */
    moraleMinutes: 0.002,
    /** Box-score form bonus per morale point away from 55 (added to s.form in the season formula). */
    moraleForm: 0.04,
    /** Gain on the soft (non-attribute) part of the OVR pulse, and on form. */
    softGain: 1.8,
    formGain: 1.6,
    /** Smallest |pulse| a choice can leave (2.24: 0.045 / -0.04). */
    minPulse: 0.08,
    /** Spill-over of a choice's soft deltas into form: morale and coach trust move the next games too. */
    moraleToForm: 0.05,
    trustToForm: 0.03,
    /** Gain on the choice/event pulse that lands on the attributes (2.24: 1). */
    pulseGain: 1.7,
    /** Season-start state pulse (OVR points): mood, trust and form of the last months feed growth. Capped at ±stateCap. */
    stateMorale: 0.006,
    stateTrust: 0.004,
    stateForm: 0.012,
    stateCap: 0.3,
    /** Experience term (added after the curve clamps). Choice/event pulse share, season state weights, trait weight, cap. */
    expPulse: 1.3,
    expMorale: 0.16,
    /** Neutral mood/trust for the experience term (the observed career average). */
    expCenter: 58,
    expTrust: 0.008,
    expForm: 0.03,
    expTrait: 0.006,
    expSeasonCap: 0.9,
    expCap: 2.6,
    /** Per-choice morale / coach-trust swing kept as experience. */
    expMoraleFx: 0.11,
    expTrustFx: 0.02,
    /** Season drift removed so the average career stays on the 2.24 level. */
    expBias: 0.3,
  },
  /** P1-ROLE: role-fit term on the realised peak. */
  rolePeak: "current" as "current" | "fit" | "fit-strong",
  /** ENGINE 2.26 (25 Nov 2026), ON since 1 Dec 2026 (#172, Pello ok): ENGINE_VERSION 2.26.0-beta, so new careers run it.
   *  Only 2.26.0+ careers read it: Career State model
   *  (career-state.ts, Dallak proposal v3, preset "medio" + moderate cap overshoot), Sixth Man exclusion of
   *  All-Star / All-NBA Third Team seasons, Leggenda MVP help -2.5. When on, Career State owns morale/coachTrust,
   *  so the depth225 morale/coachTrust terms switch off (no double counting). Careers saved on 2.24 keep their
   *  engineVersion and never read it (legacy-saves.test.ts: resume identical to main). */
  engine226: "on" as "off" | "on",
  /** 2.26 award levers (only with engine226 "on" on a 2.26.0+ career). */
  awards226: { mvpHelpLeggenda: -2.5 },
  /**
   * 2.26 expansion levers (phase 2, Pello 6 Dec 2026: "continua ad espanderlo"). Each lever reads only 2.26.0+ careers with
   * engine226 "on"; "off" gives the 2632082 behaviour bit for bit. Measured on clean holdouts (docs STATS-OVR-REBALANCE §11).
   */
  exp226: {
    /** Durability moves games missed (it barely did: ±1 game a season; the serious-injury slot reads finished seasons only, so it stays as before). The reference is the
     *  typical durability at that age (it rises with recovery summers: ~62 at 21, ~67 at 27, ~79 at 33, ~85 at 36; 1,200
     *  careers, seeds 83.3M), so the lever separates fragile from durable peers without moving the average availability. */
    durability: "on" as "off" | "on",
    /** Also (Dallak review v4): the rookie roll is 48+randInt(0,12), so durability barely varies; 2.26 rolls rollBase+randInt(0,rollSpan)
     *  (same single draw) and weighs it realW (2.24: 0.06) in realizationOf. */
    dur: { c0: 62, k1: 0.9, k2: 2.0, missK: 0.35, rollBase: 42, rollSpan: 24, realW: 0.06 },
  },
};

export type Tuning = typeof TUNING;

export const TUNING_DEFAULTS: Readonly<Tuning> = Object.freeze({ ...TUNING });

/** First engine version whose careers use the D-11/D-23 rules above. */
export const BALANCE_SINCE = "2.12.0";

/** First engine version whose careers use the D-09 world rule (title spread). */
export const WORLD_SINCE = "2.13.0";

/** Rules that careers created before BALANCE_SINCE (D-11/D-23) or WORLD_SINCE (D-09) keep. */
export const LEGACY_RULES = Object.freeze({ scriptWindows: "fixed", dpoyFatigue: "current", world: "current" } as const);

/** First engine version whose careers use the A2 early-injury retirement bars. */
export const RETIRE_SINCE = "2.14.0";

/** First engine version of the 2.15 rules. Awards v2 (#86) keys its rules on 2.15.0, released
 *  to production on 12 Oct 2026. The #83 engine decisions moved to DECISIONS_SINCE (2.16.0). */
export const RULES_215_SINCE = "2.15.0";

/** Awards v2 (MVP/ROY/DPOY/All-NBA/MIP/6MOY fixes) apply to careers created by 2.15.0 or later. */
export const AWARDS_SINCE = RULES_215_SINCE;

/** First engine version whose careers use the #83 owner decisions: the accepted age-36 season is
 *  played, ROY/MVP/All-Star/DPOY knobs depend on difficulty, D-08 option B wiring. 2.14.0 (#78) and
 *  2.15.0 (#86, awards v2) careers, both already in production, keep their rules exactly. */
export const DECISIONS_SINCE = "2.16.0";

/** OVR balance (engine owner: grokbot, per Pello 2026-10-21; audit reports/ovr-audit-1019): careers
 *  created by 2.21.0 or later get the Leggenda potential shift -4 (was -6) and the twilight base wear 11.4
 *  (was 15.4, "decline option B"). Careers created on 2.20 or earlier keep -6 and 15.4 exactly.
 *  2.21.0 and not 2.20.0 because #112 (LEGEND_RETIRE_SINCE 2.20.0) shipped to production on 21 Oct 2026, so
 *  live 2.20.0-beta careers exist and must not change. PR #114 (depth) can share this gate. */
export const OVR_BALANCE_SINCE = "2.21.0";
export const LEGACY_LEGGENDA_POTENTIAL_SHIFT = -6;
export const OVR_BALANCE_LEGGENDA_POTENTIAL_SHIFT = -4;
export const LEGACY_TWILIGHT_BASE_WEAR = 15.4;
export const OVR_BALANCE_TWILIGHT_BASE_WEAR = 11.4;

/** True when this career was created by OVR_BALANCE_SINCE (2.21.0) or later. */
export function usesOvrBalance220(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, OVR_BALANCE_SINCE);
}

/** Base wear of twilightOf for this career. */
export function twilightBaseWearOf(career: { engineVersion?: string }): number {
  return usesOvrBalance220(career) ? OVR_BALANCE_TWILIGHT_BASE_WEAR : LEGACY_TWILIGHT_BASE_WEAR;
}

/** First engine version whose careers use D-08 option B (still OFF via TUNING.bust). */
export const BUST_SINCE = DECISIONS_SINCE;

/** #83 decisions: true when this career was created by DECISIONS_SINCE or later. */
export function usesDecisions(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, DECISIONS_SINCE);
}

/** PR #81 (D-08 option B, choice-driven variant): replaces the #83 drag for careers created by
 *  2.18.0 or later, only when TUNING.bust === "choices-b" (OFF by default).  */
export const BUST_B81_SINCE = "2.18.0";
/** P1-INJ (#87): first engine version whose careers get load-based serious injuries (injuries.ts).
 *  Moved from 2.17.0 to 2.19.0 after #81 shipped 2.18.0 without injuries, so 2.18 careers stay identical. */
export const RULES_INJURY_SINCE = "2.19.0";

/** First engine version whose Leggenda careers use TUNING.minutesRetireBars220 (fading-role exits at 31-32).
 *  Careers created on 2.19 or earlier, and every other difficulty, keep their rules exactly. */
export const LEGEND_RETIRE_SINCE = "2.20.0";

/** Stats -> OVR (TUNING.statsOvr): first engine version whose careers derive the OVR from the attributes and start at 50.
 *  Careers created on 2.22 or earlier keep the age-curve OVR exactly. Shared 2.23.0 gate: grokbot/rookie-tags may add
 *  its own rule under the same release; each rule keeps its own constant. */
export const STATS_OVR_SINCE = "2.23.0";

/** Career-shape rules (TUNING.ovrCurve): variable decline, soft potential cap, season swing, gradual 33-35 exits. */
export const OVR_CURVE_SINCE = "2.24.0";

export function usesOvrCurve(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, OVR_CURVE_SINCE);
}

/** 2.25 career shape (TUNING.ovrCurve225): later brake (26), smoother exits (median 34), soft weak-Pro floor.
 *  Never shipped alone: 2.26.0 includes it (ENGINE_VERSION 2.26.0-beta); 2.25.0 careers exist only in tests/sims. */
export const OVR_CURVE_225_SINCE = "2.25.0";

export function usesOvrCurve225(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, OVR_CURVE_225_SINCE);
}

/** First engine version that carries the 2.26 rules (with TUNING.engine226 "on": default for new careers since #172). */
export const ENGINE_226_SINCE = "2.26.0";

/** ENGINE 2.26: TUNING.engine226 === "on" AND a 2.26.0+ career. Live careers (2.24.0-beta) never match. */
export function usesEngine226(career: { engineVersion?: string }): boolean {
  return TUNING.engine226 === "on" && versionAtLeast(career.engineVersion, ENGINE_226_SINCE);
}

/** 2.26 durability lever: typical durability at this age (reference for games missed and the injury hazard). */
export function durabilityRef226(age: number): number {
  const D = TUNING.exp226.dur;
  const a = Number.isFinite(age) ? age : 24;
  return D.c0 + D.k1 * Math.min(6, Math.max(0, a - 21)) + D.k2 * Math.max(0, a - 27);
}

/** A phase-2 expansion lever of ENGINE 2.26 (TUNING.exp226): only 2.26.0+ careers with engine226 "on". */
export function usesExp226(career: { engineVersion?: string }, lever: "durability"): boolean {
  return usesEngine226(career) && TUNING.exp226[lever] === "on";
}

/** Career State model (career-state.ts): part of ENGINE 2.26. */
export function usesCareerState(career: { engineVersion?: string }): boolean {
  return usesEngine226(career);
}

/** depth225 morale/coachTrust terms: on for 2.25 careers unless Career State owns them. */
export function usesDepthMood225(career: { engineVersion?: string }): boolean {
  return usesOvrCurve225(career) && !usesCareerState(career);
}

/** Effective OVR-curve levers for a career: 2.24 values, overridden by TUNING.ovrCurve225 on 2.25+ careers. */
export function ovrCurveOf(career: { engineVersion?: string }): typeof TUNING.ovrCurve {
  return usesOvrCurve225(career) ? { ...TUNING.ovrCurve, ...TUNING.ovrCurve225 } : TUNING.ovrCurve;
}

/** Deterministic 0..1 from the career seed (no RNG consumed). */
export function seedUnit(seed: unknown, salt: number): number {
  const n = typeof seed === "number" && Number.isFinite(seed) ? seed : 0;
  return seedHash(n, salt) / 4294967296;
}

/** True when this career was created by STATS_OVR_SINCE (2.23.0) or later. */
/** ENGINE_VERSION that the CPU rookie class (league.ts) was stamped with before 2.23.0: pinned so older careers keep their rival rookies bit-identical. */
export const PRE_STATS_OVR_ENGINE = "2.22.0-beta";

export function usesStatsOvr(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, STATS_OVR_SINCE);
}

/** D-23 step that careers created before WORLD_SINCE (2.13.0) keep. */
export const LEGACY_DPOY_STREAK_STEP = 0.12;

/**
 * major.minor.patch of an engine version, or null when unreadable. Accepts an optional "v", a
 * missing patch ("2.13" = 2.13.0), surrounding spaces, and any pre-release/build suffix
 * ("2.13.0-beta", "2.13.0-rc.1+abc"). A pre-release counts as its release: the game ships
 * betas, and a "2.13.0-beta" career must play by the 2.13.0 rules.
 */
export function versionCore(v: unknown): [number, number, number] | null {
  if (typeof v !== "string") return null;
  const m = /^v?(\d+)\.(\d+)(?:\.(\d+))?(?:[-+][0-9A-Za-z.+-]*)?$/.exec(v.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)] : null;
}

/** True when `version` is `since` or later. A missing or unreadable version counts as older. */
export function versionAtLeast(version: unknown, since: string): boolean {
  const a = versionCore(version);
  const b = versionCore(since);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i]! > b[i]!;
  return true;
}

/** True when a career was created by BALANCE_SINCE or later. */
export function usesBalance(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, BALANCE_SINCE);
}

export function scriptWindowsOf(career: { engineVersion?: string }): Tuning["scriptWindows"] {
  return usesBalance(career) ? TUNING.scriptWindows : LEGACY_RULES.scriptWindows;
}

export function dpoyFatigueOf(career: { engineVersion?: string }): Tuning["dpoyFatigue"] {
  return usesBalance(career) ? TUNING.dpoyFatigue : LEGACY_RULES.dpoyFatigue;
}

/** D-09: the title-spread rule this career plays by. */
export function worldOf(career: { engineVersion?: string }): Tuning["world"] {
  return versionAtLeast(career.engineVersion, WORLD_SINCE) ? TUNING.world : LEGACY_RULES.world;
}

/** D-23: fatigue per consecutive DPOY for this career. */
export function dpoyStreakStepOf(career: { engineVersion?: string }): number {
  return versionAtLeast(career.engineVersion, WORLD_SINCE) ? TUNING.dpoyStreakStep : LEGACY_DPOY_STREAK_STEP;
}

/** D-08 option B: true when this career was created by BUST_SINCE or later. */
export function usesBustB(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, BUST_SINCE);
}

/** A2: true when this career may retire from injury before 33 (created by RETIRE_SINCE or later). */
export function usesRetireSpread(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, RETIRE_SINCE);
}

/** 2.22.0 (Pello, 22 Oct 2026): the A1 injury bars (and, from #121, the safe-choices scar) apply to careers created
 *  on 2.22.0+. 2.21.0-beta (live on main d800528) keeps injuryRetireBars219 byte-identical. */
export const A1_BARS_SINCE = "2.22.0";

/** P1-INJ: retirement bars before 33 for this career (2.19.0+ use the recalibrated bars). */
export function injuryRetireBarsOf(career: { engineVersion?: string; difficulty?: DifficultyId }): Readonly<Record<number, number>> {
  if (!versionAtLeast(career.engineVersion, RULES_INJURY_SINCE)) return TUNING.injuryRetireBars;
  if (versionAtLeast(career.engineVersion, A1_BARS_SINCE)) {
    return TUNING.injuryRetireBars221[career.difficulty ?? "pro"] ?? TUNING.injuryRetireBars221.pro;
  }
  return TUNING.injuryRetireBars219[career.difficulty ?? "pro"] ?? TUNING.injuryRetireBars219.pro;
}

/** 2.23 end-of-career lever (TUNING.statsOvr.retireBarScale): multiplier on the injury retirement bar at this summer
 *  age, 1 for every career created before STATS_OVR_SINCE and outside ages 29-33. Pure, no RNG. */
export function retireBarScaleOf(career: { engineVersion?: string; difficulty?: DifficultyId; seed?: number | null }, age: number): number {
  if (age < 29 || age > 33 || !usesStatsOvr(career)) return 1;
  const split = TUNING.statsOvr.retireBarSplit[career.difficulty ?? "pro"];
  if (split && split.age === age && seedHash(finiteSeed(career.seed), 2323) % 1000 < split.share * 1000) return split.scale;
  // 2.24: the OVR curve keeps more Leggenda careers on a heavier load at 29-32, so its base scale can differ (OVR_CURVE_SINCE only).
  const scale = (usesOvrCurve(career) ? TUNING.ovrCurve.retireBarScale[career.difficulty ?? "pro"] : undefined)
    ?? TUNING.statsOvr.retireBarScale[career.difficulty ?? "pro"] ?? 1;
  const late = usesOvrCurve225(career) && age >= 31 ? TUNING.ovrCurve225.lateBarScale : 1;
  return (typeof scale === "number" ? scale : (scale[age] ?? 1)) * late;
}

/** Leggenda 2.20+: minutes bar for this summer age, or undefined when the career keeps the older rule. */
export function minutesRetireBarOf(career: { engineVersion?: string; difficulty?: DifficultyId }, age: number): number | undefined {
  if (!versionAtLeast(career.engineVersion, LEGEND_RETIRE_SINCE)) return undefined;
  return TUNING.minutesRetireBars220[career.difficulty ?? "pro"]?.[age];
}

/** PR #81: true when this career was created by BUST_B81_SINCE (2.18.0) or later. */
export function usesBustB81(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, BUST_B81_SINCE);
}

/** Awards v2: true when this career was created by AWARDS_SINCE (2.15.0) or later. */
export function usesAwardsV2(career: { engineVersion?: string }): boolean {
  return versionAtLeast(career.engineVersion, AWARDS_SINCE);
}

/** Restores shipped behaviour (used by tests and the comparison script). */
export function resetTuning() {
  Object.assign(TUNING, TUNING_DEFAULTS);
}

const finiteSeed = (seed: number | null | undefined) => (Number.isFinite(seed) ? (seed as number) : 0);

/** Small deterministic hash of the career seed and a salt. Never touches the RNG. */
export function seedHash(seed: number, salt: number): number {
  let h = (Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salt + 1, 0xc2b2ae35)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  return h >>> 0;
}

export type ScriptSlot = "rookie" | "rival" | "injury" | "nation";

/** Which scripted story, if any, belongs to season n of this career. */
export function scriptSlotFor(seed: number, n: number, mode: Tuning["scriptWindows"] = TUNING.scriptWindows): ScriptSlot | null {
  if (n === 1) return "rookie";
  if (mode === "fixed") {
    if (n === 6) return "rival";
    if (n === 8) return "injury";
    if (n === 10) return "nation";
    return null;
  }
  const wide = mode === "seeded-wide";
  const rival = (wide ? 4 : 5) + (seedHash(seed, 1) % (wide ? 5 : 3));
  const injuryBase = (wide ? 6 : 7) + (seedHash(seed, 2) % (wide ? 5 : 3));
  const injury = Math.max(rival + 1, injuryBase);
  const nationBase = 9 + (seedHash(seed, 3) % (wide ? 4 : 3));
  const nation = Math.max(injury + 1, nationBase);
  if (n === rival) return "rival";
  if (n === injury) return "injury";
  if (n === nation) return "nation";
  return null;
}
