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
  "Il draft è passato. Adesso contava solo quello che faceva in campo.",
  "Aveva firmato. Il resto era ancora da scrivere.",
];

export const CLUTCH_LINES = [
  "In quei secondi il rumore sparisce.",
  "Ha preso la palla come se fosse sua da sempre.",
  "Il tiro è partito quando non restava più tempo per pensare.",
  "Ha guardato il tabellone e ha deciso.",
  "Nessuno lo chiamava. Lui si è chiamato da solo.",
  "Il possesso più importante della stagione è finito nelle sue mani.",
];

export const SETBACK_LINES = [
  "La panchina è stata più lunga del previsto.",
  "Un infortunio lo ha costretto a ricominciare da zero.",
  "Il coach non lo ha chiamato. Lui ha continuato a prepararsi.",
  "Le critiche sono arrivate. Le ha usate come carburante.",
  "Una stagione difficile. L'estate successiva è stata diversa.",
  "Il mercato non lo ha chiamato. Ha aspettato il momento giusto.",
];

export const AWARD_LINES = [
  "Il premio è arrivato quando quasi nessuno ci credeva più.",
  "Ha alzato il trofeo e ha pensato a tutti quelli che lo avevano detto impossibile.",
  "Non era il più spettacolare. Era il più presente.",
  "Il riconoscimento è arrivato dopo anni di lavoro silenzioso.",
  "Quando hanno chiamato il suo nome, per un secondo non ci ha creduto.",
];

export const RETIREMENT_LINES = [
  "Ha appeso le scarpe quando ha sentito che era il momento.",
  "La carriera è finita. La storia no.",
  "Ha lasciato il parquet con la testa alta.",
  "L'ultima partita è stata silenziosa. Poi è arrivato l'applauso.",
];

/** Aligned to real DifficultyId from difficulty.ts */
export const DIFFICULTY_FLAVOR: Record<string, string[]> = {
  esordio: [
    "Tutto sembrava più grande del previsto.",
    "Ogni possesso era una lezione.",
    "Il parquet lo insegnava piano, ma insegnava.",
  ],
  pro: [
    "Il ritmo era quello che conosceva. Doveva solo reggerlo.",
    "Niente regali.",
    "Il mestiere si imparava possessione dopo possesso.",
  ],
  allstar: [
    "Ogni errore costava caro.",
    "Il parquet non perdonava.",
    "I minuti si guadagnavano, non si chiedevano.",
  ],
  leggenda: [
    "Solo chi resisteva restava in piedi.",
    "Il corpo e la testa dovevano essere entrambi d'accordo.",
    "Niente alibi. Solo il parquet.",
  ],
};

export function pickFromPool(pool: string[], seed: number) {
  if (!pool.length) return "";
  return pool[Math.abs(seed) % pool.length];
}
