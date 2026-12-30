# CRITICAL: data.ts must be restored

On this branch `apps/pivot23/src/lib/pivot/data.ts` is currently a short placeholder string.

**To fix immediately (recommended):**
```bash
git checkout main -- apps/pivot23/src/lib/pivot/data.ts
git add apps/pivot23/src/lib/pivot/data.ts
git commit -m "restore data.ts from main"
```

Then optionally merge extra nationalities from `nationalities-extra.ts` using the helper in `merge-nationalities.ts`.

All other work on the branch is independent and safe.

The clean file content from main is available if a full rewrite is preferred.
