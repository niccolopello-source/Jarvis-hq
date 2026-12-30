/**
 * Seed helpers for procedural narrative uniqueness.
 * Ensures different difficulty / nationality / role combinations produce distinct story flavor.
 */
export function storySeed(player: {
  careerId: string;
  difficulty: string;
  nationality: string;
  role: string;
  number: number;
}) {
  // Simple deterministic seed from career facts
  const base = `${player.careerId}|${player.difficulty}|${player.nationality}|${player.role}|${player.number}`;
  let h = 0;
  for (let i = 0; i < base.length; i++) {
    h = (h * 31 + base.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function seededPick<T>(arr: T[], seed: number): T {
  if (!arr.length) throw new Error("empty array");
  return arr[seed % arr.length];
}

/** Example: vary a story pool by seed so each career feels unique. */
export function uniqueLine(pool: string[], seed: number, fallback: string) {
  return seededPick(pool, seed) || fallback;
}
