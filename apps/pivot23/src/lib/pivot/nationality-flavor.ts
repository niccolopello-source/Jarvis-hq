/**
 * Lightweight nationality flavor that can be mixed into unique narratives.
 * Complements the existing system; does not replace feel.ts.
 */
export const NATIONALITY_FLAVOR: Record<string, string[]> = {
  Italia: [
    "Il parquet italiano lo aveva preparato. Il resto lo ha fatto da solo.",
    "Da un campetto a una maglia che pesa.",
  ],
  Spagna: [
    "Il gioco di squadra lo aveva nel sangue. Poi ha imparato a decidere da solo.",
  ],
  Francia: [
    "Fisico e tecnica. Il parquet ha dovuto scegliere quale dei due contava di più.",
  ],
  Serbia: [
    "Il carattere non si discute. Il parquet lo ha confermato.",
  ],
  USA: [
    "Il draft era solo l'inizio. Il resto lo ha scritto possessione dopo possesso.",
  ],
  // Extend as needed for the extra nationalities
};

export function nationalityLine(nationality: string, seed: number) {
  const pool = NATIONALITY_FLAVOR[nationality];
  if (!pool || !pool.length) return "";
  return pool[Math.abs(seed) % pool.length];
}
