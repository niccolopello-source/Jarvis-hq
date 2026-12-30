/**
 * Lightweight helper for revealing a Career Card with unique narrative
 * and optional award glow. Performance-friendly.
 */
import { uniqueCardNarrative } from "./card-narrative";
import type { CareerCard } from "./card";

export function prepareCardReveal(card: CareerCard & {
  careerId: string;
  difficulty: string;
  number: number;
}) {
  const narrative = uniqueCardNarrative(card);
  const hasAward = (card.mvps ?? 0) > 0 || (card.championships ?? 0) > 0;
  return {
    narrative,
    hasAward,
    className: hasAward ? "has-award" : "",
  };
}
