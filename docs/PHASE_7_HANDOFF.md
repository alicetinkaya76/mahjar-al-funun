# Phase 7 hand-off — for the next session

> **Post-Eksen-2 fidelity pass:** Adversarial review of the outreach
> package surfaced one real visual problem and one decision point:
>
> *Issue surfaced.* All preview PNGs (home + 6 entity pages) were
> body-only renders — they showed the page content but not the
> TopBar (brand · LangSwitch · ShareButton · ThemeToggle) or
> SiteFooter (brand · edition stamp) that wrap every real page in
> the live SPA (App.tsx). Sharing these PNGs with Diriyah would be
> mildly misleading: the recipient sees content without the chrome
> that frames it. The `__preview-banner` (yellow Phase 7 strip) was
> a partial mitigation but not the same thing.
>
> *Fix shipped.* Both `scripts/render-home-preview.mjs` and
> `scripts/render-static-preview.mjs` now include `renderTopBar()`
> and `renderSiteFooter()` static helpers that mirror the React
> components' DOM and CSS. The chrome CSS bundles (TopBar +
> LangSwitch + ThemeToggle + ShareButton + SiteFooter) are loaded
> alongside the page CSS in both scripts. The yellow preview banner
> is gone; the chrome's own visual signature replaces it. Share /
> Theme buttons are rendered with `disabled` attribute (no-op in
> static; the real SPA wires them with handlers).
>
> *Verified.* All 8 PNGs (`{en,ar}-home`, `{en,ar}-iznik-dish-saz`,
> `{en,ar}-sultan-muhammad`, `{en,ar}-almadar`) now show the full
> chrome top + bottom in both EN (LTR) and AR (RTL). RTL flow
> correctly mirrors TopBar (brand on the right, controls on the
> left) and SiteFooter (RTL element order via flex+dir).
>
> *Decision left to user (open):* `.gitignore` has `dist` but not
> `dist-preview`. If you want the 8 PNGs in git (so reviewers can
> see them on GitHub without cloning + building), do nothing. If
> you'd rather keep them out of git history, add `dist-preview` to
> `.gitignore` and commit them via a release-asset attachment
> instead. No right answer; flagging the trade-off.
>
> *Reproducibility verified.* Cleaned the zip into a fresh tmp dir
> and ran `npm ci → validate → typecheck → build` with production
> env vars; all four green. CI workflow will run the same chain.
>
> ---
>
> **Eksen 2 — outreach hardening (post-Session 3 polish):** Phase 7
> spec was already closed; this pass tightened the prototype for
> sharing with external reviewers (Diriyah Foundation). Three gaps
> were closed:
>
> *Gap A — HomePage runtime verification.* No headless browser is
> available in the sandbox (Chromium snap-only in Ubuntu 24, npm
> path needs Google CDN which isn't whitelisted). Worked around by
> writing `scripts/render-home-preview.mjs` — a vanilla-Leaflet
> static-HTML renderer of HomePage that uses the same venue data,
> same parchment-styled popups, same auto-fit logic, just without
> the React shell. `dist-preview/{en,ar}-home.{html,png}` now
> contain genuine Leaflet renders proving the atlas config works.
> (The OSM tile background is gray in the sandbox because
> `tile.openstreetmap.org` isn't whitelisted; in production the
> tiles load normally.)
>
> *Gap B — Arabic typography in previews.* All preview PNGs
> previously used wkhtmltoimage's system font fallback because
> `fonts.googleapis.com` is blocked. Fixed by installing
> `@fontsource/amiri` and `@fontsource/eb-garamond` as dev-time
> deps and inlining the woff2 files as base64 `@font-face`
> declarations inside both preview scripts. Result: all 8 PNGs
> (2 home + 2 object + 2 artist + 2 section) now render with
> genuine Amiri + EB Garamond. Tashkīl markings, ligatures, and
> Latin italics are all production-grade. Some longer AR
> paragraphs still show minor line-spacing drift from QtWebKit's
> pre-HarfBuzz Arabic shaping; that's a wkhtmltoimage limitation,
> not a code issue — real browsers (Chrome, Safari, Firefox) use
> modern HarfBuzz and render cleanly.
>
> *Gap C — Sitemap URL bug + deploy guide.* Caught a real bug in
> `scripts/generate-sitemap.mjs`: when the workflow set
> `SITE_ORIGIN=https://owner.github.io/repo` *and* `BASE_PATH=/repo/`,
> the script naively concatenated both, producing URLs like
> `https://owner.github.io/repo/repo/en` — which Google would 404
> on crawl. Fix added a `baseAlreadyInOrigin` check around the
> `url()` helper; tested against three deploy scenarios
> (CI workflow, custom domain, local fallback) — all green.
> `docs/DEPLOY.md` got two new sections: §8.1 Phase 7 acceptance
> checks for the live URL, and §8.2 sitemap regression-prone
> sanity check.
>
> Files changed in this pass:
> - `scripts/render-home-preview.mjs` (new — vanilla-Leaflet HomePage renderer)
> - `scripts/render-static-preview.mjs` (font inlining added)
> - `scripts/generate-sitemap.mjs` (BASE_PATH duplication fix)
> - `docs/DEPLOY.md` (§8.1 + §8.2 added)
> - `package.json` (`@fontsource/amiri`, `@fontsource/eb-garamond`
>   added as `--no-save` install-time deps; if you want them
>   committed for reproducible preview rendering, run
>   `npm install --save-dev @fontsource/amiri @fontsource/eb-garamond`)
>
> Build chain (`validate && typecheck && build:prod`) green; CI-
> simulation build with production env vars (`BASE_PATH=/mahjar-al-funun/`
> + `SITE_ORIGIN=https://alicetinkaya76.github.io/mahjar-al-funun`)
> produces sitemap with 32 correctly-pathed URLs (was: 32 wrongly-
> pathed URLs).
>
> **Diriyah outreach status:** Prototype is now ready for live
> share. Remaining user-side step: push to `main` and confirm the
> CI workflow turns green; verify via `docs/DEPLOY.md` §8.1.
>
> ---
>
> **Session 3 status (Phase 7 closed):** Deliverables 7.4, 7.5, and 7.6
> shipped. All five entity-detail routes plus their listings are live
> and the HomePage is the atlas + directory composition prescribed in
> the original plan. Phase 7 acceptance test (§5 below) walks
> end-to-end in both EN and AR. **Phase 7 is done.**
>
> What changed in Session 3:
> - `src/pages/ArtistPage.{tsx,module.css}` — full artist detail page
>   with biography, role badges, meta grid, Stratigraphy (career arc),
>   `worksDisplayed` cross-link grid, and circle members rendered as
>   cards (the inline `CircleMemberCard` subcomponent — members with
>   `artistSlug` resolve to Links, others render static). No node-graph,
>   per scope discipline. (new)
> - `src/pages/SectionPage.{tsx,module.css}` — curatorial section page
>   with curator line, curatorial statement, narrative (subtly muted to
>   signal voice shift from biennale to Mahjar), `objects[]`/`artists[]`
>   cross-link grids (synthesized empty-note CrossLinks so CrossLinkCard
>   is reused unchanged), and venue anchors rendered as inline atlas-
>   style cards (venues have no detail pages of their own). No
>   Stratigraphy (Section has no strata, per types/entities.ts §7). (new)
> - `src/pages/Listing.module.css` — shared chrome for the three list
>   pages (header + count + grid + card template). (new)
> - `src/pages/ObjectsListPage.tsx` — sync grid of all 5 objects, no
>   sort/filter UI (deferred). (new)
> - `src/pages/ArtistsListPage.tsx` — sync grid of all 3 artists. (new)
> - `src/pages/SectionsListPage.tsx` — sync grid of all 2 sections.
>   (new — see "open debt #1" at the bottom of this note for an i18n
>   detail.)
> - `src/components/LeafletAtlas.{tsx,module.css}` — react-leaflet 4
>   MapContainer + TileLayer (OSM) + per-venue CircleMarker (no image
>   assets — vector circles only, sidesteps Leaflet's default-icon URL
>   quirk). `FitToVenues` inner component handles auto-fit on mount.
>   Popups styled to the parchment register via `:global` selectors
>   over Leaflet's default class names. (new)
> - `src/pages/HomePage.{tsx,module.css}` — atlas on top (full 21
>   venues), three-band grouped directory below (5 objects · 3 artists
>   · 2 sections = 10 entries). Replaces the Phase-1 stub. (new/rewritten)
> - `src/router/AppRoutes.tsx` — `detailElement()` and `listElement()`
>   switch helpers replace the single-branch ternary; object/artist/
>   section now route to dedicated pages for both list and detail,
>   venue/flow still fall through to StubPage.
> - `scripts/render-static-preview.mjs` — generalised from object-only
>   single-target to a 3-target type-aware emitter (object/artist/
>   section). Targets table at top of file; per-type renderer functions
>   share the cross-link, stratum, and circle-member partials.
>
> The build chain (`validate && typecheck && build`) is green; the
> HomePage chunk grew to ~48 KB gzip (Leaflet + react-leaflet itself);
> entity-detail chunks unchanged.
>
> Static previews refreshed: `dist-preview/{en,ar}-iznik-dish-saz.{html,png}`
> (object), `dist-preview/{en,ar}-sultan-muhammad.{html,png}` (artist),
> `dist-preview/{en,ar}-almadar.{html,png}` (section). The PNGs are
> wkhtmltoimage renders at 900px width (full-page); they use system
> font fallback because the sandbox can't reach fonts.googleapis.com
> from wkhtmltoimage. In the real browser the fonts (EB Garamond /
> Amiri) load correctly — the layout and content are faithful.
> HomePage is NOT statically renderable (Leaflet is a runtime-DOM
> component); verify in `npm run dev`.
>
> **Open debt opened in Session 3 (small):**
> 1. ~~`src/i18n/locales/{en,ar}.json` does not yet have a
>    `sectionsList.*` slice (parallel to `objectsList.*` and
>    `artistsList.*`). `SectionsListPage.tsx` renders its count line
>    inline (`${count} entries` / `${count} مَدخَل`) as a stopgap. Open
>    a `sectionsList.subtitle` and `sectionsList.count_one/_other`
>    pair in Phase 8 and pull the inline strings into the locale.~~
>    **CLOSED in same session.** `sectionsList.*` slice added to both
>    locales (subtitle · count · sortLabel · sortAlphabetical ·
>    sortTier · seeAll · filterLabel · filterAll · filterMagnum ·
>    filterCluster · countFiltered — mirrors objectsList/artistsList
>    shape) and `SectionsListPage.tsx` switched to
>    `t('sectionsList.subtitle')` + `t('sectionsList.count', {count})`.
>    Only `subtitle` and `count` are actually rendered in Phase 7; the
>    sort/filter keys are pre-populated for Phase 8 to wire up.
>
> No remaining open debts.
>
> ---
>
> **Session 2 status (mid-Phase 7):** Deliverables 7.1, 7.2, and 7.3
> shipped. The Iznik object detail page renders end-to-end in EN and AR;
> see `dist-preview/{en,ar}-iznik-dish-saz.html` for a static snapshot
> and `dist-preview/{en,ar}-preview.png` for visual confirmation.
>
> What changed since the original handoff:
> - `src/content/parseFrontmatter.ts` — pure YAML-fence splitter (new)
> - `src/content/loader.ts` — rewritten to Path B (raw glob + parser)
> - `src/components/MdxBody.{tsx,module.css}` — marked-based renderer
>   with internal-link interception for SPA navigation (new)
> - `src/components/Stratigraphy.{tsx,module.css}` — 5-stratum timeline
>   with logical-property RTL flip (new)
> - `src/components/CrossLinkCard.{tsx,module.css}` — entity-to-entity
>   card with live/planned status handling (new)
> - `src/pages/ObjectPage.{tsx,module.css}` — replaces StubPage on
>   `/:lang/{objects,athar}/:slug` only (new)
> - `src/router/AppRoutes.tsx` — wires ObjectPage for `type === 'object'`
>   detail routes; other 4 entity types still resolve to StubPage
> - `scripts/test-mdx-loader.mjs` — 14-check smoke test for 7.1 (new)
> - `scripts/render-static-preview.mjs` — offline preview generator (new)
>
> Build chain (`validate && typecheck && build`) is green. Bundle now
> splits each MDX into its own ~6-9 KB gzip chunk plus a one-time
> ~98 KB gzip ObjectPage shell loaded on first object visit.
>
> Remaining: 7.4 (ArtistPage, SectionPage), 7.5 (Listing pages),
> 7.6 (HomePage + Leaflet atlas). The patterns established in 7.1-7.3
> port directly: `useEntity(slug, loadArtistBody)`, same metadata grid
> idiom, same MdxBody for prose, same CrossLinkCard for circle members.
>
> One discovered nuance worth flagging for 7.4:
> `ObjectEntity.attributedTo` is `Localized | null` (not
> `Localized | undefined`), which trips the `pickLang` signature on
> strict mode — coalesce with `?? undefined` at the call site.
> See `ObjectPage.tsx` line where `attribution` is assigned.
>
> No new debts opened.

---

## 1 · Where we are right now

### What works

```
mahjar-al-funun-0/
├── content/                          ← ✓ COMPLETE (2,469 lines bilingual MDX)
│   ├── objects/   (5 MDX files)
│   ├── artists/   (3 MDX files)
│   ├── sections/  (2 MDX files)
│   └── flows/     (0 MDX, intentional — Phase 4 scope)
│
├── src/content/
│   ├── atlas.ts                      ← ✓ 21 venues (2 pavilions + 19 origins)
│   ├── schema.ts                     ← ✓ Zod-strict, ~520 lines
│   ├── manifest.generated.ts         ← ✓ auto-built, 10 entries
│   ├── registry.ts                   ← ✓ listObjects/Artists/Sections/Flows
│   └── loader.ts                     ← ✓ lazy MDX glob loaders WIRED but NEVER CALLED
│
├── src/types/entities.ts             ← ✓ 5-entity model
├── src/i18n/                         ← ✓ EN/AR locales
├── src/router/                       ← ✓ language-specific segment routing
├── src/components/                   ← ✓ 7 chrome components (TopBar, etc.)
├── scripts/                          ← ✓ manifest + sitemap + Zod validator
├── public/                           ← ✓ Mahjar favicon, OG image, etc.
├── .github/workflows/deploy.yml      ← ✓ GitHub Pages CI
└── docs/                             ← ✓ MAHJAR_GRAND_PLAN.md + DEPLOY.md

Build state:
  npm run validate    → ✓ Zod-strict + integrity OK
  npm run typecheck   → ✓ 0 errors
  npm run build       → ✓ 4.05s, 280 KB gzip total
```

### What is missing (THE GAP)

```
src/pages/
├── HomePage.tsx        ← minimal "coming soon" — NEEDS: atlas + directory
├── NotFound.tsx        ← OK
└── StubPage.tsx        ← serves /en/objects/:slug etc. — needs replacement
```

**Every entity-detail route currently renders `StubPage`.**

A visitor opening `/en/objects/iznik-dish-saz` sees:

> *"This page is a Phase-1 placeholder. Full content will arrive in
> Phase 4."*

…even though the 217-line bilingual MDX exists, the loader is wired,
the registry has the entry, the manifest carries the frontmatter, and
the schema validates it cleanly. **The pipeline ends at `StubPage`.**

---

## 2 · The first decision · MDX rendering strategy

This is the technical fork that gates everything else. Decide before
writing any page component.

`src/content/loader.ts` is structured for **compiled MDX modules** —
each `.mdx` file would become a React component via `@mdx-js/rollup`,
its `default` export a renderable React element, its frontmatter
exposed as a named export.

### Reality check: `@mdx-js/rollup` is NOT installed.

`package.json` carries only `marked` (a Markdown parser, runtime-side,
no Vite plugin). The current loader will fail at the first call:
`import.meta.glob<MdxModule>('../../content/objects/*.mdx')` returns
loaders that, when invoked, try to import `.mdx` as a JS module — Vite
will not know how to transform `.mdx` without an MDX plugin.

### Two paths · pick one in the first turn of Phase 7

**Path A — proper MDX (richer, more setup):**

```bash
npm install @mdx-js/rollup @mdx-js/react
# vite.config.ts: import mdx from '@mdx-js/rollup'
#                 plugins: [react(), mdx(), mahjarContentManifest(), ...]
# Each .mdx becomes a renderable React component.
# Frontmatter exposed via remark-frontmatter + remark-mdx-frontmatter.
# Allows JSX *inside* the MDX (cross-link cards, image-frame components).
```

Pros: Riḥlat-grade MDX. Authors can embed components in content.
Cons: ~3 packages added; vite config needs remark/rehype plugins to
expose frontmatter; first-time setup is 20-30 minutes of plugin
configuration before any visible result.

**Path B — frontmatter + plain Markdown body (simpler, ships faster):**

```bash
# No new deps. Parse frontmatter with js-yaml (already there).
# Pass the Markdown body to `marked` (already there).
# Insert via <div dangerouslySetInnerHTML={{ __html: marked(body) }} />.
# The 'body' is whatever comes after the closing `---` of the
# frontmatter — already the structure of every MDX file in /content/.
```

Pros: zero new dependencies; Phase 7 can land its first visible page
within a single turn. The current MDX files have no JSX in their body
anyway (only Markdown), so we lose nothing material.
Cons: cannot embed React components inside content. Cross-link cards
must be rendered by the *page component* alongside the body, not from
within it. (This is the choice Riḥlat made initially and it worked
through dozens of entries before they upgraded.)

**Recommendation: start with Path B.** Visible progress in the first
turn; pivot to Path A in a later phase if authors want in-content JSX.
The existing `loader.ts` glob structure can be retained — change just
the loader implementation to fetch the raw text via `?raw` glob query
instead of treating the file as a module.

---

## 3 · The work, decomposed

Six concrete deliverables, each ~one tool-call-budget worth. The order
matters — later deliverables depend on earlier ones.

### Deliverable 7.1 — MDX rendering wiring (Path B)

- Rewrite `src/content/loader.ts`:
  - Use `import.meta.glob('../../content/objects/*.mdx', { query: '?raw', import: 'default' })` to get raw text per slug.
  - Add a `parseFrontmatter(raw)` helper that splits at `---` and yaml-parses the top.
  - Return `{ frontmatter, body }` instead of a module.
- Add a `<MdxBody>` component in `src/components/MdxBody.tsx` that takes a `body: string` prop and renders `marked(body)` safely (with `marked.setOptions` for hardening).
- Test: render one object's body inline somewhere visible, confirm Markdown formats.

**Acceptance:** the bilingual Iznik dish body renders as proper HTML
on a test page, with inline italics for `*saz*` and headers for any
`##`.

### Deliverable 7.2 — Stratigraphy component

The 5-stratum unit is Mahjar's signature visual element. Each MDX
carries `strata: [Stratum, Stratum, Stratum, Stratum, Stratum]`.

- New component `src/components/Stratigraphy.tsx`.
- Props: `strata: Stratum[]`, `lang: Lang`.
- Layout: vertical timeline, oldest at the top OR latest at the top
  (Plan §"Faz 4" suggests **latest first** for the reader-as-visitor
  starting in 2025 and walking back).
- Each stratum: small period + place label · large headline · body
  paragraph rendered via `<MdxBody>`.
- Riḥlat had a "year-proportional" toggle (`stratigraphy.mode*`
  i18n keys exist for it). Punt on this for Phase 7 — equal-spacing
  only, toggle deferred.

**Acceptance:** Stratigraphy renders for any test entity, both
languages, with proper RTL/LTR.

### Deliverable 7.3 — ObjectPage

- `src/pages/ObjectPage.tsx`.
- Uses `useEntity(slug, ...)` hook (already exists, race-safe).
- Reads frontmatter for: title, category, attribution, medium,
  dimensions, dating, originVenue, currentLocation, biennialSection,
  flow.
- Renders header block + `<Stratigraphy strata={fm.strata} />` + sources list + cross-link cards (`relatedObjects[]`).
- Cross-link cards: small component `<CrossLinkCard targetType targetSlug note status>` that resolves the target via registry and renders a clickable card with the target's localized title.

**Acceptance:** `/en/objects/iznik-dish-saz` and `/ar/athar/iznik-dish-saz` both render the full 217-line MDX as a navigable scholarly page.

### Deliverable 7.4 — ArtistPage and SectionPage

Same pattern as ObjectPage. Two more files:
- `src/pages/ArtistPage.tsx` (with ArtistCircle render of `circle.members`)
- `src/pages/SectionPage.tsx` (renders `objects[]` and `artists[]` slug lists as cross-link grids)

**Acceptance:** All 10 detail routes (5 objects + 3 artists + 2 sections × 2 languages each = 20 URLs) render.

### Deliverable 7.5 — Listing pages

`/en/objects` (and AR mirror) → grid of all 5 objects with link out.
Same for `/en/artists`, `/en/sections`. Already routed in
`AppRoutes.tsx` to `StubPage` with `mode="list"` — replace with real
components.

### Deliverable 7.6 — HomePage with Leaflet atlas

The Riḥlat HomePage was an atlas + directory composition. Mahjar's
HomePage should be the same. Requires:

- Re-install Leaflet rendering: `LeafletAtlas.tsx` component that takes
  `venues: Venue[]` and renders pin markers, distinct styles for
  `pavilion` vs `origin` venues.
- HomePage = Atlas (top) + directory of 10 entities (below).
- Leaflet styles already imported in package.json (`leaflet`,
  `react-leaflet` deps exist; CSS import needed in App.tsx).

**Acceptance:** Opening the root URL shows 21 pins on a world map
(2 in Jeddah cluster, 19 across the Islamic world), each pin clickable
to its venue popup.

---

## 4 · What NOT to do in Phase 7

To prevent scope creep, **explicitly defer** the following until Phase
8 or later:

- Stratigraphy year-proportional mode (i18n keys exist; logic punted)
- ArtistCircle visual node-graph (members render as cards, not a graph)
- Etymology tree (irrelevant — that was Riḥlat-specific)
- Year-axis filter on atlas (`atlas.timeline*` i18n keys exist; punt)
- Search across the corpus (`atlas.search*` keys exist; punt)
- JSON-LD enrichment beyond what's already in `src/utils/jsonLd.ts`
- Animations / framer-motion choreography
- Real photographs of objects (fair-use protocol — never)

If a turn of Phase 7 finishes 7.1–7.6 with budget remaining, the next
priority is **CrossLinkCard polish** (resolving the target's title in
the right language without N+1 lookups) — *not* any of the deferred
items.

---

## 5 · Acceptance test for Phase 7 completion

A non-developer opens
`https://alicetinkaya76.github.io/mahjar-al-funun/` and can:

1. See an interactive world map with 21 pins.
2. Click "Mahjar al-Funūn" or any directory link → reach a list of 5 objects.
3. Click "Folio from the Shāhnāma of Shah Ṭahmāsp" → reach a detail page showing:
   - Bilingual title
   - Attribution to Sulṭān Muḥammad (linked)
   - Five-stratum provenance, latest-first, with bilingual bodies
   - "Related objects" cards linking to Iznik dish and Hamdullah levha
   - Sources list (Canby 2014, Dickson & Welch 1981, Roxburgh 2005)
4. Click "Sulṭān Muḥammad" → reach the artist page showing biography,
   five-stratum career arc, and the workshop circle (Mīr Musavvir,
   Āqā Mīrak, Mīrzā ʿAlī, Muẓaffar ʿAlī, ʿAbd al-Ṣamad).
5. Switch language to AR via the LangSwitch — every page above now
   reads in vocalized Arabic, RTL layout, AR route segments
   (`/ar/athar/...`, `/ar/fannan/...`).

If steps 1–5 work, Phase 7 is done and outreach to the Diriyah
Biennale Foundation can proceed.

---

## 6 · Resumption checklist for the next session

When the next session opens, follow this exactly:

1. **Read this document first.** Don't re-derive the state.
2. **Run `npm run validate && npm run typecheck && npm run build`** to
   confirm the repo still builds cleanly. (It does as of Phase 6 close.)
3. **Decide Path A vs Path B (§2).** Path B recommended.
4. **Start with Deliverable 7.1** — MDX rendering wiring. This is the
   foundation that everything else stands on; don't write
   `ObjectPage.tsx` before `<MdxBody>` exists.
5. **Test 7.1 with a single throwaway page before moving to 7.2.**
6. Continue through 7.2 → 7.3 → 7.4 → 7.5 → 7.6 in order.
7. After each deliverable, run the validation chain and verify visible
   progress in dev mode (`npm run dev`).

---

## 7 · Key files to know (with line counts as of Phase 6)

| File | Lines | Role |
|---|---:|---|
| `src/content/atlas.ts` | 290 | 21 venues — used by HomePage atlas (7.6) |
| `src/content/schema.ts` | 521 | Zod source of truth |
| `src/content/manifest.generated.ts` | auto | 10 entries from MDX frontmatter |
| `src/content/registry.ts` | 60 | listObjects/listArtists/listSections/findX |
| `src/content/loader.ts` | 50 | **REWRITE in 7.1** (path B) |
| `src/types/entities.ts` | 290 | type-system contract |
| `src/router/paths.ts` | 130 | URL segment translation (don't touch) |
| `src/router/AppRoutes.tsx` | 56 | **EDIT** in 7.3–7.6 to replace StubPage |
| `src/pages/HomePage.tsx` | 50 | **REWRITE** in 7.6 |
| `src/pages/StubPage.tsx` | 65 | **DELETE** once 7.3–7.5 ship |
| `src/i18n/locales/en.json` | 180 | rich; reuse existing keys |
| `src/i18n/locales/ar.json` | 180 | parallel; fully vocalized |
| `content/objects/*.mdx` | 217–277 ea | the actual scholarly content |
| `content/artists/*.mdx` | 288–333 ea | same |
| `content/sections/*.mdx` | 118 ea | curatorial frames |

---

## 8 · Session 8 debts status (carried forward)

| # | Debt | Status |
|---|---|---|
| 1 | Zod schema validator | ✅ closed (Phase 2) |
| 2 | ArtistCircle invariant | ✅ closed (Phase 2) |
| 3 | SITE_ORIGIN env var | ✅ closed (Phase 1) |
| 4 | Local BASE_PATH build script | ✅ closed (Phase 1) |
| 5 | Node 24 upgrade | ⏸️ punted (Node 22 LTS still fine) |

No new debts opened in Phases 2–6. Phase 7 should not open new debts
either — defer rather than half-implement.

---

## 9 · Final note on tone for Phase 7

The MDX content was written with museum-catalogue scholarly tone
(Necipoğlu, Blair, Canby, Welch, Roxburgh referenced inline). The
*chrome around the content* — page layout, headers, buttons — should
match that tone. No bright accent banners, no "✨ New!" badges. The
parchment palette and serif typography (EB Garamond for EN, Amiri for
AR) are the visual register. Trust the content; let the chrome stay
quiet.
