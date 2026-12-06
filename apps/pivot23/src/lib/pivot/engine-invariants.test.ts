import assert from "node:assert/strict";
import test from "node:test";
import { SIM } from "./config.ts";
import { advanceCareerSim, beginPlayoffs, freshPlayer, openCareerSim, playCareerSim, qualifiesPlayoffs, simulateRegularSeason, type SimOpts } from "./engine.ts";
import { seedRookieClass } from "./league.ts";
import { fallbackDraws } from "./rng.ts";
import { RULES, RULES_DEFAULTS, resetRules } from "./rules.ts";
import type { PlayerState } from "./types.ts";
import { usesOvrCurve } from "./tuning.ts";

/* Engine audit (PIVOT 23 master cycle 1): seeded randomness, determinism, invariants. */

const DIFFS = ["esordio", "pro", "allstar", "leggenda"] as const;
const PATHS = ["NCAA", "Europa", "G-League"] as const;
const DRAFTS = ["random", "best", "worst", "mixed"] as const;

function optsFor(i: number): SimOpts {
  return { seed: (i * 7919) >>> 0, difficulty: DIFFS[i % 4], path: PATHS[i % 3], draft: DRAFTS[(i >> 2) % 4] };
}

function fingerprint(s: PlayerState) {
  return JSON.stringify([s.seasonHistory, s.choiceLog, s.milestones, s.championLog, s.attrs, s.hidden, s.rngState, s.royClass, s.world?.stars]);
}

test("rule switches default to the shipped engine", () => {
  assert.deepEqual({ ...RULES }, { ...RULES_DEFAULTS });
  assert.equal(RULES.rookieShuffle, "current");
});

test("simulated careers never draw from the unseeded fallback RNG", () => {
  const before = fallbackDraws();
  for (let i = 1; i <= 24; i++) playCareerSim(optsFor(i));
  assert.equal(fallbackDraws() - before, 0);
});

test("the playoff bracket stays on the career seed even when called outside withPlayer", () => {
  const run = () => {
    const job = openCareerSim({ seed: 31337, difficulty: "allstar", path: "NCAA", draft: "best" });
    for (let n = 1; n <= 6; n++) {
      job.s.season = n;
      job.s.rngState = job.rng.getState();
      const row = simulateRegularSeason(job.s, n);
      if (qualifiesPlayoffs(job.s, row)) {
        const before = fallbackDraws();
        const bracket = beginPlayoffs(job.s); // no caller context, as a careless caller would do
        assert.equal(fallbackDraws() - before, 0);
        return JSON.stringify(bracket);
      }
      job.rng.setState(job.s.rngState);
    }
    return "no playoffs";
  };
  assert.equal(run(), run());
});

test("careers advanced in interleaved order equal careers run alone (no shared hidden state)", () => {
  const opts = Array.from({ length: 6 }, (_, i) => optsFor(100 + i));
  const alone = opts.map((o) => fingerprint(playCareerSim(o)));
  const jobs = opts.map((o) => ({ job: openCareerSim(o), done: false }));
  while (jobs.some((j) => !j.done)) {
    for (const j of jobs) if (!j.done) j.done = advanceCareerSim(j.job);
  }
  assert.deepEqual(jobs.map((j) => fingerprint(j.job.s)), alone);
});

/** A stable merge sort with a different comparator call pattern from V8's TimSort (like other engines). */
function withForeignSort<T>(fn: () => T): T {
  const native = Array.prototype.sort;
  function mergeSort<U>(this: U[], cmp?: (a: U, b: U) => number): U[] {
    const compare = cmp ?? ((a: U, b: U) => (String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0));
    const sortRange = (a: U[]): U[] => {
      if (a.length < 2) return a;
      const mid = a.length >> 1;
      const l = sortRange(a.slice(0, mid));
      const r = sortRange(a.slice(mid));
      const out: U[] = [];
      let i = 0;
      let j = 0;
      while (i < l.length && j < r.length) out.push(compare(r[j]!, l[i]!) < 0 ? r[j++]! : l[i++]!);
      return out.concat(l.slice(i), r.slice(j));
    };
    const sorted = sortRange([...this]);
    for (let k = 0; k < sorted.length; k++) this[k] = sorted[k]!;
    return this;
  }
  Object.defineProperty(Array.prototype, "sort", { value: mergeSort, configurable: true, writable: true });
  try {
    return fn();
  } finally {
    Object.defineProperty(Array.prototype, "sort", { value: native, configurable: true, writable: true });
  }
}

