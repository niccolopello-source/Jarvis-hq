import test from "node:test";
import assert from "node:assert/strict";
import { SERIES_LOSS_LINES, SERIES_LOSS_LINES_226 } from "./league";
import { createRng, runWithRng } from "./rng";
import { summerFeel, summerFeelPool226 } from "./feel";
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

test("2.26 summer pool drops a repeated beat clause and a streetball line about staff", () => {
  const charity = [
    "Hai giocato per altri. Il gesto è rimasto tuo, la sera è stata di qualcun altro.",
    "Un palazzetto pieno, niente classifica. Sei tornato più leggero.",
  ];
  assert.deepEqual(
    summerFeelPool226(charity, "Una gara di beneficenza, già giocata. Sei tornato più leggero.", "Beneficenza, già giocata"),
    [charity[0]],
  );
  const gym = [
    "Hai chiuso luglio in palestra. Lo staff, a settembre, lo capisce dal passo.",
    "Il telefono è rimasto in borsa. La palla, no.",
    "Sudore senza pubblico. A ottobre si vede chi ha lavorato per davvero.",
  ];
  assert.deepEqual(
    summerFeelPool226(gym, "Senza staff, solo tiri. Una fame dritta, e tu sei tornato con le mani segnate.", "Asfalto storto, un luglio tenuto"),
    [gym[1]],
  );
  assert.deepEqual(summerFeelPool226(gym, "Tre settimane sporche. A ottobre si vedrà se sono bastate.", "Lavoro sul ruolo"), gym);
  for (const line of summerFeelPool226(gym, "Senza staff, solo tiri.", "Asfalto")) assert.ok(gym.includes(line));
});

test("2.26 summer feel may show another existing line, and does not take a second draw", () => {
  const label = "Beneficenza, già giocata";
  const beat = "Una gara di beneficenza, già giocata. Sei tornato più leggero.";
  const play = (engineVersion: string, seed: number) => {
    const s = {
      engineVersion,
      age: 26,
      team: { city: "Milano", name: "Lab" },
      devLog: [{ season: 1, label, line: beat, before: 70, after: 70 }],
      heardLines: [] as string[],
    } as unknown as PlayerState;
    const rng = createRng(seed);
    let text = "";
    runWithRng(rng, () => {
      text = summerFeel(s, label);
    });
    return { text, state: rng.getState(), heard: [...(s.heardLines ?? [])] };
  };
  let swapped = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const old = play("2.24.0-beta", seed);
    const neu = play("2.26.0-beta", seed);
    assert.equal(neu.state, old.state, `seed ${seed} rng`);
    assert.deepEqual(neu.heard, old.heard, `seed ${seed} heard`);
    assert.equal(neu.heard.length, 1, `seed ${seed} still one draw`);
    if (old.text.includes("più leggero")) {
      swapped++;
      assert.equal(neu.text.includes("più leggero"), false, `seed ${seed}`);
      assert.match(neu.text, /qualcun altro/);
    } else {
      assert.equal(neu.text, old.text, `seed ${seed}`);
    }
  }
  assert.ok(swapped > 0, "the sample never drew the repeated clause");
  const withBeat = play("2.26.0-beta", 3);
  const bare = {
    engineVersion: "2.26.0-beta",
    age: 26,
    team: { city: "Milano", name: "Lab" },
    devLog: [],
    heardLines: [] as string[],
  } as unknown as PlayerState;
  const rng = createRng(3);
  runWithRng(rng, () => {
    summerFeel(bare, label);
  });
  assert.equal(rng.getState(), withBeat.state, "a missing beat does not add a draw");
  assert.deepEqual([...(bare.heardLines ?? [])], withBeat.heard);
});
