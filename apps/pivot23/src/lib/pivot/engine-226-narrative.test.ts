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

test("2.26: the summer feel never repeats a beat clause nor talks about staff after a streetball summer", async () => {
  const { summerFeelPool226 } = await import("./feel");
  const charity = ["Hai giocato per altri. Il gesto è rimasto tuo, la sera è stata di qualcun altro.", "Un palazzetto pieno, niente classifica. Sei tornato più leggero."];
  assert.deepEqual(summerFeelPool226(charity, "Una gara di beneficenza, già giocata. Sei tornato più leggero.", "Beneficenza, già giocata"), [charity[0]]);
  const gym = ["Hai chiuso luglio in palestra. Lo staff, a settembre, lo capisce dal passo.", "Il telefono è rimasto in borsa. La palla, no.", "Sudore senza pubblico. A ottobre si vede chi ha lavorato per davvero."];
  assert.deepEqual(summerFeelPool226(gym, "Senza staff, solo tiri. Una fame dritta, e tu sei tornato con le mani segnate.", "Asfalto storto, un luglio tenuto"), [gym[1]]);
  assert.deepEqual(summerFeelPool226(gym, "Tre settimane sporche. A ottobre si vedrà se sono bastate.", "Lavoro sul ruolo"), gym);
});
