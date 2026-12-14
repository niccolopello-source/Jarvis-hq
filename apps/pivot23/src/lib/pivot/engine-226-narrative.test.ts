import test from "node:test";
import assert from "node:assert/strict";
import { SERIES_LOSS_LINES, SERIES_LOSS_LINES_226 } from "./league";
import type { PlayerState } from "./types";

/* 2.26 text only. The durability lever from #174 is not in this change.
   2.24 careers keep the full loss pool and the old verdict. */

test("2.26: a lost series never reads '$OPP passa 1-4' (the score is written from our side)", () => {
  const backwards = /\$OPP (?:passa|chiude|va avanti)\b[^.]*\$SCORE/;
  assert.equal(SERIES_LOSS_LINES.length, 17);
  assert.ok(SERIES_LOSS_LINES.some((l) => backwards.test(l)));
  assert.equal(SERIES_LOSS_LINES_226.filter((l) => backwards.test(l)).length, 0);
  assert.ok(SERIES_LOSS_LINES_226.length > 8, "pickFresh still draws once when the pool is larger than 8");
  for (const l of SERIES_LOSS_LINES_226) assert.ok(SERIES_LOSS_LINES.includes(l));
});

test("2.26: Sixth Man and a Finals run do not close as 'Carriera in ombra' (2.24 unchanged)", async () => {
  const { verdictOf } = await import("./engine");
  const row = (awards: string[], playoff = "Fuori") => ({ ppg: 8, awards, playoff });
  const mk = (engineVersion: string, rows: ReturnType<typeof row>[]) =>
    ({ engineVersion, difficulty: "pro", seasonHistory: rows, peakOverall: 68, mvpCount: 0, titleCount: 0, fmvpCount: 0, allNbaCount: 0, allStarCount: 0, dpoyCount: 0, roy: false, originPath: "NCAA" }) as unknown as PlayerState;
  const three = [row(["Sixth Man"]), row(["Sixth Man"]), row(["Sixth Man"], "Elim. Finali NBA 2-4"), row([])];
  assert.equal(verdictOf(mk("2.24.0-beta", three)).verdict, "Carriera in ombra");
  assert.equal(verdictOf(mk("2.26.0-beta", three)).verdict, "Comprimario solido");
  assert.equal(verdictOf(mk("2.26.0-beta", [row([], "Elim. Finali NBA 1-4"), row([])])).verdict, "Giocatore di rotazione");
  assert.equal(verdictOf(mk("2.26.0-beta", [row([]), row([])])).verdict, "Carriera in ombra");
});
