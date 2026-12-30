# Expo / partner data collection

The Balun banner is instrumented for the upcoming presentation:

- Every click carries UTM parameters (`utm_source=pivot23&utm_medium=banner&utm_campaign=expo2026&utm_content=<colorway>`)
- Impression tracking via IntersectionObserver (fires once per banner view)
- Click tracking via `trackBannerClick`
- Optional Vercel Analytics hook already present

Data points available for the report:
- Impressions per colorway
- Clicks per colorway
- Language of the user at the time of interaction
- Approximate time on page (if analytics is connected)

All tracking is lightweight and privacy-friendly.
