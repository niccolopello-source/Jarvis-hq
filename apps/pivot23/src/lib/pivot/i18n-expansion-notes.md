# i18n expansion notes

When adding more nationalities and unique narrative lines:

1. Italian remains the source language.
2. New strings in `narrative-pools.ts`, `nationality-flavor.ts` and card narratives need translations in EN, ES, ZH.
3. Nationality adjectives must stay consistent with gender agreement rules already present in `data.ts` / `natAdj`.
4. Prefer native review for grammar and syntax (priority request).
5. The existing `i18n-coverage.test.ts` can be extended to cover new keys.

Suggested workflow:
- Add Italian strings first.
- Generate or draft EN/ES/ZH.
- Native pass for each language.
- Update coverage tests.
