# CRITICAL: data.ts must be restored

On this branch `apps/pivot23/src/lib/pivot/data.ts` is currently a short placeholder string.

**To fix immediately:**
```bash
git checkout main -- apps/pivot23/src/lib/pivot/data.ts
git commit -m "restore data.ts from main"
```

Then import the helpers from `merge-nationalities.ts` or manually append the contents of `nationalities-extra.ts`.

All other work on the branch is independent and safe.
