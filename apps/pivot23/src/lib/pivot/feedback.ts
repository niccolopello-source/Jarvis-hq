/**
 * Career rating & feedback system.
 * - Users see only the average stars after completing at least one career.
 * - Detailed feedback is internal-only (admin / analytics).
 */
export type CareerRating = {
  careerId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string; // internal only
  difficulty: string;
  nationality: string;
  role: string;
  createdAt: string;
};

export type FeedbackStore = {
  ratings: CareerRating[];
  // Future: aggregate stats
};

export function averageStars(ratings: CareerRating[]): number | null {
  if (!ratings.length) return null;
  const sum = ratings.reduce((a, r) => a + r.stars, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

export function userVisibleRating(ratings: CareerRating[]): { average: number | null; count: number } {
  const completed = ratings; // filter by user completed careers later
  return {
    average: averageStars(completed),
    count: completed.length,
  };
}

// Persistence: localStorage key "pivot23-feedback" or server later.
export const FEEDBACK_KEY = "pivot23-feedback-v1";
