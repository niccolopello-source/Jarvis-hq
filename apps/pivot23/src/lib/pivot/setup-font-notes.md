# Jersey number font alignment

Goal: the number shown in the setup selector and on cards should use the same visual weight as the "23" in the main logo.

## Current helpers
- `JerseyNumber` component applies tabular-nums + bold weight.
- `number-font.css` contains the class notes.

## Recommended wiring
1. Inspect the logo element in the browser (computed style).
2. Copy `font-family`, `font-weight`, `letter-spacing` into a CSS variable or directly onto `.jersey-number-display`.
3. Use `<JerseyNumber n={number} />` in the setup UI and on Career Cards.

This keeps consistency without hard-coding a specific font.
