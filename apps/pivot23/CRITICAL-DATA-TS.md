# CRITICAL: data.ts must be restored

On this branch `apps/pivot23/src/lib/pivot/data.ts` is currently a short placeholder string.

**One-step fix:**
```bash
git checkout main -- apps/pivot23/src/lib/pivot/data.ts
git commit -m "restore data.ts from main"
```

After that, optionally use `merge-nationalities.ts` to add the extra nationalities.

All other changes on the branch are independent and ready.
