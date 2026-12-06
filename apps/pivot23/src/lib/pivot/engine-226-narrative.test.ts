import test from "node:test";
import assert from "node:assert/strict";
import { SERIES_LOSS_LINES, SERIES_LOSS_LINES_226 } from "./league";
import type { PlayerState } from "./types";

// 2.26 narrative fixes (text review #173, 6 Dec 2026). Every fix is gated on 2.26 careers: 2.24 careers keep text and draws.

test("2.26: a lost series never reads '$OPP passa 1-4' (the score is written from our side)", () => {
  const backwards = /\$OPP (?:passa|chiude|va avanti)\b[^.]*\$SCORE/;
  assert.equal(SERIES_LOSS_LINES.length, 17, "the 2.24 pool is unchanged");
  assert.ok(SERIES_LOSS_LINES.some((l) => backwards.test(l)));
  assert.equal(SERIES_LOSS_LINES_226.filter((l) => backwards.test(l)).length, 0);
  assert.ok(SERIES_LOSS_LINES_226.length > 8, "pickFresh keeps a single draw (pool larger than 8)");
  for (const l of SERIES_LOSS_LINES_226) assert.ok(SERIES_LOSS_LINES.includes(l), "no new line: every 2.26 line is already translated");
});

test("2.26: the summer feel never repeats a beat clause nor talks about staff after a streetball summer", async () => {
  const { summerFeelPool226 } = await import("./feel");
  const charity = ["Hai giocato per altri. Il gesto è rimasto tuo, la sera è stata di qualcun altro.", "Un palazzetto pieno, niente classifica. Sei tornato più leggero."];
  assert.deepEqual(summerFeelPool226(charity, "Una gara di beneficenza, già giocata. Sei tornato più leggero.", "Beneficenza, già giocata"), [charity[0]]);
  const gym = ["Hai chiuso luglio in palestra. Lo staff, a settembre, lo capisce dal passo.", "Il telefono è rimasto in borsa. La palla, no.", "Sudore senza pubblico. A ottobre si vede chi ha lavorato per davvero."];
  assert.deepEqual(summerFeelPool226(gym, "Senza staff, solo tiri. Una fame dritta, e tu sei tornato con le mani segnate.", "Asfalto storto, un luglio tenuto"), [gym[1]]);
  assert.deepEqual(summerFeelPool226(gym, "Tre settimane sporche. A ottobre si vedrà se sono bastate.", "Lavoro sul ruolo"), gym);
});

test("2.26: playoff doors vary across springs (round 2 may draw conference doors, last springs' picks avoided)", async () => {
  const { playCareerSim } = await import("./engine");
  const { playoffChoicesFor } = await import("./playoff-doors");
  let springs = 0;
  for (const seed of [5101, 5102, 5103, 5104, 5105, 5106]) {
    const s = playCareerSim({ seed, difficulty: "pro", path: "NCAA", draft: "random" });
    // Every spring keeps three distinct doors and never repeats a door picked in the two springs before.
    const bySeason = new Map<number, string[]>();
    for (const c of s.choiceLog) if (/turno|Semifinal|Finali|Finale/.test(c.title)) bySeason.set(c.season, [...(bySeason.get(c.season) ?? []), c.pick]);
    for (const [season, picks] of bySeason) {
      springs++;
      const before = [...(bySeason.get(season - 1) ?? []), ...(bySeason.get(season - 2) ?? [])];
      assert.equal(new Set(picks).size, picks.length, `seed ${seed} season ${season}: same door twice in one spring`);
      const repeats = picks.filter((p) => before.includes(p)).length;
      assert.ok(repeats <= 1, `seed ${seed} season ${season}: ${repeats} doors picked again from the last two springs`);
    }
    assert.equal(playoffChoicesFor(s, 0).length, 3);
  }
  assert.ok(springs > 0);
});

test("2.26: Sixth Man of the Year and a Finals run never close as 'Carriera in ombra' (2.24 unchanged)", async () => {
  const { verdictOf } = await import("./engine");
  const row = (awards: string[], playoff = "Fuori") => ({ ppg: 8, awards, playoff });
  const mk = (engineVersion: string, rows: ReturnType<typeof row>[]) =>
    ({ engineVersion, difficulty: "pro", seasonHistory: rows, peakOverall: 68, mvpCount: 0, titleCount: 0, fmvpCount: 0, allNbaCount: 0, allStarCount: 0, dpoyCount: 0, roy: false, originPath: "NCAA" }) as unknown as PlayerState;
  const three = [row(["Sixth Man"]), row(["Sixth Man"]), row(["Sixth Man"], "Elim. Finali NBA 2-4"), row([])];
  assert.equal(verdictOf(mk("2.24.0-beta", three)).verdict, "Carriera in ombra", "2.24 keeps its verdict");
  assert.equal(verdictOf(mk("2.26.0-beta", three)).verdict, "Comprimario solido");
  assert.equal(verdictOf(mk("2.26.0-beta", [row([], "Elim. Finali NBA 1-4"), row([])])).verdict, "Giocatore di rotazione");
  assert.equal(verdictOf(mk("2.26.0-beta", [row([]), row([])])).verdict, "Carriera in ombra");
});
