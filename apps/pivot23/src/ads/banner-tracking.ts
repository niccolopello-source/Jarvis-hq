/**
 * Lightweight impression tracking for the Balun banner.
 * Can be wired to Vercel Analytics or a simple endpoint later.
 */
export function trackBannerImpression(colorway: string, lang: string) {
  if (typeof window === "undefined") return;
  const payload = {
    event: "balun_banner_impression",
    colorway,
    lang,
    ts: Date.now(),
    page: window.location.pathname,
  };
  // Prefer Vercel Analytics if present
  if ((window as any).va) {
    (window as any).va("event", payload);
    return;
  }
  // Fallback: console or future beacon
  if (import.meta.env.DEV) {
    console.debug("[balun]", payload);
  }
}

export function trackBannerClick(colorway: string, lang: string) {
  if (typeof window === "undefined") return;
  const payload = {
    event: "balun_banner_click",
    colorway,
    lang,
    ts: Date.now(),
  };
  if ((window as any).va) {
    (window as any).va("event", payload);
  }
}
