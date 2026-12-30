# PR Summary — Pivot 23 updates (30 Dec 2026)

## Overview
Incremental improvements for the official Pivot 23 site, focused on:
- Balun partner banner with tracking for Expo data collection
- Unique procedural narrative for careers and final Career Cards
- Star rating system (average visible, detailed feedback internal)
- Jersey number font consistency with the logo
- Extra nationalities prepared
- Lightweight visual refinements (award glow, reduced-motion aware)

## Key files added / updated
- Banner: `src/ads/BalunBanner.tsx`, `src/ads/index.tsx`, tracking helpers
- Narrative: `story-seed.ts`, `narrative-pools.ts`, `card-narrative.ts`, `nationality-flavor.ts`, `role-flavor.ts`
- Cards: `CareerCardEnhanced.tsx`, `card-reveal.ts`, `card-effects.css`
- Rating: `feedback.ts`, `career-end-rating.ts`, `CareerEndRating.tsx`, `RatingStars.tsx`
- Number: `JerseyNumber.tsx`, `number-font.css`
- Nationalities: `nationalities-extra.ts`, `merge-nationalities.ts`
- Docs: progress, checklist, wiring examples, final status, critical restore notes

## Critical action before merge
Restore `src/lib/pivot/data.ts` from main (currently a placeholder).

## Testing
All new code is additive and tree-shakeable. No changes to the simulation hot path. Ready for incremental wiring and review.
