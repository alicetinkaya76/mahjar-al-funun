# Mahjar al-Funūn

*مَهجَرُ الفُنون · "The Journey of the Arts"*

> Bilingual (EN/AR) interactive guide prototype for the Diriyah Islamic Arts Biennale.
> 5-entity model: Object · Artist · Section · Venue · Flow.
> Scholarly, museum-catalogue prose, with five-stratum provenance per object.

**Status:** MVP prototype complete — pilot corpus (5 objects, 3 artists,
2 sections), atlas (2 pavilions + 19 origins), Zod-strict validator,
bilingual brand assets, GitHub Pages CI all green.
**Sister project:** [Riḥlat al-Kalimāt](https://alicetinkaya76.github.io/rihlat-al-kalimat/)
— trilingual TR/EN/AR Arabic-loanword etymology graph. Mahjar forks
Riḥlat's architecture but is bilingual (EN/AR only); see
`docs/MAHJAR_GRAND_PLAN.md` for the design contract and
`docs/DEPLOY.md` for deployment instructions.

**Production URL (planned):**
`https://alicetinkaya76.github.io/mahjar-al-funun/`

---

## ‏مَهجَرُ الفُنون

دَليلٌ تَفاعُليٌّ ثُنائيُّ اللُّغةِ (إنجليزيّ/عَرَبيّ) لِبِيِنالَةِ
الفُنونِ الإسلامِيّةِ بالدِّرعِيّة. نَموذَجٌ مِن خَمسِ كياناتٍ:
الأَثَر · الفَنّان · القِسم · المَكان · الوَسيط. نَثرٌ عِلميٌّ
بِطِرازِ كَتالوجِ المَتاحِف، وَخَمسُ طَبَقاتِ مَنشَأٍ لِكُلِّ أَثَر.

---

## What it is

A scholarly companion website for one (or successive) edition(s) of the
**Islamic Arts Biennale**, organized by the Diriyah Biennale Foundation
in Jeddah, Saudi Arabia. Each object on view in the Biennale is given a
bilingual entry with:

1. **Five-stratum provenance** — Biennale display → modern collection →
   historical ownership → date of creation → material origin.
2. **Cross-linked graph** — to its artist (if known), its biennale
   section, its medium-taxonomy flow, and related objects.
3. **Atlas placement** — pavilion (current display) plus origin
   (where it was made).
4. **Scholarly sources** — three canonical references per entry, drawn
   from museum catalogues and Islamic-arts academic literature
   (Necipoğlu, Atıl, Blair, Hillenbrand, Roxburgh, Watson, et al.).

## Architecture

Inherited from Riḥlat al-Kalimāt:

- Vite 5 + React 18 + TypeScript + MDX content authoring
- react-leaflet atlas (interactive map)
- react-router-dom v6 with bilingual route prefixes (`/en/*` `/ar/*`)
- i18next for UI chrome
- Tailwind + custom CSS modules

Mahjar-specific changes:

- **Bilingual i18n** — EN/AR only; fallback chain `ar → en`.
- **Language-aware route segments** — `/en/objects/X` ↔ `/ar/athar/X`,
  with bidirectional segment translation in `swapLangInPath`.
- **Strict Zod validation** — `scripts/validate-corpus.mjs` validates
  MDX frontmatter against `src/content/schema.ts` at every build.
  (Session 8 of Riḥlat surfaced the cost of *not* doing this.)
- **Object/Artist/Section/Venue/Flow** entity vocabulary in place of
  Riḥlat's Word/Person/Book/Theme/Journey.

## Development

```bash
npm install
npm run dev          # http://localhost:5173
npm run validate     # Zod-strict corpus check
npm run typecheck    # TypeScript only
npm run build        # full prebuild pipeline + Vite bundle
npm run build:prod   # build with BASE_PATH=/mahjar-al-funun/
```

## Content authoring

MDX frontmatter is bilingual `{ en, ar }` for every localized field.
Arabic must be **fully vocalized** (with harakāt). English follows
museum-catalogue scholarly prose. Inline emphasis: *italic* for
transliterations and Latin/Italian terms; **bold** sparingly.

See `docs/MAHJAR_GRAND_PLAN.md` § "Schema invariants" for the
authoritative field list per entity type.

## Status — MVP scope · complete

- [x] 5 pilot objects from the 2025 Islamic Arts Biennale
  (Shāhnāma folio · Iznik dish · Mamluk carpet · Hamdullah thuluth ·
  Tamara Kalo *Optics of a Rising Sun*)
- [x] 3 artists (2 historical: Sulṭān Muḥammad, Sheikh Hamdullah;
  1 contemporary: Tamara Kalo)
- [x] 2 biennale sections with curatorial statements (AlMadar, AlMidhallah)
- [x] Atlas with 21 venues (2 Jeddah pavilions + 19 historical origins)
- [x] All scholarly sources cited inline (museum-catalogue discipline)
- [x] Zero placeholder visuals — fair-use protocol observed; brand
  assets (favicon, OG image) are original Mahjar marks in the
  inherited Riḥlat palette
- [x] Zod-strict schema validation + cross-corpus integrity check
  (`npm run validate`)
- [x] GitHub Pages CI pipeline (`.github/workflows/deploy.yml`)

## Next phases (post-MVP)

- Phase 7 — page rendering: turn the 10 entity MDX files into actual
  detail pages (currently stubbed by `StubPage`). The data layer is
  complete; only the React components remain.
- Phase 8 — atlas UI: render the 21 atlas venues on an interactive
  Leaflet map; the venue records are complete.
- Outreach — submit the prototype to the Diriyah Biennale Foundation
  curatorial team for the 2027 edition planning cycle.

## License & status note

This is a **scholarly prototype** built from publicly available
information (biennale.org.sa press releases, scholarly literature,
museum catalogues). No copyrighted images. No high-resolution
licensed reproductions. Outreach to the Diriyah Biennale Foundation
for official partnership is the Phase 2 path; see GRAND_PLAN.
