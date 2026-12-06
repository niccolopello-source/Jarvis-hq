import test from "node:test";
import assert from "node:assert/strict";

// ENGINE 2.26 expansion levers (grokbot/engine-226-expansion). Each lever is gated on 2.26 careers and its own
// TUNING.exp226 switch; 2.24 careers keep their rolls, draws and fingerprints (GOLDEN_2_24, legacy saves).

test("2.26 durability lever: wider rookie roll in 2.26 only, same single draw", async () => {
  const { freshPlayer } = await import("./engine");
  const { TUNING } = await import("./tuning");
  const D = TUNING.exp226.dur;
  const rolls = (v: string) => Array.from({ length: 400 }, (_, i) => freshPlayer("Lab", "SF", "ITA", 23, "pro", 9100 + i, v));
  const old = rolls("2.24.0-beta"), neu = rolls("2.26.0-beta");
  for (const p of old) assert.ok(p.hidden.durability >= 48 && p.hidden.durability <= 60, "2.24 roll stays 48..60");
  for (const p of neu) assert.ok(p.hidden.durability >= D.rollBase && p.hidden.durability <= D.rollBase + D.rollSpan);
  if (TUNING.exp226.durability === "on") {
    assert.ok(neu.some((p) => p.hidden.durability < 48) && neu.some((p) => p.hidden.durability > 60), "2.26 roll is wider");
    // The roll is one draw either way: every later hidden trait matches the 2.24 career with the same seed.
    for (let i = 0; i < old.length; i++) assert.equal(neu[i]!.hidden.workEthic, old[i]!.hidden.workEthic);
  }
});

test("2.26 durability lever: the serious-injury hazard and games missed lean on durability vs age", async () => {
  const { injuryHazard } = await import("./injuries");
  const { durabilityRef226, TUNING } = await import("./tuning");
  const row = { age: 27, gp: 70, min: 32, overall: 75, injuries: [] } as any;
  const mk = (v: string, durability: number) => ({ engineVersion: v, difficulty: "pro", usedEventIds: [], hidden: { durability }, seasonHistory: [row, { ...row, age: 28 }] }) as any;
  const ref = durabilityRef226(28);
  assert.equal(injuryHazard(mk("2.24.0-beta", 40), 2), injuryHazard(mk("2.24.0-beta", 90), 2), "2.24 hazard ignores durability");
  if (TUNING.exp226.durability === "on") {
    const lo = injuryHazard(mk("2.26.0-beta", ref - 15), 2), mid = injuryHazard(mk("2.26.0-beta", ref), 2), hi = injuryHazard(mk("2.26.0-beta", ref + 15), 2);
    assert.ok(lo > mid && mid > hi, `hazard falls with durability (${lo} ${mid} ${hi})`);
    assert.ok(lo / mid <= TUNING.exp226.dur.hazMax + 1e-9 && hi / mid >= TUNING.exp226.dur.hazMin - 1e-9, "bounded effect");
  }
});
