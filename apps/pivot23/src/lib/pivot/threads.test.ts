import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { freshPlayer, playCareerSim, type SimOpts } from "./engine.ts";
import type { PlayerState } from "./types.ts";
import { depositChoice, depositLoyaltyStay, ensureThreads, settleThreads, threadStoryBias, threadTradePush, threadsOf, usesThreads } from "./threads.ts";
import { loadNarrativeEn, loadNarrativeEs, loadNarrativeZh, nx } from "./narrative/index.ts";

function fp(s: PlayerState) {
  return JSON.stringify([s.seasonHistory, s.choiceLog, s.milestones, s.championLog, s.attrs, s.hidden, s.rngState, s.royClass, s.world?.stars]);
}

test("threads stay off on 2.24.0 and on the measured 2.25 package", () => {
  assert.equal(usesThreads({ engineVersion: "2.24.0-beta" }), false);
  assert.equal(usesThreads({ engineVersion: "2.22.0-beta" }), false);
  assert.equal(usesThreads({ engineVersion: "2.25.0" }), false);
  assert.equal(usesThreads({ engineVersion: "2.26.0" }), false);
  assert.equal(usesThreads({ engineVersion: "2.24.1-beta" }), true);
  const old = playCareerSim({ seed: 42, path: "NCAA", draft: "random", difficulty: "pro", engineVersion: "2.24.0-beta" });
  assert.equal(old.threads, undefined);
  assert.equal(old.engineVersion, "2.24.0-beta");
});

test("a protected body comes back; playing through spends it", () => {
  const rest = freshPlayer("A", "SG", "ITA", 7, "pro", 11);
  const before = rest.injuryRisk;
  depositChoice(rest, { injuryRisk: -6, gamesPenalty: 8, development: 0.25, flavor: "" });
  assert.ok(threadsOf(rest)!.body > 1, `body ${threadsOf(rest)!.body}`);
  const note = settleThreads(rest);
  assert.match(note, /corpo che hai protetto/);
  assert.ok(rest.injuryRisk < before);
  const push = freshPlayer("B", "SG", "ITA", 7, "pro", 11);
  depositChoice(push, { injuryRisk: 6, publicImage: 2, form: 0.4, flavor: "" });
  assert.ok(threadsOf(push)!.body < -1);
  assert.ok(threadsOf(push)!.spotlight > 0);
  assert.match(settleThreads(push), /corpo che hai forzato/);
  const risk = push.injuryRisk;
  assert.equal(settleThreads(push), "");
  assert.equal(push.injuryRisk, risk);
});

test("asking out raises the trade chance a little; staying lowers it", () => {
  const out = freshPlayer("A", "PG", "ITA", 1, "pro", 5);
  depositChoice(out, { coachTrust: -4, publicImage: 1, hidden: { ego: 2 }, flavor: "" });
  assert.ok(threadTradePush(out) > 0 && threadTradePush(out) <= 0.05);
  const stay = freshPlayer("A", "PG", "ITA", 1, "pro", 5);
  depositLoyaltyStay(stay);
  assert.ok(threadTradePush(stay) < 0);
});

test("the same seed diverges under 2.24.1, without an absurd overall jump", () => {
  const opts = (engineVersion: string): SimOpts => ({
    seed: 7919,
    difficulty: "pro",
    path: "NCAA",
    draft: "random",
    engineVersion,
  });
  const a = playCareerSim(opts("2.24.0-beta"));
  const b = playCareerSim(opts("2.24.1-beta"));
  assert.notEqual(fp(a), fp(b));
  assert.ok(b.threads && b.threads.v === 1);
  assert.ok(Math.abs(a.peakOverall - b.peakOverall) <= 6, `peak ${a.peakOverall} vs ${b.peakOverall}`);
  assert.ok(b.seasonHistory.length >= 4);
});

test("thread echoes read cleanly in every language", async () => {
  await loadNarrativeEn();
  await loadNarrativeEs();
  await loadNarrativeZh();
  const it = "Il corpo che hai protetto ti lascia più serate in campo.";
  assert.equal(nx(it, "it"), it);
  assert.match(nx(it, "en"), /more nights on the floor/);
  assert.match(nx(it, "es"), /más noches en la cancha/);
  assert.match(nx(it, "zh"), /上场的夜晚/);
  const ask = "Hai chiesto un'altra porta. Il mercato, prima o poi, ascolta.";
  assert.match(nx(ask, "en"), /sooner or later/);
  assert.match(nx(ask, "es"), /tarde o temprano/);
  assert.match(nx(ask, "zh"), /迟早/);
  assert.equal(nx("Non lo guardi. L'allenatore, dagli spalti, se ne accorge.", "it"), "Non lo guardi. L'allenatore, a bordo campo, se ne accorge.");
});

test("threads do not lift the mean peak on a fixed Pro sample", () => {
  const seeds = [17, 42, 100, 7919, 8801, 4242, 5101, 12000];
  let dPeak = 0;
  let dOvr = 0;
  let differ = 0;
  for (const seed of seeds) {
    const base = { seed, difficulty: "pro" as const, path: "NCAA" as const, draft: "random" as const };
    const a = playCareerSim({ ...base, engineVersion: "2.24.0-beta" });
    const b = playCareerSim({ ...base, engineVersion: "2.24.1-beta" });
    dPeak += b.peakOverall - a.peakOverall;
    dOvr += b.overall - a.overall;
    if (fp(a) !== fp(b)) differ++;
  }
  const n = seeds.length;
  assert.ok(differ >= 4, `only ${differ} of ${n} careers diverged`);
  assert.ok(dPeak / n <= 0.85, `mean peak lift ${(dPeak / n).toFixed(3)}`);
  assert.ok(dOvr / n <= 0.85, `mean overall lift ${(dOvr / n).toFixed(3)}`);
});

test("a loud locker room, craft or exit asks for that story", () => {
  const s = freshPlayer("A", "SF", "ITA", 4, "pro", 9);
  ensureThreads(s);
  const t = threadsOf(s)!;
  t.body = t.trust = t.craft = t.room = t.spotlight = t.loyalty = 0;
  t.room = -3;
  assert.equal(threadStoryBias(s), "spogliatoio");
  t.room = 0;
  t.craft = 3;
  assert.equal(threadStoryBias(s), "mestiere");
  t.craft = 0;
  t.loyalty = -3;
  s.contract.yearsRemaining = 3;
  assert.equal(threadStoryBias(s), "porta");
  s.contract.yearsRemaining = 1;
  s.season = 4;
  assert.equal(threadStoryBias(s), "contratto");
  assert.equal(threadStoryBias({ ...s, engineVersion: "2.24.0-beta" }), null);
});

test("three invariant seeds still hash, and 2.24.0 stays on its pin", () => {
  const hash = (o: SimOpts) => createHash("sha256").update(fp(playCareerSim(o))).digest("hex").slice(0, 16);
  const opts = (i: number, engineVersion?: string): SimOpts => ({
    seed: (i * 7919) >>> 0,
    difficulty: (["esordio", "pro", "allstar", "leggenda"] as const)[i % 4],
    path: (["NCAA", "Europa", "G-League"] as const)[i % 3],
    draft: (["random", "best", "worst", "mixed"] as const)[(i >> 2) % 4],
    engineVersion,
  });
  const old = [1, 2, 3].map((i) => hash(opts(i, "2.24.0-beta")));
  assert.deepEqual(old, ["34f34b4458745985", "e9b12be7132f6760", "b5651d6dbbf16910"]);
  const live = [1, 2, 3].map((i) => hash(opts(i)));
  assert.notDeepEqual(live, old);
});
