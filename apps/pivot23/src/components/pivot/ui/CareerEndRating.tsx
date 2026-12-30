/**
 * Shown at career end. User can rate; only the average is visible later.
 * Detailed comments stay internal.
 */
import { useState } from "react";
import { RatingStars } from "./RatingStars";
import { saveRating } from "@/lib/pivot/career-end-rating";

export function CareerEndRating({
  careerId,
  difficulty,
  nationality,
  role,
  onDone,
}: {
  careerId: string;
  difficulty: string;
  nationality: string;
  role: string;
  onDone?: () => void;
}) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (stars < 1) return;
    saveRating({
      careerId,
      stars: stars as 1 | 2 | 3 | 4 | 5,
      comment: comment.trim() || undefined,
      difficulty,
      nationality,
      role,
    });
    setSent(true);
    onDone?.();
  };

  if (sent) {
    return <p className="rating-thanks">Grazie per il feedback.</p>;
  }

  return (
    <div className="career-end-rating">
      <p>Come valuti questa carriera?</p>
      <RatingStars value={stars} onChange={setStars} />
      <textarea
        placeholder="Commento (opzionale, solo per noi)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        style={{ width: "100%", marginTop: 8 }}
      />
      <button type="button" onClick={submit} disabled={stars < 1}>
        Invia
      </button>
    </div>
  );
}
