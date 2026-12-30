# Banner images for Balun

Place these files in `public/ads/`:

- `balun-speedy-red.jpg`
- `balun-speedy-black.jpg`
- `balun-speedy-white.jpg`

Recommended size: vertical, around 160x600 or similar aspect.
Optimize for web (WebP or compressed JPEG).

The `BalunBanner` component will rotate them every 8 seconds and link to balun.com with UTM parameters.

If an image fails to load it is hidden gracefully.
