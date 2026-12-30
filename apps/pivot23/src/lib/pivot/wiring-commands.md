# Exact wiring commands (after data.ts restore)

## 1. Restore data.ts
```bash
git checkout main -- apps/pivot23/src/lib/pivot/data.ts
git commit -m "restore data.ts from main"
```

## 2. Banner images
Place these files in `public/ads/`:
- balun-speedy-red.jpg
- balun-speedy-black.jpg
- balun-speedy-white.jpg

## 3. CSS imports
In the main CSS entry or PivotApp styles:
```css
@import "./styles/card-effects.css";
@import "./styles/number-font.css";
```

## 4. Career end rating
In the career-end screen:
```tsx
import { CareerEndRating } from "@/components/pivot/ui/CareerEndRating";

<CareerEndRating
  careerId={career.id}
  difficulty={career.difficulty}
  nationality={career.nationality}
  role={career.role}
/>
```

## 5. Final Career Card
```tsx
import { CareerCardEnhanced } from "@/components/pivot/ui/CareerCardEnhanced";
import { prepareCardReveal } from "@/lib/pivot/card-reveal";

const { narrative, hasAward } = prepareCardReveal(card);
<CareerCardEnhanced
  name={card.playerName}
  role={card.role}
  years={`${card.ageStart}–${card.ageEnd}`}
  classification={card.legacyTier}
  number={card.number}
  narrative={narrative}
  hasAward={hasAward}
/>
```

## 6. Jersey number in setup
```tsx
import { JerseyNumber } from "@/components/pivot/ui/JerseyNumber";

<JerseyNumber n={selectedNumber} />
```

## 7. Optional nationalities merge
After data.ts restore, append entries from `nationalities-extra.ts` into `NATIONALITIES` and `NAT_ADJECTIVE` in data.ts (or use the helper in `merge-nationalities.ts`).

All components are already exported from the UI index.
