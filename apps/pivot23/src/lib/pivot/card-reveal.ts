/**
 * Lightweight helper for revealing a Career Card with unique narrative
 * and optional award glow. Performance-friendly and reduced-motion aware.
 */
import { uniqueCardNarrative } from "./card-narrative";
import { awardGlowClass } from "./reduced-motion";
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
    className: awardGlowClass(hasAward),
  };
}
