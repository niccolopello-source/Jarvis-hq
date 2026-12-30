/**
 * Base narrative pools that can be selected by storySeed for uniqueness.
 * Expand these over time for more variety based on difficulty / nationality / role.
 */
export const INTRO_FLAVOR = [
  "Il parquet lo conosceva già. Il resto doveva ancora impararlo.",
  "Aveva il numero sulla schiena e una sola cosa in testa: restare.",
  "Non era il più alto, non era il più veloce. Era quello che non smetteva.",
  "La prima volta che ha toccato il parquet da professionista ha sentito il peso.",
  "Qualcuno gli ha detto che non ce l'avrebbe fatta. Ha annuito e ha continuato.",
];

export const CLUTCH_LINES = [
  "In quei secondi il rumore sparisce.",
  "Ha preso la palla come se fosse sua da sempre.",
  "Il tiro è partito quando non restava più tempo per pensare.",
  "Ha guardato il tabellone e ha deciso.",
];

export const SETBACK_LINES = [
  "La panchina è stata più lunga del previsto.",
  "Un infortunio lo ha costretto a ricominciare da zero.",
  "Il coach non lo ha chiamato. Lui ha continuato a prepararsi.",
  "Le critiche sono arrivate. Le ha usate come carburante.",
];

export const AWARD_LINES = [
  "Il premio è arrivato quando quasi nessuno ci credeva più.",
  "Ha alzato il trofeo e ha pensato a tutti quelli che lo avevano detto impossibile.",
  "Non era il più spettacolare. Era il più presente.",
];

export function pickFromPool(pool: string[], seed: number) {
  if (!pool.length) return "";
  return pool[Math.abs(seed) % pool.length];
}