test("rookie class no longer couples the career to Array.sort", () => {
  const seeds = Array.from({ length: 8 }, (_, i) => optsFor(300 + i));
  try {
    resetRules();
    for (const o of seeds) {
      assert.equal(withForeignSort(() => fingerprint(playCareerSim(o))), fingerprint(playCareerSim(o)), `current seed ${o.seed}`);
    }
    RULES.rookieShuffle = "portable";
    for (const o of seeds) {
      assert.equal(withForeignSort(() => fingerprint(playCareerSim(o))), fingerprint(playCareerSim(o)), `portable seed ${o.seed}`);
    }
  } finally {
    resetRules();
  }
});

test("invariants hold across 320 seeded careers (all difficulties, paths and draft policies)", () => {
  const problems: string[] = [];
  const bad = (msg: string) => {
    if (problems.length < 25) problems.push(msg);
  };
  for (let i = 1; i <= 320; i++) {
    const o = optsFor(i);
    const job = openCareerSim(o);
    let steps = 0;
    let done = false;
    while (!done) {
      done = advanceCareerSim(job);
      steps += 1;
      if (steps > 21) {
        bad(`seed ${o.seed}: simulation did not finish in 21 steps`);
        break;
      }
      const active = job.s.world?.stars.filter((x) => !x.retired) ?? [];
      const ids = new Set<string>();
      for (const st of active) {
        if (ids.has(st.id)) bad(`seed ${o.seed}: star ${st.name} on two rosters`);
        ids.add(st.id);
        if (!st.teamAbbr) bad(`seed ${o.seed}: active star ${st.name} without a team`);
        if (!(st.overall >= 0 && st.overall <= 99)) bad(`seed ${o.seed}: star overall ${st.overall}`);
        if (![st.ppg, st.rpg, st.apg, st.gp].every((x) => Number.isFinite(x) && x >= 0)) bad(`seed ${o.seed}: star ${st.name} negative line`);
      }
    }
    const s = job.s;
    const H = s.seasonHistory;
    if (!H.length || H.length > 20) bad(`seed ${o.seed}: ${H.length} seasons`);
    if (s.age > SIM.overall.maxAge + 1) bad(`seed ${o.seed}: age ${s.age}`);
    let firstNba = -1;
    H.forEach((r, k) => {
      const tag = `seed ${o.seed} season ${r.season}`;
      if (r.season !== k + 1) bad(`${tag}: season number skipped or repeated`);
      if (k > 0 && r.age !== H[k - 1]!.age + 1) bad(`${tag}: age did not advance by one`);
      if (k > 0 && r.yearLabel === H[k - 1]!.yearLabel) bad(`${tag}: duplicate year ${r.yearLabel}`);
      for (const f of ["gp", "min", "ppg", "rpg", "apg", "spg", "bpg", "fg", "tp", "ft", "tov", "ts", "wins", "losses", "salaryM"] as const) {
        if (!(Number.isFinite(r[f]) && r[f] >= 0)) bad(`${tag}: ${f}=${r[f]}`);
      }
      if (!(r.overall >= SIM.overall.min && r.overall <= SIM.overall.max)) bad(`${tag}: overall ${r.overall}`);
      const games = r.conf === "Euro" ? SIM.injury.maxGpEuro : SIM.injury.maxGpNba;
      if (r.gp > games) bad(`${tag}: ${r.gp} games played of ${games}`);
      if (r.wins + r.losses !== games) bad(`${tag}: record ${r.wins}-${r.losses} for a ${games}-game season`);
      if (r.min > 48) bad(`${tag}: ${r.min} minutes`);
      if (new Set(r.awards).size !== r.awards.length) bad(`${tag}: duplicate award ${r.awards}`);
      if (r.awards.filter((a) => a.startsWith("All-NBA")).length > 1) bad(`${tag}: two All-NBA teams`);
      if (r.conf === "Euro" && r.awards.length) bad(`${tag}: NBA award in a EuroLeague season ${r.awards}`);
      if (r.conf !== "Euro" && firstNba < 0) firstNba = k;
      if (r.awards.includes("Rookie of the Year") && k !== firstNba) bad(`${tag}: ROY outside the rookie season`);
      if (k > 0) {
        const d = r.overall - H[k - 1]!.overall;
        if (Math.abs(d) > SIM.overall.yoyYoung) bad(`${tag}: overall moved ${d} in a year`);
        // 2.24.0 (OVR_CURVE_SINCE): post-apex jitter can tick a season up (hot year), never above the career peak (checked below) and by at most 2.
        if (H[k - 1]!.age >= s.apexAge && d > (usesOvrCurve(s) ? 2 : 0)) bad(`${tag}: overall rose ${d} after the peak age ${s.apexAge}`);
      }
    });
    for (const [k, v] of Object.entries(s.attrs)) if (!(v >= SIM.attr.min && v <= SIM.attr.max)) bad(`seed ${o.seed}: attr ${k}=${v}`);
    for (const [k, v] of Object.entries(s.hidden)) if (!(v >= SIM.hidden.min && v <= SIM.hidden.max)) bad(`seed ${o.seed}: hidden ${k}=${v}`);
    const titles = s.milestones.filter((m) => /Champion$/.test(m.label));
    const champRows = H.filter((r) => r.playoff === "Campione").length;
    if (titles.length !== s.titleCount || champRows !== s.titleCount || s.championLog.filter((c) => c.isPlayer).length !== s.titleCount) {
      bad(`seed ${o.seed}: titles ${s.titleCount} vs milestones ${titles.length}, rows ${champRows}`);
    }
    for (const m of s.milestones.filter((x) => x.label === "Finals MVP")) {
      if (!titles.some((t) => t.season === m.season)) bad(`seed ${o.seed}: Finals MVP without a title in season ${m.season}`);
    }
    if (s.milestones.filter((x) => x.label === "Finals MVP").length !== s.fmvpCount) bad(`seed ${o.seed}: fmvpCount`);
    if (H.filter((r) => r.awards.includes("MVP")).length !== s.mvpCount) bad(`seed ${o.seed}: mvpCount`);
    if (H.filter((r) => r.awards.includes("All-Star")).length !== s.allStarCount) bad(`seed ${o.seed}: allStarCount`);
    if (H.filter((r) => r.awards.includes("DPOY")).length !== s.dpoyCount) bad(`seed ${o.seed}: dpoyCount`);
    const champYears = s.championLog.map((c) => `${c.league}:${c.yearLabel}`);
    if (new Set(champYears).size !== champYears.length) bad(`seed ${o.seed}: two champions in one year`);
    if (Math.round(s.peakOverall) < Math.max(...H.map((r) => r.overall))) bad(`seed ${o.seed}: peak below a season overall`);
  }
  assert.deepEqual(problems, []);
});

