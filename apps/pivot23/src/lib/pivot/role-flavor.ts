/**
 * Lightweight role flavor that can be mixed into unique narratives.
 * Complements feel.ts and nationality flavor.
 */
export const ROLE_FLAVOR: Record<string, string[]> = {
  PG: [
    "Il ritmo della partita passava dalle sue mani.",
    "Organizzava, poi decideva.",
  ],
  SG: [
    "Il tiro era la voce. Il resto lo imparava in campo.",
  ],
  SF: [
    "Due lati del campo. Una sola responsabilità: esserci.",
  ],
  PF: [
    "Il contatto non lo spaventava. Lo usava.",
  ],
  C: [
    "Il vetro e il pitturato erano casa sua.",
  ],
};

export function roleLine(role: string, seed: number) {
  const pool = ROLE_FLAVOR[role];
  if (!pool || !pool.length) return "";
  return pool[Math.abs(seed) % pool.length];
}
