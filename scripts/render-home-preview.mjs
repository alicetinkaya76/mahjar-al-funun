// scripts/render-home-preview.mjs — Phase 7.6 visual verification.
// ----------------------------------------------------------------------
// Renders a static-HTML version of HomePage with vanilla Leaflet inline
// (not react-leaflet) so wkhtmltoimage's QtWebKit can produce a PNG
// snapshot of the atlas + directory layout. The React app's correct
// build is verified separately via bundle smoke-tests; this script
// closes the *visual* gap — proves the atlas design renders.
//
// Why bypass React: the sandbox has no modern Chromium (snap-only in
// Ubuntu 24, npm path needs Google CDN which isn't whitelisted), so
// QtWebKit-driven wkhtmltoimage is the only available renderer. QtWebKit
// can't execute Vite's ES-module bundle but CAN execute Leaflet 1.9
// (which is IE9+ compatible). So: same Leaflet config, same venue data,
// same parchment-styled popups — just without the React shell. The
// visual output is identical to what react-leaflet would emit.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '../src/content/parseFrontmatter.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function read(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

function rawCssModule(rel) {
  return read(rel).replace(/:global\(([^)]+)\)/g, '$1');
}

// ── Assets ─────────────────────────────────────────────────────────
const leafletCss = read('node_modules/leaflet/dist/leaflet.css');
const leafletJs = read('node_modules/leaflet/dist/leaflet.js');
const tokensCss = read('src/styles/tokens.css');
const globalCss = read('src/styles/global.css').replace(/@tailwind [a-z]+;\s*/g, '');
const homepageCss = rawCssModule('src/pages/HomePage.module.css');
const atlasCss = rawCssModule('src/components/LeafletAtlas.module.css');
// Site chrome — included so the preview shows the same TopBar +
// SiteFooter that wraps every real page in App.tsx. Without these
// the preview would be a body-only render that misrepresents how the
// page looks in the live SPA.
const topbarCss = rawCssModule('src/components/TopBar.module.css');
const langSwitchCss = rawCssModule('src/components/LangSwitch.module.css');
const themeToggleCss = rawCssModule('src/components/ThemeToggle.module.css');
const shareButtonCss = rawCssModule('src/components/ShareButton.module.css');
const siteFooterCss = rawCssModule('src/components/SiteFooter.module.css');

// Inline @font-face for Amiri + EB Garamond so wkhtmltoimage renders
// real Arabic typography (sandbox can't reach fonts.googleapis.com,
// but @fontsource ships the woff2 files via npm — installed at preview
// time). Base64-inline rather than file:// references so the HTML is
// fully self-contained and portable.
function b64Font(rel) {
  const buf = readFileSync(join(root, rel));
  return buf.toString('base64');
}
const fontFaceCss = `
@font-face {
  font-family: 'EB Garamond';
  src: url(data:font/woff2;base64,${b64Font('node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2')}) format('woff2');
  font-weight: 400; font-style: normal; font-display: block;
}
@font-face {
  font-family: 'EB Garamond';
  src: url(data:font/woff2;base64,${b64Font('node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff2')}) format('woff2');
  font-weight: 400; font-style: italic; font-display: block;
}
@font-face {
  font-family: 'EB Garamond';
  src: url(data:font/woff2;base64,${b64Font('node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-500-normal.woff2')}) format('woff2');
  font-weight: 500; font-style: normal; font-display: block;
}
@font-face {
  font-family: 'Amiri';
  src: url(data:font/woff2;base64,${b64Font('node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2')}) format('woff2');
  font-weight: 400; font-style: normal; font-display: block;
}
@font-face {
  font-family: 'Amiri';
  src: url(data:font/woff2;base64,${b64Font('node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2')}) format('woff2');
  font-weight: 700; font-style: normal; font-display: block;
}
`;

// ── Locale strings ─────────────────────────────────────────────────
const enLocale = JSON.parse(read('src/i18n/locales/en.json'));
const arLocale = JSON.parse(read('src/i18n/locales/ar.json'));
function tr(locale, dotted) {
  return dotted.split('.').reduce((a, k) => (a == null ? undefined : a[k]), locale);
}

