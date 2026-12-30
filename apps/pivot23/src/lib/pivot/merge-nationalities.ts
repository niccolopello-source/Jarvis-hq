/**
 * Helper to merge extra nationalities into the main data.
 * After restoring data.ts from main, import and spread these.
 */
import { EXTRA_NATIONALITIES, EXTRA_NAT_ADJECTIVE } from "./nationalities-extra";

export function withExtraNationalities(base: any[]) {
  return [...base, ...EXTRA_NATIONALITIES];
}

export function withExtraAdjectives(base: Record<string, string>) {
  return { ...base, ...EXTRA_NAT_ADJECTIVE };
}

// Usage example (after restore):
// import { NATIONALITIES, NAT_ADJECTIVE } from "./data";
// export const ALL_NATIONALITIES = withExtraNationalities(NATIONALITIES);
// export const ALL_NAT_ADJ = withExtraAdjectives(NAT_ADJECTIVE);
