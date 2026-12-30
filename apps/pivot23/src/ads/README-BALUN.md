# Balun Banner Integration Notes

## Component
`src/ads/BalunBanner.tsx` — rotating banner for desktop right rail.

## Integration
In the parent that renders `AdRail` (likely in `PivotApp.tsx` or layout), on the right side render:

```tsx
import BalunBanner from "../ads/BalunBanner";

// Inside desktop layout, right rail:
<BalunBanner lang={lang} />
```

Or extend `AdRail` to accept a `custom` prop that replaces the AdSense slot with the Balun banner when desired.

## Assets
Place these images in `public/ads/`:
- `balun-speedy-red.jpg`
- `balun-speedy-black.jpg`
- `balun-speedy-white.jpg`

Recommended size: 160x600 or similar vertical aspect. Optimize for web.

## Tracking
- Links use UTM parameters for balun.com.
- Click events can be sent to Vercel Analytics (`va`) if available.
- Impression tracking can be added via IntersectionObserver later.

## Next
- Wire into the main layout.
- Add more colorways as needed.
- Test on desktop widths >= 1280px.