test("a fresh player starts inside the attribute and overall bounds on every difficulty", () => {
  for (const d of DIFFS) {
    const p = freshPlayer("Bounds", "C", "Italia", 0, d, 99);
    for (const v of Object.values(p.attrs)) assert.ok(v >= SIM.attr.min && v <= SIM.attr.max);
    for (const v of Object.values(p.hidden)) assert.ok(v >= SIM.hidden.min && v <= SIM.hidden.max);
  }
});

/* PR #61 QA: the experiment baselines hash only box-score rows. This golden locks the whole
   career (choices, milestones, titles, ROY class, world) for fixed seeds, so an engine change
   that moves outcomes must update these values on purpose, with a reason in the commit. */
test("golden full-career baseline for fixed seeds (engine output, not run-vs-run)", async () => {
  const { createHash } = await import("node:crypto");
  const golden = (o: SimOpts) => createHash("sha256").update(fingerprint(playCareerSim(o))).digest("hex").slice(0, 16);
  resetRules();
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(golden), GOLDEN);
  // Same seeds as a career created on 2.12.0-beta (a save in flight): the engine reads the rules
  // from the career's own engineVersion, so these must stay the #63 values byte for byte.
  const legacy = (version: string) => (o: SimOpts) => {
    // 2.20: created as the forced version, because the Leggenda potential shift is drawn at creation.
    const job = openCareerSim({ ...o, engineVersion: version });
    job.s.engineVersion = version;
    // The rookie class is drawn at career start by the running engine: redraw it for the forced version.
    job.s.royClass = [];
    seedRookieClass(job.s);
    while (!advanceCareerSim(job));
    return createHash("sha256").update(fingerprint(job.s)).digest("hex").slice(0, 16);
  };
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.12.0-beta")), GOLDEN_2_12);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.13.0-beta")), GOLDEN_2_13);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.14.0-beta")), GOLDEN_2_14);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.15.0-beta")), GOLDEN_2_15);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.16.0-beta")), GOLDEN_2_16);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.19.0-beta")), GOLDEN_2_19);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.20.0-beta")), GOLDEN_2_20);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.21.0-beta")), GOLDEN_2_21);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.22.0-beta")), GOLDEN_2_22);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.23.0-beta")), GOLDEN_2_23);
  assert.deepEqual([optsFor(1), optsFor(2), optsFor(3)].map(legacy("2.24.0-beta")), GOLDEN_2_24);
});
/* 2.13.0-beta (#66): D-09 world "regress" and the D-23 step 0.16 apply only to careers created
   on 2.13.0 or later, and they move team strength and DPOY voting, so new careers get new values.
   The #63 values are kept unchanged below as the 2.12 golden. */
