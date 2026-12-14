import { displayOverall } from "./peak";

/**
 * Peak OVR as shown at the end of a career: the best OVR of the seasons table.
 * PlayerState.peakOverall also records mid-season values the table never shows,
 * so it can exceed every row. Display only: the engine value is untouched and
 * still drives legacy verdicts, labs and saves. Falls back to the stored peak
 * when no season row carries a finite OVR (empty or legacy-compacted history).
 */
export function displayedPeak(rows: ReadonlyArray<{ overall?: unknown }> | null | undefined, storedPeak: number): number {
  let best = -Infinity;
  for (const r of rows ?? []) {
    const n = Number(r?.overall);
    if (Number.isFinite(n)) best = Math.max(best, displayOverall(n));
  }
  return Number.isFinite(best) ? best : displayOverall(storedPeak);
}

export type TrajectoryConfidence = "none" | "early" | "forming" | "clear";

/** What the player may be told about the ceiling while the career is still open. */
export interface TrajectoryRead {
  seasons: number;
  /** Best displayed overall of finished seasons. Null before the first one. */
  bestSoFar: number | null;
  confidence: TrajectoryConfidence;
  /**
   * Uncertainty around bestSoFar, in overall points. Zero before any season
   * and once the read is clear. Never a hidden potential and never a promise.
   */
  band: number;
}

/**
 * Gradual, evidence-only read of the career so far.
 * It does not take potential, peakOverall, or any future season. A clear read
 * is the best season already played, not a ceiling.
 */
export function trajectoryOf(
  rows: ReadonlyArray<{ overall?: unknown }> | null | undefined,
): TrajectoryRead {
  let seasons = 0;
  let best = -Infinity;
  for (const r of rows ?? []) {
    const n = Number(r?.overall);
    if (!Number.isFinite(n)) continue;
    seasons += 1;
    best = Math.max(best, displayOverall(n));
  }
  if (seasons === 0) return { seasons: 0, bestSoFar: null, confidence: "none", band: 0 };
  if (seasons >= 6) return { seasons, bestSoFar: best, confidence: "clear", band: 0 };
  if (seasons >= 3) return { seasons, bestSoFar: best, confidence: "forming", band: 4 };
  return { seasons, bestSoFar: best, confidence: "early", band: 8 };
}
