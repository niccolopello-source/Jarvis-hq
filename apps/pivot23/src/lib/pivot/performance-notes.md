# Performance notes

- Unique narrative generation is pure and cheap (seeded pick from small pools).
- Award glow uses a simple CSS box-shadow; no canvas or heavy animation by default.
- Particle systems and motion blur should be:
  - Opt-in or triggered only on major awards
  - Progressive enhancement
  - Disabled or reduced under `prefers-reduced-motion`
- Banner rotation is a simple interval (8s); no heavy assets required.
- All new helpers are tree-shakeable and do not affect the hot path of the simulation engine.

Keep the current Pivot 23 feel: refined, not heavier.
