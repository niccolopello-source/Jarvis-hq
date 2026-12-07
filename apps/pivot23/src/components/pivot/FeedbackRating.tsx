import { useEffect, useId, useState } from "react";
import { loadPublicRating, type PublicRating } from "@/lib/pivot/feedback-public.ts";
import { NUMBER_LOCALE, tf, useLang } from "@/lib/pivot/i18n.ts";

const STAR_PATH = "M12 2.8l2.62 6.28 6.88.62-5.22 4.52 1.58 6.7L12 17.9 6.14 20.92l1.58-6.7L2.5 9.7l6.88-.62z";

function formatAverage(average: number, lang: string): string {
  return average.toLocaleString(NUMBER_LOCALE[lang as keyof typeof NUMBER_LOCALE] ?? "it-IT", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export function FeedbackRating({ className = "" }: { className?: string }) {
  const lang = useLang();
  const uid = useId().replace(/:/g, "");
  const [rating, setRating] = useState<PublicRating>({ visible: false });

  useEffect(() => {
    let alive = true;
    void loadPublicRating().then((next) => {
      if (alive) setRating(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!rating.visible) return null;

  const averageText = formatAverage(rating.average, lang);
  const label = tf("feedbackAverageLabel", { average: averageText, n: rating.count }, lang);

  return (
    <p className={`fb-public ${className}`.trim()} data-feedback="public-rating" aria-label={label} role="status">
      <span className="fb-public-inner">
        <span className="fb-public-stars" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
          const fill = Math.max(0, Math.min(1, rating.average - index));
          const clip = `${uid}-${index}`;
          return (
            <svg key={index} className="fb-public-star" viewBox="0 0 24 24">
              <defs>
                <clipPath id={clip}>
                  <rect x="0" y="0" width={fill * 24} height="24" />
                </clipPath>
              </defs>
              <path d={STAR_PATH} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              <path d={STAR_PATH} fill="currentColor" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" clipPath={`url(#${clip})`} />
            </svg>
          );
        })}
      </span>
        <span className="fb-public-meta">{tf("feedbackAverage", { average: averageText }, lang)}</span>
        <span className="fb-public-count">· {tf("feedbackAverageCount", { n: rating.count }, lang)}</span>
      </span>
    </p>
  );
}
