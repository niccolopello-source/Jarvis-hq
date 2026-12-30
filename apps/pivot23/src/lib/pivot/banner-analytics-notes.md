# Balun banner analytics notes

Goal: collect useful data for the partner presentation (Expo / 1-2 months).

## Already present
- UTM parameters on every link (`utm_source=pivot23&utm_medium=banner&utm_campaign=expo2026&utm_content=<colorway>`)
- `trackBannerClick` and `trackBannerImpression` helpers in `banner-tracking.ts`
- Optional Vercel Analytics (`va`) hook

## Suggested additions
- Impression tracking via IntersectionObserver when the banner enters the viewport.
- Click rate per colorway.
- Language of the user at click time.
- Session / page context.

All data stays lightweight and privacy-friendly (no personal info beyond what analytics already collect).
