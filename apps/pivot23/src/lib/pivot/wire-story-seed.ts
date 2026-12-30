/**
 * Example wiring of storySeed + narrative pools.
 * Use this pattern where stories are selected so each career is unique.
 */
import { storySeed, seededPick } from "./story-seed";
import { INTRO_FLAVOR, CLUTCH_LINES, SETBACK_LINES, AWARD_LINES, RETIREMENT_LINES } from "./narrative-pools";

export function uniqueIntro(player: {
  careerId: string;
  difficulty: string;
  nationality: string;
  role: string;
  number: number;
}) {
  const seed = storySeed(player);
  return seededPick(INTRO_FLAVOR, seed);
}

export function uniqueClutch(player: Parameters<typeof uniqueIntro>[0]) {
  const seed = storySeed(player) + 17;
  return seededPick(CLUTCH_LINES, seed);
}

export function uniqueSetback(player: Parameters<typeof uniqueIntro>[0]) {
  const seed = storySeed(player) + 31;
  return seededPick(SETBACK_LINES, seed);
}

export function uniqueAward(player: Parameters<typeof uniqueIntro>[0]) {
  const seed = storySeed(player) + 47;
  return seededPick(AWARD_LINES, seed);
}

export function uniqueRetirement(player: Parameters<typeof uniqueIntro>[0]) {
  const seed = storySeed(player) + 61;
  return seededPick(RETIREMENT_LINES, seed);
}
