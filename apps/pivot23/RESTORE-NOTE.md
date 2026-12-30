# data.ts restore required

The file `apps/pivot23/src/lib/pivot/data.ts` on this branch is currently a placeholder and must be restored.

**Quick fix (recommended):**
```bash
git checkout main -- apps/pivot23/src/lib/pivot/data.ts
git add apps/pivot23/src/lib/pivot/data.ts
git commit -m "restore data.ts from main"
```

Then merge the extra nationalities from `nationalities-extra.ts` into `NATIONALITIES` and `NAT_ADJECTIVE`.

All other changes on the branch (Balun banner, feedback schema, docs) are safe.
