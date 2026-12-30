# Attention — data.ts needs restore

During an expansion attempt the file `apps/pivot23/src/lib/pivot/data.ts` was overwritten.

**To fix:**
1. Checkout the file from main:
   ```bash
   git checkout main -- apps/pivot23/src/lib/pivot/data.ts
   ```
2. Then merge the extra nationalities from `nationalities-extra.ts` into `NATIONALITIES` and `NAT_ADJECTIVE`.

The Balun banner changes and other docs are safe and ready.

Expanded list is prepared in `nationalities-extra.ts`.