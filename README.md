# Sleeptide landing page

The marketing site for Sleeptide: a home page, a day with the app, every feature, devices, your data, questions, our story and the privacy policy, all with the same top bar and footer. Plain static HTML and CSS with no build step, no cookies and no third-party requests. The scripts are first-party (CSP `script-src 'self'`), send nothing and are optional: every page reads fine without them. Fonts (Quicksand and Manrope, SIL Open Font License) and pictures are served from this repository.

The design follows the Sleeptide marketing design language (`docs/design/MARKETING_DESIGN.md` in the app repository, ADR 0110), which is based on the app's Cozy Night theme.

## Layout

```
public/                 everything Cloudflare serves
  index.html            home page, with a live "Asleep for" card
  a-day/                a day with Sleeptide, and three live cards
  features/             every feature, with an index beside the text
  devices/              widgets, notifications, watch, computer
  your-data/            where the data lives
  questions/            FAQ
  story/                our story
  privacy/index.html    privacy policy (/privacy/)
  404.html              not-found page
  _headers              security and cache headers (Cloudflare Pages)
  robots.txt            points to sitemap.xml (every page)
  favicon.svg           logo favicon, switches to the light-stroke logo in dark mode
  favicon.png           48 px fallback; apple-touch-icon.png is the app icon
  assets/css/site.css   all styles
  assets/js/live.js     the live cards: made-up clocks that count, buttons that respond
  assets/js/spy.js      marks the current section in the Features index
  assets/js/zoom.js     floats a clicked screenshot to the middle
  assets/fonts/         self-hosted variable fonts and their licences
  assets/img/           logo, gold-ink night drawings, paper grain
  assets/shots/         app and web screenshots (test children only; status bars, network names, places and device addresses removed, no metadata)
  assets/og.jpg         1200 x 630 link preview image
```

## Cloudflare Pages settings

- Production branch: `main`
- Framework preset: None
- Build command: leave empty
- Build output directory: `public`

## Editing

Edit the HTML in `public/` directly; styles live in `assets/css/site.css`. The top bar and footer are repeated on every page, so change them on all of them. A new page also goes into `sitemap.xml`. Screenshots must never show a real child's or caregiver's name. When the privacy policy changes, update its "Last updated" date.

Assets under `/assets/` are cached for a week (`_headers`). After changing `site.css`, a script or a picture, bump the `?v=` date on every page that links them, or returning visitors keep the old file.
