# Engine & Feel integration notes

## Current strengths
- `feel.ts` already has rich, high-quality Italian narrative pools (season atmosphere, awards, age, chemistry, form, etc.).
- `engine.ts` handles simulation, awards, draft, offseason, etc.
- Career cards already have a stable fingerprint via `card.ts`.

## Recommended wiring for uniqueness (non-breaking)
1. In places that select a flavor line with `rand()` or `pick()`, optionally bias with:
   ```ts
   import { storySeed, seededPick } from "./story-seed";
   const seed = storySeed(player);
   const line = seededPick(pool, seed + offset);
   ```
2. For final Career Cards, call `uniqueCardNarrative` from `card-narrative.ts` and pass the result to `CareerCardEnhanced`.
3. Keep existing feel pools as the primary source; use the new lightweight pools as a complement for short unique lines and cards.

## Places to consider
- Season recap / atmosphere generation
- Award announcement flavor
- Career end / retirement text
- Final Career Card summary

This increases uniqueness per career without rewriting the existing high-quality system.
