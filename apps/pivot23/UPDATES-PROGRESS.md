# Pivot 23 — Autonomous Update Progress

## Done on branch `grok/pivot23-updates-dec30`

- Rotating Balun Speed banner for desktop right rail (`BalunBanner.tsx` + integration)
  - UTM tracking + impression/click helpers (`banner-tracking.ts`)
  - Image placement notes
- Base feedback/rating schema (`feedback.ts`) + `RatingStars` component
- Career-end rating persistence helper (`career-end-rating.ts`)
- `CareerEndRating` UI component
- Extra nationalities prepared (`nationalities-extra.ts` + `merge-nationalities.ts`)
- CSS notes + `JerseyNumber` component for matching the logo "23" font
- Procedural story uniqueness seed helper (`story-seed.ts`)
- Expanded narrative pools with difficulty flavor (`narrative-pools.ts`)
- Example wiring of seed into narrative selection (`wire-story-seed.ts`)
- i18n review notes
- Palette refinement notes (Torino red anchor)
- Integration docs and critical restore notes
- New components exported from UI index
- Running questions log

## Critical pending
- Restore `src/lib/pivot/data.ts` from main (placeholder). See `CRITICAL-DATA-TS.md` and `RESTORE-NOTE.md`.
- Wire RatingStars / CareerEndRating and JerseyNumber into the setup / end screens.
- Place banner images in `public/ads/`.
- Full i18n grammar pass.

## Next
- More narrative expansions.
- UI wiring.
