# Award effects on Career Cards

When a career has major awards (MVP, championships, DPOY, etc.):

- Use the `.has-award` class on `CareerCardEnhanced` for the soft Torino-red glow already defined in `card-effects.css`.
- Optional particle layer: a lightweight CSS or canvas particle system can be added later on award moments only.
- Motion blur on the card should be subtle and only during the reveal animation of high-stakes cards.
- Keep performance light: no heavy particle systems on every card.

Suggested trigger:
```tsx
<CareerCardEnhanced
  hasAward={card.mvps > 0 || card.championships > 0}
  narrative={uniqueCardNarrative(card)}
  ...
/>
```

This aligns with the request for particle effects on awards/cards while preserving the current style.