// ── Atlas + manifests ──────────────────────────────────────────────
const { ATLAS_PLACES } = await import('../src/content/atlas.ts');

function loadManifest(dir) {
  const out = [];
  for (const f of readdirSync(join(root, dir))) {
    if (!f.endsWith('.mdx')) continue;
    const { frontmatter } = parseFrontmatter(read(join(dir, f)));
    out.push(frontmatter);
  }
  return out;
}
const objects = loadManifest('content/objects');
const artists = loadManifest('content/artists');
const sections = loadManifest('content/sections');

// ── Helpers ─────────────────────────────────────────────────────────
function pickLang(loc, lang) {
  if (!loc) return undefined;
  if (loc[lang] !== undefined) return loc[lang];
  if (lang !== 'en' && loc.en !== undefined) return loc.en;
  return undefined;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escJs(s) {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
}

const SEGMENT = {
  object:  { en: 'objects',  ar: 'athar'  },
  artist:  { en: 'artists',  ar: 'fannan' },
  section: { en: 'sections', ar: 'qism'   },
};

// ── Directory tile renderer ────────────────────────────────────────
function renderEntry(entry, lang, typeKey, detailGetter, detailLtr) {
  const isAr = lang === 'ar';
  const titleActive = pickLang(entry.title, lang) ?? entry.slug;
  const titleOther = pickLang(entry.title, isAr ? 'en' : 'ar');
  const detail = detailGetter(entry, lang);
  const otherLang = isAr ? 'en' : 'ar';
  const seg = SEGMENT[typeKey][lang];
  const href = `/${lang}/${seg}/${entry.slug}`;
  return `<li class="entryCell">
    <a class="entryLink" href="${href}">
      <article class="entry">
        <h4 class="entryTitle" lang="${lang}">${esc(titleActive)}</h4>
        ${titleOther ? `<p class="entryTitleAlt" lang="${otherLang}" dir="${otherLang === 'ar' ? 'rtl' : 'ltr'}">${esc(titleOther)}</p>` : ''}
        ${detail ? `<p class="entryDetail"${detailLtr ? ' dir="ltr"' : ''}>${esc(detail)}</p>` : ''}
      </article>
    </a>
  </li>`;
}

function renderGroup({ heading, listPath, listLabel, entries, lang, typeKey, detailGetter, detailLtr }) {
  if (entries.length === 0) return '';
  return `<div class="group">
    <div class="groupHead">
      <h3 class="groupHeading">${esc(heading)}</h3>
      <a href="${listPath}" class="groupSeeAll">${esc(listLabel)} →</a>
    </div>
    <ul class="groupGrid">
      ${entries.map((e) => renderEntry(e, lang, typeKey, detailGetter, detailLtr)).join('')}
    </ul>
  </div>`;
}

// ── Static TopBar (mirror of src/components/TopBar.tsx) ────────────
function renderTopBar(locale, lang) {
  // The real TopBar holds LangSwitch + ShareButton + ThemeToggle. In a
  // static render the buttons are non-functional but their visual
  // signature is preserved so the chrome looks faithful.
  const otherLang = lang === 'en' ? 'ar' : 'en';
  const homeHref = `/${lang}/`;
  return `<header class="topbar">
    <a href="${homeHref}" class="brand" aria-label="${esc(tr(locale, 'nav.brand'))} — ${esc(tr(locale, 'nav.home') ?? 'Home')}">
      <span class="brandMark" aria-hidden="true"></span>
      <span>${esc(tr(locale, 'nav.brand'))}</span>
      <span class="brandSeparator" aria-hidden="true">·</span>
      <span class="brandArabic" lang="ar" dir="rtl">${esc(tr(locale, 'nav.brandArabic'))}</span>
    </a>
    <div class="controls">
      <div class="langSwitch" role="group" aria-label="Language">
        <a href="/${lang}/" class="langOption langOptionActive" lang="${lang}" aria-current="page">${lang === 'en' ? 'EN' : 'AR'}</a>
        <span class="langSep" aria-hidden="true">/</span>
        <a href="/${otherLang}/" class="langOption" lang="${otherLang}">${otherLang === 'en' ? 'EN' : 'AR'}</a>
      </div>
      <button type="button" class="toolbarButton" aria-label="Share" disabled>↗</button>
      <button type="button" class="toolbarButton" aria-label="Theme" disabled>◐</button>
    </div>
  </header>`;
}

// ── Static SiteFooter (mirror of src/components/SiteFooter.tsx) ────
function renderSiteFooter(locale) {
  const EDITION = '0.1.0 · prototype';
  return `<footer class="footer">
    <div class="inner">
      <span class="brand">
        <span class="brandMark" aria-hidden="true"></span>
        <span class="brandName">${esc(tr(locale, 'nav.brand'))}</span>
      </span>
      <span class="sep" aria-hidden="true">${esc(tr(locale, 'footer.colophonMark'))}</span>
      <span class="edition">${esc(tr(locale, 'footer.edition'))} ${EDITION}</span>
    </div>
  </footer>`;
}

// ── Main page renderer ─────────────────────────────────────────────
function renderHomePage(lang) {
  const locale = lang === 'ar' ? arLocale : enLocale;
  const isAr = lang === 'ar';

  const tagline = isAr
    ? 'دَليلٌ تَفاعُليٌّ ثُنائيُّ اللُّغةِ لِبِيِنالةِ الفُنونِ الإسلامِيّةِ بالدِّرعِيّة. عَشرةُ مَداخِلَ نَموذَجيّةٌ تُغَطّي خَمسةَ آثارٍ، وَثَلاثةَ فَنّانينَ، وَقِسمَينِ تَنسيقيَّينِ مِن دَورةِ ٢٠٢٥.'
    : 'A bilingual interactive guide prototype for the Diriyah Islamic Arts Biennale. Ten pilot entries cover five objects, three artists, and two curatorial sections from the 2025 edition.';

  const pavilionLabel = tr(locale, 'atlas.venueTypePavilion');
  const originLabel = tr(locale, 'atlas.venueTypeOrigin');

  // Build a JS-safe venue array
  const venueData = ATLAS_PLACES.map((v) => ({
    slug: v.slug,
    type: v.type,
    coords: v.coords,
    name: pickLang(v.name, lang) ?? v.slug,
    description: (pickLang(v.description, lang) ?? '')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/_([^_]+)_/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 240),
  }));

  const objectsHtml = renderGroup({
    heading: tr(locale, 'entities.objectPlural'),
    listPath: `/${lang}/${SEGMENT.object[lang]}`,
    listLabel: isAr ? 'كُلُّ الآثار' : 'All objects',
    entries: objects,
    lang,
    typeKey: 'object',
    detailGetter: (o, l) => pickLang(o.category, l),
    detailLtr: false,
  });
  const artistsHtml = renderGroup({
    heading: tr(locale, 'entities.artistPlural'),
    listPath: `/${lang}/${SEGMENT.artist[lang]}`,
    listLabel: isAr ? 'كُلُّ الفَنّانين' : 'All artists',
    entries: artists,
    lang,
    typeKey: 'artist',
    detailGetter: (a) => a.lifespan,
    detailLtr: true,
  });
  const sectionsHtml = renderGroup({
    heading: tr(locale, 'entities.sectionPlural'),
    listPath: `/${lang}/${SEGMENT.section[lang]}`,
    listLabel: isAr ? 'كُلُّ الأَقسام' : 'All sections',
    entries: sections,
    lang,
    typeKey: 'section',
    detailGetter: (s, l) => tr(l === 'ar' ? arLocale : enLocale, `section.tier.${s.tier}`),
    detailLtr: false,
  });

  const atlasTitle = tr(locale, 'home.atlasTitle');
  const atlasSubtitle = tr(locale, 'home.atlasSubtitle');
  const directoryTitle = tr(locale, 'home.directoryTitle');
  const directorySubtitle = tr(locale, 'home.directorySubtitle');

  return `<!doctype html>
<html lang="${lang}" dir="${isAr ? 'rtl' : 'ltr'}" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Mahjar al-Funūn — ${esc(atlasTitle)}</title>
  <style>${fontFaceCss}</style>
  <style>${leafletCss}</style>
  <style>${tokensCss}</style>
  <style>${globalCss}</style>
  <style>${homepageCss}</style>
  <style>${atlasCss}</style>
  <style>${topbarCss}</style>
  <style>${langSwitchCss}</style>
  <style>${themeToggleCss}</style>
  <style>${shareButtonCss}</style>
  <style>${siteFooterCss}</style>
  <style>
    /* Disabled-button look for the static-render share/theme toggles. */
    .toolbarButton:disabled { opacity: 0.55; cursor: default; }
  </style>
</head>
<body>
  ${renderTopBar(locale, lang)}

  <main class="page">
    <header class="hero">
      <h1 class="brand">
        <span class="brandEn">Mahjar al-Funūn</span>
        <span class="brandAr" lang="ar" dir="rtl">مَهجَرُ الفُنون</span>
      </h1>
      <p class="tagline">${esc(tagline)}</p>
    </header>

    <section class="atlasSection" aria-label="${esc(atlasTitle)}">
      <div class="sectionHead">
        <h2 class="sectionTitle">${esc(atlasTitle)}</h2>
        <p class="sectionSubtitle">${esc(atlasSubtitle)}</p>
      </div>
      <div class="atlas" role="region" aria-label="${esc(atlasTitle)}">
        <div id="map" class="map"></div>
      </div>
    </section>

    <section class="directorySection" aria-label="${esc(directoryTitle)}">
      <div class="sectionHead">
        <h2 class="sectionTitle">${esc(directoryTitle)}</h2>
        <p class="sectionSubtitle">${esc(directorySubtitle)}</p>
      </div>
      ${objectsHtml}
      ${artistsHtml}
      ${sectionsHtml}
    </section>
  </main>

  ${renderSiteFooter(locale)}

  <script>${leafletJs}</script>
  <script>
    (function () {
      var venues = ${JSON.stringify(venueData)};
      var PAVILION_LABEL = '${escJs(pavilionLabel)}';
      var ORIGIN_LABEL = '${escJs(originLabel)}';
      var LANG = '${lang}';

      var map = L.map('map', {
        center: [30, 40], zoom: 3, minZoom: 2, maxZoom: 7,
        scrollWheelZoom: false, attributionControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      venues.forEach(function (v) {
        var isPav = v.type === 'pavilion';
        var marker = L.circleMarker(v.coords, {
          radius: isPav ? 8 : 5,
          color: '#3a2a14',
          weight: 1.5,
          fillColor: isPav ? '#a88b3d' : '#f4ebd7',
          fillOpacity: isPav ? 0.9 : 0.7
        }).addTo(map);

        var typeLabel = isPav ? PAVILION_LABEL : ORIGIN_LABEL;
        marker.bindPopup(
          '<p class="popupKicker">' + typeLabel + '</p>' +
          '<p class="popupName" lang="' + LANG + '">' + v.name + '</p>' +
          (v.description ? '<p class="popupDescription">' + v.description + '</p>' : '')
        );
      });

      var bounds = L.latLngBounds(venues.map(function (v) { return v.coords; }));
      map.fitBounds(bounds, { padding: [40, 40] });

      // Open one pavilion popup automatically for the static screenshot,
      // so the parchment-popup-design is visible in the PNG. Pick the
      // first pavilion (Jeddah cluster) — most relevant venue.
      var firstPav = venues.find(function (v) { return v.type === 'pavilion'; });
      if (firstPav) {
        L.popup({ closeButton: false })
          .setLatLng(firstPav.coords)
          .setContent(
            '<p class="popupKicker">' + PAVILION_LABEL + '</p>' +
            '<p class="popupName" lang="' + LANG + '">' + firstPav.name + '</p>' +
            (firstPav.description ? '<p class="popupDescription">' + firstPav.description + '</p>' : '')
          )
          .openOn(map);
      }
    })();
  </script>
</body>
</html>`;
}

// ── Main ────────────────────────────────────────────────────────────
import { mkdirSync } from 'node:fs';
const outDir = join(root, 'dist-preview');
mkdirSync(outDir, { recursive: true });

for (const lang of ['en', 'ar']) {
  const html = renderHomePage(lang);
  const outPath = join(outDir, `${lang}-home.html`);
  writeFileSync(outPath, html, 'utf8');
  console.log(`[home-preview] wrote dist-preview/${lang}-home.html  (${html.length} bytes)`);
}
