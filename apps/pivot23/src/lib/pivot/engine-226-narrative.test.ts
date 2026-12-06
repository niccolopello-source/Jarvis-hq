import test from "node:test";
import assert from "node:assert/strict";
import { SERIES_LOSS_LINES, SERIES_LOSS_LINES_226 } from "./league";

// 2.26 narrative fixes (text review #173, 6 Dec 2026). Every fix is gated on 2.26 careers: 2.24 careers keep text and draws.

test("2.26: a lost series never reads '$OPP passa 1-4' (the score is written from our side)", () => {
  const backwards = /\$OPP (?:passa|chiude|va avanti)\b[^.]*\$SCORE/;
  assert.equal(SERIES_LOSS_LINES.length, 17, "the 2.24 pool is unchanged");
  assert.ok(SERIES_LOSS_LINES.some((l) => backwards.test(l)));
  assert.equal(SERIES_LOSS_LINES_226.filter((l) => backwards.test(l)).length, 0);
  assert.ok(SERIES_LOSS_LINES_226.length > 8, "pickFresh keeps a single draw (pool larger than 8)");
  for (const l of SERIES_LOSS_LINES_226) assert.ok(SERIES_LOSS_LINES.includes(l), "no new line: every 2.26 line is already translated");
});
