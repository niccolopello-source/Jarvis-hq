# Pivot 23 — Autonomous Update Progress

## Done on branch `grok/pivot23-updates-dec30`

- Rotating Balun Speed banner for desktop right rail (`BalunBanner.tsx` + integration)
  - UTM tracking + impression/click helpers (`banner-tracking.ts`)
  - IntersectionObserver impression tracking (`banner-impression.ts`)
  - Image placement notes
  - Analytics notes for data collection
  - Expo / partner data collection notes
- Base feedback/rating schema (`feedback.ts`) + `RatingStars` component
- Career-end rating persistence helper (`career-end-rating.ts`)
- `CareerEndRating` UI component
- Rating visibility notes
- Extra nationalities prepared (`nationalities-extra.ts` + `merge-nationalities.ts`)
- Light nationality flavor lines (`nationality-flavor.ts`)
- Light role flavor lines (`role-flavor.ts`)
- CSS notes + `JerseyNumber` component for matching the logo "23" font
- Setup font alignment notes
- CSS integration notes for enhanced cards
- Procedural story uniqueness seed helper (`story-seed.ts`)
- Expanded narrative pools with real DifficultyId flavor (`narrative-pools.ts`)
- Example wiring of seed into narrative selection (`wire-story-seed.ts`)
- Unique narrative summary for career cards with nationality + role flavor (`card-narrative.ts`)
- Light card reveal helper with reduced-motion (`card-reveal.ts` + `reduced-motion.ts`)
- Enhanced CareerCard with narrative + award glow notes (`CareerCardEnhanced.tsx` + `card-effects.css`)
- Award effects notes (particles / glow on high-stakes cards)
- Lightweight award particle stub (ready for future expansion)
- Engine & feel integration notes (extend, don't replace)
- Performance notes (keep effects light)
- Practical wiring examples (`wiring-examples.ts`)
- Practical wiring checklist
- Exact wiring commands (after data.ts restore)
- Prioritized next steps
- i18n review and expansion notes
- Palette refinement notes (Torino red anchor)
- Analysis summary and resolution status
- Final status document
- PR summary
- Integration docs and critical restore notes (one-step git checkout)
- Branch ready status
- New components exported from UI index
- Running questions log
- Autonomous work log

## Critical pending
- Restore `src/lib/pivot/data.ts` from main (placeholder). One-step: `git checkout main -- apps/pivot23/src/lib/pivot/data.ts`
- Wire RatingStars / CareerEndRating, JerseyNumber and CareerCardEnhanced into the screens.
- Place banner images in `public/ads/`.
- Full i18n grammar pass.

## Next
- More engine / feel integration points for uniqueness.
- UI wiring.
