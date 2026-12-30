# Wiring checklist

After restoring `data.ts` from main, the following can be wired incrementally:

1. **Banner images**
   - Place `balun-speedy-red.jpg`, `balun-speedy-black.jpg`, `balun-speedy-white.jpg` in `public/ads/`

2. **Career end rating**
   - Import and render `<CareerEndRating />` when a career finishes
   - Pass `careerId`, `difficulty`, `nationality`, `role`

3. **Final Career Card**
   - Use `prepareCardReveal(card)` and render `<CareerCardEnhanced />` with the returned narrative and hasAward

4. **Jersey number**
   - Replace plain number displays in setup with `<JerseyNumber n={number} />`
   - Ensure CSS from `number-font.css` is loaded

5. **CSS**
   - Import `card-effects.css` and `number-font.css`

6. **Nationalities**
   - After data.ts restore, use `merge-nationalities.ts` or manually append from `nationalities-extra.ts`

All components and helpers are already exported or ready to import.
