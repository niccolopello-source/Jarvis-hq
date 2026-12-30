/**
 * Lightweight impression tracking for the Balun banner using IntersectionObserver.
 * Call from BalunBanner when the element mounts.
 */
import { trackBannerImpression } from "./banner-tracking";

export function observeBannerImpression(
  el: HTMLElement | null,
  colorway: string,
  lang: string,
) {
  if (!el || typeof IntersectionObserver === "undefined") return () => {};

  let fired = false;
  const obs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !fired) {
          fired = true;
          trackBannerImpression(colorway, lang);
          obs.disconnect();
        }
      }
    },
    { threshold: 0.5 },
  );
  obs.observe(el);
  return () => obs.disconnect();
}