/* 2.14.0-beta (A2 proposal): seed 1 carries injuryDrag 3.6 and now retires after the age-30 season
   instead of 32 (injuryRetireBars); seeds 2 and 3 are unchanged. The 2.13 values stay as GOLDEN_2_13. */
/* 2.15.0-beta (awards v2, AW-01..AW-06): new careers get a seeded rookie class and the v2 award rules,
   so all three seeds move. The 2.14 values are kept unchanged as GOLDEN_2_14. */
/* 2.16.0-beta (#83 decisions on top of awards v2): age-36 season played once accepted, difficulty award knobs.
   MVP help halves per MVP won, ROY shift on the v2 score (×0.5). 2.15 values kept unchanged as GOLDEN_2_15. */
const GOLDEN_2_16 = ["860acab285591479", "0964f5e71de9c48c", "58128165ba383c2e"];
/* 2.17.0-beta (P1-INJ): the serious injury follows the load of earlier seasons instead of a 7–9
   seed window, so new careers move (recomputed on top of the 2.16 decisions). The 2.16 values stay as GOLDEN_2_16. */
/* 2.19.0-beta retirement recalibration (injuryRetireBars219): seeds 1 and 3 now close earlier on the
   injury load; seed 2 is unchanged. Before the recalibration: 80b3ae7194aec564, a636bf327e11d835, c07def159324228f. */
/* 2.19.0-beta per-difficulty bars (Pello's targets): seed 1 (pro) moves with the Pro bars; seeds 2 (allstar)
   and 3 (leggenda) are unchanged. Single-set value for seed 1: 58e91328e9526064. */
/* 2.20.0-beta (#112 Leggenda retirements): these three seeds did not move (main @ 815b1ad kept the 2.19 values).
   2.21.0-beta OVR balance (OVR_BALANCE_SINCE): Leggenda potential shift -4 and twilight base wear 11.4 for
   careers created on 2.21+. The 2.19 and 2.20 values are kept unchanged below. */
const GOLDEN_2_19 = ["cec0d46789bf3a75", "a636bf327e11d835", "32807885e3d2fe70"];
const GOLDEN_2_20 = ["cec0d46789bf3a75", "a636bf327e11d835", "32807885e3d2fe70"];
/* 2.21.0-beta as live on main d800528 (OVR balance): kept unchanged as GOLDEN_2_21 when 2.22.0 opened. */
const GOLDEN_2_21 = ["98dfbe1cff63005d", "7d3a61619f2ab3c7", "6145b610683f9847"];
/* 2.22.0-beta (procedural depth DEPTH_SINCE + A1 injury bars A1_BARS_SINCE): all three seeds move.
   With the Option A scar (#121); depth + A1 only: 11250cba26abd854, c2294f36017f9258, 9974e4d64f9a01bf.
   Kept unchanged as GOLDEN_2_22 when 2.23.0 opened. */
const GOLDEN_2_22 = ["a40e6980601afc57", "c2294f36017f9258", "8f8997a50fce81a3"];
/* 2.23.0-beta (stats-driven OVR STATS_OVR_SINCE, end-of-career bar scale, minutes reference, MVP career cost): all three seeds move.
   Kept unchanged as GOLDEN_2_23 when 2.24.0 opened. */
const GOLDEN_2_23 = ["b196ce60c17a3d40", "4ff9eeffdcfe4299", "8bc11b18d8b95e87"];
/* 2.24.0-beta (OVR curve OVR_CURVE_SINCE: decline jitter, softer wall, soft cap, hot/cold seasons, exits 33-36, Leggenda injury bar scale 1.3): all three seeds move. */
/* 2.24.0-beta (OVR curve) as live on main before 2.26.0 opened: kept unchanged as GOLDEN_2_24. */
const GOLDEN_2_24 = ["34f34b4458745985", "e9b12be7132f6760", "b5651d6dbbf16910"];
/* 2.26.0-beta (Career State, #172): new careers move; saves created on 2.24 keep GOLDEN_2_24. */
const GOLDEN = ["a2ca05dddbb49e9e", "4c2335ab8a01a7c3", "e2f78c576c61b30f"];
const GOLDEN_2_15 = ["4da0c610aba577b4", "eb62db0aef59b9a9", "ca8469ee05d836c7"];
const GOLDEN_2_14 = ["d28207b449d5e3c1", "b0c282429613a5ef", "c8c2acbea10d0c1c"];
const GOLDEN_2_13 = ["9f5583418a7fa740", "b0c282429613a5ef", "c8c2acbea10d0c1c"];
const GOLDEN_2_12 = ["6fe52cd0a7ee8c19", "bacb446a2a8bf8e3", "441bec64d2398645"];
