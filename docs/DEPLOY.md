# Deploy · Mahjar al-Funūn

Concrete deployment notes for the Mahjar prototype. The CI workflow at
`.github/workflows/deploy.yml` handles the GitHub Pages path
automatically; this document covers (a) the *one-time* repo setup, and
(b) the alternative hosts (Netlify, Cloudflare Pages, Vercel) for which
the build is already configured.

---

## 1 · GitHub Pages (canonical)

**Target URL:** `https://alicetinkaya76.github.io/mahjar-al-funun/`

**One-time setup, on a fresh repo:**

1. Push the repo to `github.com/alicetinkaya76/mahjar-al-funun` (a new
   repo or an existing empty one — the workflow doesn't care).
2. In the GitHub UI: **Settings → Pages → Source = "GitHub Actions"**.
   Do *not* select "Deploy from a branch"; the workflow uploads a Pages
   artifact directly.
3. Push to `main`. The `deploy.yml` workflow runs, executes
   `npm ci → npm run validate → npm run typecheck → npm run build`,
   and uploads the `dist/` folder.

**What the workflow does automatically:**

- Derives `BASE_PATH` from the repo name (`/mahjar-al-funun/`).
- Sets `SITE_ORIGIN` to `https://<owner>.github.io/<repo-name>`.
- Both env vars are picked up by:
  - `vite.config.ts` (the `mahjarOriginInject` plugin replaces
    `https://mahjar.example` placeholders in index.html with the real
    origin)
  - `scripts/generate-sitemap.mjs` (writes absolute URLs into
    sitemap.xml)
  - Vite's `base` option (asset URLs)

**Manual run with a custom domain:**

```
# Settings → Actions → Deploy to GitHub Pages → Run workflow
# Inputs:
#   custom_domain   = true
#   site_origin     = https://mahjar.your-domain.org
```

`custom_domain=true` flips `BASE_PATH` to `/`.

**Verifying the build:**

After the workflow's first green run, check:

- `https://alicetinkaya76.github.io/mahjar-al-funun/` returns 200
- `https://alicetinkaya76.github.io/mahjar-al-funun/sitemap.xml`
  lists 32 URLs (2 home + 10 listing + 20 detail)
- `view-source:` shows `og:image` pointing to the real
  `https://alicetinkaya76.github.io/mahjar-al-funun/og-image.png`
- A direct deep link (e.g. `/en/objects/iznik-dish-saz`) loads — this
  exercises the `public/404.html` SPA fallback because GitHub Pages
  doesn't natively rewrite to `index.html`.

---

## 2 · Local production build

```bash
npm install                    # 234 packages
npm run build:prod             # equivalent to BASE_PATH=/mahjar-al-funun/ npm run build
npm run preview                # serves dist/ at http://localhost:4173/mahjar-al-funun/
```

For a build without the BASE_PATH prefix (e.g. for a local custom-domain
test):

```bash
SITE_ORIGIN=https://mahjar.local npm run build
npm run preview                # serves dist/ at http://localhost:4173/
```

---

## 3 · Netlify

The repo already includes `public/_headers` and `public/_redirects`
that Netlify reads natively. Setup:

1. Connect the GitHub repo on Netlify.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Environment variables:
   - `BASE_PATH = /` (or leave unset — default is `/`)
   - `SITE_ORIGIN = https://mahjar.netlify.app` (or the custom domain)
   - `NODE_VERSION = 22` (Node 22 LTS matches the CI)

The Accept-Language root redirect (`/` → `/ar` for Arabic readers,
otherwise `/en`) is handled by `_redirects`. The SPA fallback is
handled by the trailing `/* /index.html 200` rule.

---

## 4 · Cloudflare Pages

Same as Netlify in essentials. CF Pages reads `_headers` and
`_redirects` with minor syntax differences for which the current files
already conform. Build command and publish directory identical.

---

## 5 · Vercel

Vercel does **not** read `_headers` / `_redirects`. A separate
`vercel.json` would be needed (not in this repo; add if Vercel becomes
the deploy target). Build command: `npm run build`. Publish directory:
`dist`. Set `BASE_PATH=/` and `SITE_ORIGIN=...` in project env vars.

The SPA fallback on Vercel uses the project setting
`Settings → Rewrites → /(.*)  →  /index.html`.

---

## 6 · The brand-asset PNG regeneration

`public/og-image.png` is rasterised from `public/og-image.svg`. When
the SVG changes, regenerate the PNG with `rsvg-convert`:

```bash
rsvg-convert -w 1200 -h 630 -b "#f4ecd8" \
  public/og-image.svg -o public/og-image.png
```

On macOS: `brew install librsvg`. On Debian/Ubuntu:
`apt-get install librsvg2-bin`. The Amiri font (for proper Arabic
glyphs) must be installed: `apt-get install fonts-hosny-amiri` on
Debian/Ubuntu; on macOS install from amirifont.org or via Homebrew
cask. Without Amiri, the Arabic brand mark on the OG image falls
back to the system serif and the harakāt may not render correctly.

Apple-touch-icon (180×180 PNG) is rasterised from the favicon:

```bash
rsvg-convert -w 180 -h 180 -b "#f4ecd8" \
  public/favicon.svg -o public/apple-touch-icon.png
```

These regenerations are one-time steps; they are not part of
`npm run build` because the rasterising tools are not standard
dev dependencies and the SVGs change infrequently.

---

## 7 · Configuration files reference

| File | Role |
|---|---|
| `data/site-config.json` | Production `origin` field, read by Vite plugin and sitemap script |
| `package.json` | `build:prod` script sets `BASE_PATH=/mahjar-al-funun/` |
| `vite.config.ts` | `mahjarOriginInject` plugin, BASE_PATH propagation |
| `scripts/generate-sitemap.mjs` | Reads SITE_ORIGIN env or site-config.json fallback |
| `.github/workflows/deploy.yml` | CI: BASE_PATH + SITE_ORIGIN auto-derived from repo |
| `public/_headers` | Netlify + CF Pages global headers, asset cache |
| `public/_redirects` | Netlify + CF Pages root-language redirect + SPA fallback |
| `public/404.html` | GitHub Pages SPA fallback (rafgraph script) |

---

## 8 · Post-deploy smoke test

After a successful deploy:

1. `curl -I $SITE_ORIGIN/sitemap.xml` returns `200`
2. `curl -I $SITE_ORIGIN/robots.txt` returns `200`
3. `curl -I $SITE_ORIGIN/favicon.svg` returns `200`
4. Open the site in an Arabic-locale browser; the URL should
   redirect (or land directly on) `/ar`; `<html lang="ar" dir="rtl">`
   on inspect.
5. Open `/en/objects/iznik-dish-saz` directly (deep link); the page
   loads (404.html SPA fallback works).
6. View-source the home page: `og:image` should point to the absolute
   production URL, not `mahjar.example`.

If 6 fails, the `mahjarOriginInject` plugin didn't fire — verify
`SITE_ORIGIN` env or `data/site-config.json`.

### 8.1 · Phase 7 acceptance checks

After §8 generic smoke-test passes, walk through Phase 7's §5
acceptance scenario directly on the deployed URL:

1. **HomePage atlas renders.** Land on `/` → see hero banner with
   bilingual brand mark, then a Leaflet world map with 21 markers
   (gold-filled = pavilion in Jeddah, cream-outlined = origin
   places across the Islamic world). Auto-fit should frame all
   markers without manual zoom.
2. **Marker popups work.** Click any pavilion or origin marker → a
   parchment-styled popup appears with kicker label, venue name in
   the active language, and a short description excerpt.
3. **Directory grid renders.** Below the atlas: three bands —
   Objects (5 entries), Artists (3), Sections (2) — each with
   bilingual title pair and a "see all" link.
4. **Listing pages work.** Click "ALL OBJECTS →" → 5-entry grid;
   each card links to the detail page.
5. **Object detail page works.** From any directory or listing →
   `/en/objects/iznik-dish-saz` style URL → header, attribution,
   5-stratum provenance, related-objects grid, sources, back link.
6. **Artist detail page works.** Navigate to
   `/en/artists/sultan-muhammad` → biography prose, meta grid,
   stratigraphy (career arc), works-displayed grid, workshop circle
   with 5 named members, sources.
7. **Section detail page works.** Navigate to
   `/en/sections/almadar` → curator line, curatorial statement,
   narrative, object grid, artist grid, venue anchor card, sources.
8. **Language switch works on every page.** Top-right toggle →
   URL switches segment (`/objects/` ↔ `/athar/`, `/artists/` ↔
   `/fannan/`, `/sections/` ↔ `/qism/`), `<html lang dir>` updates,
   Arabic typography (Amiri) renders with proper tashkīl on all
   AR-language strings.

If any step fails, the bundle wasn't built cleanly — re-run the
workflow and check the CI logs for warnings the workflow may have
ignored.

### 8.2 · Sitemap sanity check (regression-prone)

`scripts/generate-sitemap.mjs` was historically prone to a double
base-path bug — it would emit URLs like `/mahjar-al-funun/mahjar-al-funun/en`
because BASE_PATH was prepended onto a SITE_ORIGIN that already
ended in BASE_PATH. The fix (late Phase 7) detects the overlap and
skips the duplicate prepend.

After every deploy, spot-check the sitemap:

```bash
curl -s https://alicetinkaya76.github.io/mahjar-al-funun/sitemap.xml \
  | grep -oE '<loc>[^<]+</loc>' | head -3
```

Expected output (no `/mahjar-al-funun/mahjar-al-funun/`):

```
<loc>https://alicetinkaya76.github.io/mahjar-al-funun/en</loc>
<loc>https://alicetinkaya76.github.io/mahjar-al-funun/ar</loc>
<loc>https://alicetinkaya76.github.io/mahjar-al-funun/en/objects</loc>
```

If you see a doubled path, the fix in `generate-sitemap.mjs` got
reverted; the logic is the `baseAlreadyInOrigin` check around the
`url()` helper.
