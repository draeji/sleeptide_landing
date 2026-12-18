# Sleeptide landing page

The marketing site for Sleeptide: a home page and the privacy policy. Plain static HTML and CSS with no build step, no JavaScript, no cookies and no third-party requests. Fonts (Quicksand and Manrope, SIL Open Font License) and pictures are served from this repository.

The design follows the Sleeptide marketing design language (`docs/design/MARKETING_DESIGN.md` in the app repository, ADR 0110), which is based on the app's Cozy Night theme.

## Layout

```
public/                 everything Cloudflare serves
  index.html            home page
  privacy/index.html    privacy policy (/privacy/)
  404.html              not-found page
  _headers              security and cache headers (Cloudflare Pages)
  robots.txt            points to sitemap.xml (home and privacy policy)
  favicon.svg           logo favicon, switches to the light-stroke logo in dark mode
  favicon.png           48 px fallback; apple-touch-icon.png is the app icon
  assets/css/site.css   all styles
  assets/fonts/         self-hosted variable fonts and their licences
  assets/img/           logo, gold-ink night drawings, paper grain
  assets/shots/         app and web screenshots (Cozy Night, test children only, browser chrome cropped)
  assets/og.jpg         1200 x 630 link preview image
```

## Cloudflare Pages settings

- Production branch: `main`
- Framework preset: None
- Build command: leave empty
- Build output directory: `public`

## Editing

Edit the HTML in `public/` directly; styles live in `assets/css/site.css`. Screenshots must never show a real child's or caregiver's name. When the privacy policy changes, update its "Last updated" date.
