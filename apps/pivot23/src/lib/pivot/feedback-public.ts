/** Client helper: public average only. Never requests review texts. */
import { FEEDBACK_PUBLIC_THRESHOLD } from "./feedback-server-constants.ts";

export const FEEDBACK_SUMMARY_PATH = "/api/feedback/summary";

export type PublicRating =
  | { visible: true; average: number; count: number; threshold: number }
  | { visible: false };

let cached: PublicRating | null = null;
let inflight: Promise<PublicRating> | null = null;

export function resetPublicRatingCache(): void {
  cached = null;
  inflight = null;
}

function isPublicRating(value: unknown): value is { ok: true; visible: true; average: number; count: number; threshold?: number } {
  if (!value || typeof value !== "object") return false;
  const rec = value as Record<string, unknown>;
  return (
    rec.ok === true &&
    rec.visible === true &&
    typeof rec.average === "number" &&
    Number.isFinite(rec.average) &&
    rec.average >= 1 &&
    rec.average <= 5 &&
    typeof rec.count === "number" &&
    Number.isInteger(rec.count)
  );
}

export async function loadPublicRating(fetchImpl: typeof fetch = fetch): Promise<PublicRating> {
  if (cached) return cached;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetchImpl(FEEDBACK_SUMMARY_PATH, { headers: { accept: "application/json" } });
      if (!res.ok) return { visible: false };
      const data: unknown = await res.json();
      if (!isPublicRating(data)) return { visible: false };
      const threshold = typeof data.threshold === "number" && data.threshold > 0 ? data.threshold : FEEDBACK_PUBLIC_THRESHOLD;
      if (data.count < threshold) return { visible: false };
      const rating: PublicRating = {
        visible: true,
        average: Math.round(data.average * 10) / 10,
        count: data.count,
        threshold,
      };
      cached = rating;
      return rating;
    } catch {
      return { visible: false };
    }
  })();
  try {
    return await inflight;
  } finally {
    inflight = null;
  }
}
