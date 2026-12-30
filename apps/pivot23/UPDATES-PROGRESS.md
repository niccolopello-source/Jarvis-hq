# Pivot 23 — Autonomous Update Progress

## Done on branch `grok/pivot23-updates-dec30`

- Rotating Balun Speed banner for desktop right rail (`BalunBanner.tsx` + integration in `ads/index.tsx`)
  - UTM tracking + impression/click helpers (`banner-tracking.ts`)
- Base feedback/rating schema (`feedback.ts`) + `RatingStars` component
- Extra nationalities prepared (`nationalities-extra.ts` + `merge-nationalities.ts` helper)
- CSS notes for jersey number font matching logo "23"
- Procedural story uniqueness seed helper (`story-seed.ts`)
- Integration docs and restore notes

## Critical pending
- Restore `src/lib/pivot/data.ts` from main (currently placeholder). See `RESTORE-NOTE.md`.
- Then use the merge helper for nationalities.
- Wire RatingStars into the career end flow.
- Place banner images in `public/ads/`.
- i18n grammar pass.

## Next
- More narrative pool expansions.
- UI polish for number display.
- Analytics wiring.
