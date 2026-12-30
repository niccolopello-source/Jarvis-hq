/**
 * Generates a unique, realistic narrative summary for the final Career Card
 * based on difficulty, nationality, role and career facts.
 * Uses storySeed so every card is distinct.
 */
import { storySeed, seededPick } from "./story-seed";
import { INTRO_FLAVOR, AWARD_LINES, RETIREMENT_LINES, DIFFICULTY_FLAVOR } from "./narrative-pools";
import { nationalityLine } from "./nationality-flavor";
import { roleLine } from "./role-flavor";
import type { CareerCard } from "./card";

export function uniqueCardNarrative(card: CareerCard & {
  careerId: string;
  difficulty: string;
  number: number;
}) {
  const seed = storySeed({
    careerId: card.careerId,
    difficulty: card.difficulty,
    nationality: card.nationality,
    role: card.role,
    number: card.number,
  });

  const intro = seededPick(INTRO_FLAVOR, seed);
  const close = seededPick(RETIREMENT_LINES, seed + 13);
  const difficultyLine = DIFFICULTY_FLAVOR[card.difficulty]?.[seed % 2] ?? "";
  const natLine = nationalityLine(card.nationality, seed + 7);
  const rLine = roleLine(card.role, seed + 11);
  const awardLine = card.mvps > 0 || card.championships > 0
    ? seededPick(AWARD_LINES, seed + 29)
    : "";

  const parts = [
    intro,
    natLine,
    rLine,
    difficultyLine,
    `${card.seasons} stagioni, picco ${card.peakOverall}.`,
    awardLine,
    close,
  ].filter(Boolean);

  return parts.join(" ");
}
