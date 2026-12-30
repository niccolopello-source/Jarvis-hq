# Pivot 23 — Autonomous Update Progress

## Done on branch `grok/pivot23-updates-dec30`

- Rotating Balun Speed banner for desktop right rail (`BalunBanner.tsx` + integration)
  - UTM tracking + impression/click helpers (`banner-tracking.ts`)
- Base feedback/rating schema (`feedback.ts`) + `RatingStars` component
- Extra nationalities prepared (`nationalities-extra.ts` + `merge-nationalities.ts`)
- CSS notes + `JerseyNumber` component for matching the logo "23" font
- Procedural story uniqueness seed helper (`story-seed.ts`)
- Integration docs and critical restore notes

## Critical pending
- Restore `src/lib/pivot/data.ts` from main (placeholder). See `CRITICAL-DATA-TS.md` and `RESTORE-NOTE.md`.
- Wire RatingStars and JerseyNumber into the setup / end screens.
- Place banner images in `public/ads/`.
- i18n grammar pass.

## Next
- Narrative pool expansions using the seed helper.
- More UI wiring.
