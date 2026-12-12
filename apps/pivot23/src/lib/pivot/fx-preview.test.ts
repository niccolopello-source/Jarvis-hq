import assert from "node:assert/strict";
import test from "node:test";
import { STORY_EVENTS } from "./data.ts";
import { withPlayer } from "./engine.ts";
import { previewChoiceFx } from "./fx-preview.ts";
import { currentRng, fallbackDraws, pick } from "./rng.ts";
import type { PlayerState } from "./types.ts";

test("preview reads the same future the click will get, then puts the stream back", () => {
  const event = STORY_EVENTS.find((e) => e.id === "an5");
  assert.ok(event);
  const read = event.choices[0]!.fx;
  const player = { coachName: "Aldo", coachTrust: 10, seed: 7, rngState: 7 } as PlayerState;
  let previewFlavor = "";
  withPlayer(player, () => {
    const before = currentRng()!.getState();
    const fx = previewChoiceFx(player, read);
    previewFlavor = fx.flavor;
    assert.equal(player.coachName, "Aldo");
    assert.equal(player.coachTrust, 10);
    assert.equal(fx.form, 0.4);
    assert.equal(currentRng()!.getState(), before);
    const live = read(player);
    assert.equal(live.flavor, previewFlavor);
    assert.notEqual(currentRng()!.getState(), before);
  });
  assert.notEqual(player.coachName, "Aldo");
  assert.equal(player.coachTrust, 52);
});

test("preview outside a career does not spend the fallback stream or the player", () => {
  const before = fallbackDraws();
  const player = { coachName: "Aldo", morale: 10 } as PlayerState;
  const fx = previewChoiceFx(player, (s) => {
    s.coachName = pick(["B", "C", "D"]);
    s.morale = 99;
    return { morale: 3, flavor: s.coachName ?? "" };
  });
  assert.equal(player.coachName, "Aldo");
  assert.equal(player.morale, 10);
  assert.equal(fx.morale, 3);
  assert.ok(fx.flavor === "B" || fx.flavor === "C" || fx.flavor === "D");
  assert.equal(fallbackDraws(), before);
});
