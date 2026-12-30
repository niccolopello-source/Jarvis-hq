# Feel.ts integration notes

`feel.ts` already contains rich, high-quality Italian narrative pools for season atmosphere, awards, age, chemistry, form, etc.

## How to enrich uniqueness
- Prefer the existing pools in `feel.ts` (they are already excellent and difficulty-aware in spirit).
- Use `storySeed` from `story-seed.ts` as an additional selector when multiple lines are equally valid, so careers feel more distinct.
- The new `narrative-pools.ts` and `card-narrative.ts` are lightweight complements for final Career Cards and short unique lines.
- Do not replace the existing feel system; extend it.

## Suggested next wiring
In places that currently call `pick` or `rand` for flavor, optionally bias with `seededPick(pool, storySeed(player) + offset)`.

This keeps the current high quality while increasing uniqueness per career.
