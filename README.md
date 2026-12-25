# Headroom beta signup

The page at https://hdr.ml1.app, where people ask for a TestFlight invite to Headroom, an iPhone app that finds duplicate
photos and large videos.

- `site/` is the whole page: plain HTML, CSS and JavaScript, no build step.
- Every push to `main` that changes it is published to GitHub Pages by `.github/workflows/site.yml`.
- The form posts to `/api/signup` on the same hostname, which is handled by a separate service. No signups are kept here.

To look at it locally:

    python3 -m http.server --directory site
