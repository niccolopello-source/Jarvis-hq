# Difficulty-aware narrative

Real `DifficultyId` values from `difficulty.ts`:
- `esordio` (Facile)
- `pro` (Normale)
- `allstar` (Difficile)
- `leggenda` (Estremo)

`DIFFICULTY_FLAVOR` in `narrative-pools.ts` is now aligned to these ids.

Higher difficulty should produce more realistic, higher-stakes text in cards and short lines.
