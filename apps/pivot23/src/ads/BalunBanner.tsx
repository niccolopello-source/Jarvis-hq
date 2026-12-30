/**
 * Custom Balun Speed / Speedy 01 rotating banner for the desktop right rail.
 * Links to balun.com with UTM tracking for data collection (Expo / partner report).
 * Falls back gracefully if images fail to load.
 * Tracks impressions via IntersectionObserver.
 */
import { useEffect, useRef, useState } from "react";
import { observeBannerImpression } from "@/lib/pivot/banner-impression";
import { trackBannerClick } from "@/lib/pivot/banner-tracking";

const BANNERS = [
  { src: "/ads/balun-speedy-red.jpg", alt: "Balun Speedy 01 – Red", colorway: "red" },
  { src: "/ads/balun-speedy-black.jpg", alt: "Balun Speedy 01 – Black", colorway: "black" },
  { src: "/ads/balun-speedy-white.jpg", alt: "Balun Speedy 01 – White", colorway: "white" },
];

const UTM = "?utm_source=pivot23&utm_medium=banner&utm_campaign=expo2026&utm_content=";

export default function BalunBanner({ lang }: { lang: string }) {
  const [idx, setIdx] = useState(0);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % BANNERS.length), 8000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return observeBannerImpression(rootRef.current, BANNERS[idx].colorway, lang);
  }, [idx, lang]);

  const current = BANNERS[idx];
  const href = `https://balun.com${UTM}${current.colorway}`;

  const track = () => {
    trackBannerClick(current.colorway, lang);
  };

  return (
    <aside ref={rootRef} className="ad-rail balun-banner" aria-label="Balun Speed">
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={track}>
        <img
          src={current.src}
          alt={current.alt}
          width={160}
          height={600}
          style={{ width: "100%", height: "auto", display: "block", borderRadius: 8 }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <span className="balun-cta">Shop Balun →</span>
      </a>
    </aside>
  );
}
