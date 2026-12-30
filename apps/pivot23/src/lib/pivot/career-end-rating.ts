/**
 * Helpers to record a rating when a career ends.
 * Users see only the average; detailed comments stay internal.
 */
import type { CareerRating } from "./feedback";
import { FEEDBACK_KEY } from "./feedback";

export function loadRatings(): CareerRating[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRating(rating: Omit<CareerRating, "createdAt">) {
  if (typeof window === "undefined") return;
  const all = loadRatings();
  const entry: CareerRating = {
    ...rating,
    createdAt: new Date().toISOString(),
  };
  all.push(entry);
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(all));
  } catch {
    // storage full or private mode
  }
}

export function visibleAverage() {
  const ratings = loadRatings();
  if (!ratings.length) return null;
  const sum = ratings.reduce((a, r) => a + r.stars, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}
