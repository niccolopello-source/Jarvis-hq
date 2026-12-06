import test from "node:test";
import assert from "node:assert/strict";
import type { PlayerState } from "./types";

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

test("2.26 durability lever: the serious-injury slot ignores durability (it only reads finished seasons)", async () => {
  const { injuryHazard } = await import("./injuries");
  const row = { age: 27, gp: 70, min: 32, overall: 75, injuries: [] } as unknown as PlayerState["seasonHistory"][number];
  const mk = (v: string, durability: number) => ({ engineVersion: v, difficulty: "pro", usedEventIds: [], hidden: { durability }, seasonHistory: [row, { ...row, age: 28 }] }) as unknown as PlayerState;
  for (const v of ["2.24.0-beta", "2.26.0-beta"]) assert.equal(injuryHazard(mk(v, 40), 2), injuryHazard(mk(v, 90), 2), v);
});
