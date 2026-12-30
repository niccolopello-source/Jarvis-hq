# i18n Review Notes

Priority: native-level review for all languages (IT source, EN, ES, ZH).

## Areas to check
- Grammar, syntax, gender agreement (especially Italian and Spanish)
- Consistency of tone (sports narrative, not too formal, not too slangy)
- Award names, role labels, nationality adjectives
- Error messages and UI microcopy
- Narrative pools once expanded

## Suggested process
1. Extract all user-facing strings from `i18n.ts` and related files.
2. Native review pass for each language.
3. Fix in place, keep Italian as source of truth where possible.
4. Add tests for coverage (already present in `i18n-coverage.test.ts`).

More nationalities will require corresponding adjective updates in all languages.
