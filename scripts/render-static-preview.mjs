// Phase 7 · Deliverable 7.3-7.4 static preview generator.
// ----------------------------------------------------------------------
// The dev server (npm run dev) is the canonical way to see the new
// detail pages in action. This script is a fallback: for each target in
// the TARGETS table it renders both EN and AR snapshots as self-contained
// HTML files, using the EXACT same parseFrontmatter + marked pipeline
// that the React app uses at runtime, and inlines the actual CSS
// modules so what you see in the .html file matches what the browser
// draws in the SPA.
//
// In Session 3 this script was generalised from a single-target,
// object-only emitter to a three-target, type-aware emitter:
//   • object  → renderObjectPage   → en/ar-{slug}.html
//   • artist  → renderArtistPage   → en/ar-{slug}.html
//   • section → renderSectionPage  → en/ar-{slug}.html
//
// What it does NOT exercise:
//   • React Router's link interception (output uses real <a href> tags)
//   • The Suspense fallback / useEntity loading state
//   • The TopBar / SiteFooter chrome
//   • HomePage / LeafletAtlas (Leaflet is a runtime-DOM component and
//     can't be SSR'd to static HTML; verify in dev server instead)
//
// What it DOES exercise:
//   • parseFrontmatter on real MDX files ✓
//   • marked.parse / marked.parseInline pathways used by MdxBody ✓
//   • Stratigraphy ordering (5 strata, latest-first) ✓
//   • Bilingual title pair, attribution, role-badge resolution ✓
//   • Metadata grid contents (object) / lifespan & meta (artist) ✓
//   • Cross-link cards across object/artist/section synthetic targets ✓
//   • Workshop circle members (artist) ✓
//   • Curatorial statement + narrative + venue anchors (section) ✓
//   • Sources list ✓
//   • RTL flip for the Arabic version (dir="rtl" on <html>) ✓

import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '../src/content/parseFrontmatter.ts';
import { marked } from 'marked';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// ── Target table — what to render ────────────────────────────────────
const TARGETS = [
  { type: 'object',  slug: 'iznik-dish-saz' },
  { type: 'artist',  slug: 'sultan-muhammad' },
  { type: 'section', slug: 'almadar' },
];

// ── Read shared design tokens + module CSS for inlining ──────────────
function readFile(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

// Strip CSS-module local-scoping artifacts — in the real build, Vite
// hashes class names. For the preview we keep source class names as-is
// and reference them as plain CSS class selectors.
function rawCssModule(rel) {
  return readFile(rel)
    .replace(/:global\(([^)]+)\)/g, '$1');
}

const tokensCss = readFile('src/styles/tokens.css');
const globalCss = readFile('src/styles/global.css')
  // strip the `@tailwind` lines for the preview — Tailwind isn't compiled here.
  .replace(/@tailwind [a-z]+;\s*/g, '');

// Inline @font-face for Amiri + EB Garamond so wkhtmltoimage renders
// real typography (Arabic tashkīl and Latin italics) instead of system
// font fallback. Requires @fontsource/amiri + @fontsource/eb-garamond
// installed (see scripts/render-home-preview.mjs for the same pattern).
function b64Font(rel) {
  return readFileSync(join(root, rel)).toString('base64');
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

// Per-page CSS bundles — loaded lazily so the preview file for an
// object page doesn't carry artist/section CSS, and vice versa.
// Site chrome (TopBar + SiteFooter + their subcomponents) wraps every
// preview so the render matches what users see in the live SPA.
const chromeCss = [
  rawCssModule('src/components/TopBar.module.css'),
  rawCssModule('src/components/LangSwitch.module.css'),
  rawCssModule('src/components/ThemeToggle.module.css'),
  rawCssModule('src/components/ShareButton.module.css'),
  rawCssModule('src/components/SiteFooter.module.css'),
];

const cssBundles = {
  object: [
    rawCssModule('src/pages/ObjectPage.module.css'),
    rawCssModule('src/components/Stratigraphy.module.css'),
    rawCssModule('src/components/MdxBody.module.css'),
    rawCssModule('src/components/CrossLinkCard.module.css'),
    ...chromeCss,
  ],
  artist: [
    rawCssModule('src/pages/ArtistPage.module.css'),
    rawCssModule('src/components/Stratigraphy.module.css'),
    rawCssModule('src/components/MdxBody.module.css'),
    rawCssModule('src/components/CrossLinkCard.module.css'),
    ...chromeCss,
  ],
  section: [
    rawCssModule('src/pages/SectionPage.module.css'),
    rawCssModule('src/components/MdxBody.module.css'),
    rawCssModule('src/components/CrossLinkCard.module.css'),
    ...chromeCss,
  ],
};

// Pull en/ar i18n strings inline (so the preview is independent of i18next).
const enLocale = JSON.parse(readFile('src/i18n/locales/en.json'));
const arLocale = JSON.parse(readFile('src/i18n/locales/ar.json'));

function tr(locale, dotted) {
  return dotted.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), locale);
}

// ── Build slug → entity maps across all manifests ───────────────────
function loadManifest(dir) {
  const out = {};
  for (const f of readdirSync(join(root, dir))) {
    if (!f.endsWith('.mdx')) continue;
    const raw = readFile(join(dir, f));
    const { frontmatter } = parseFrontmatter(raw);
    out[frontmatter.slug] = frontmatter;
  }
  return out;
}

const allObjects = loadManifest('content/objects');
const allArtists = loadManifest('content/artists');
const allSections = loadManifest('content/sections');

// Atlas venues for `originVenue` and venueAnchors resolution.
const { ATLAS_PLACES } = await import('../src/content/atlas.ts');
const venuesBySlug = Object.fromEntries(ATLAS_PLACES.map((v) => [v.slug, v]));

function findByType(targetType, targetSlug) {
  switch (targetType) {
    case 'object':  return allObjects[targetSlug];
    case 'artist':  return allArtists[targetSlug];
    case 'section': return allSections[targetSlug];
    default:        return undefined;
  }
}

const SEGMENT = {
  object:  { en: 'objects',  ar: 'athar'  },
  artist:  { en: 'artists',  ar: 'fannan' },
  section: { en: 'sections', ar: 'qism'   },
  venue:   { en: 'venues',   ar: 'makan'  },
  flow:    { en: 'flows',    ar: 'wasit'  },
};

// ── Tiny HTML escaper ───────────────────────────────────────────────
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Localised picker — same FALLBACK_CHAIN as src/utils/localized.ts ──
function pickLang(loc, lang) {
  if (!loc) return undefined;
  if (loc[lang] !== undefined) return loc[lang];
  if (lang !== 'en' && loc.en !== undefined) return loc.en;
  return undefined;
}

function pickLangArray(loc, lang) {
  return pickLang(loc, lang) ?? [];
}

// ── Marked wrappers matching MdxBody.tsx exactly ────────────────────
const markedOpts = { async: false, gfm: true, breaks: false };
function mdBlock(s) { return s ? marked.parse(s, markedOpts) : ''; }
function mdInline(s) { return s ? marked.parseInline(s, markedOpts) : ''; }

// ── Stratum renderer (used by Object and Artist) ────────────────────
function renderStratum(stratum, lang) {
  const title = pickLang(stratum.title, lang) ?? '';
  const period = pickLang(stratum.period, lang) ?? '';
  const place = pickLang(stratum.place, lang) ?? '';
  const headline = pickLang(stratum.headline, lang) ?? '';
  const body = pickLang(stratum.body, lang) ?? '';
  const metaParts = [period, place].filter(Boolean).join(' · ');

  return `
    <li class="stratum" data-stratum-id="${esc(stratum.id)}">
      <div class="marker" aria-hidden="true">
        <span class="markerDot">${esc(stratum.id)}</span>
      </div>
      <div class="content">
        <p class="kicker">
          <span class="kickerNum">· ${esc(stratum.id)} ·</span>
          <span class="kickerTitle">${esc(title)}</span>
        </p>
        ${metaParts ? `<p class="meta">${esc(metaParts)}</p>` : ''}
        ${headline ? `<h3 class="headline"><span class="body">${mdInline(headline)}</span></h3>` : ''}
        ${body ? `<div class="bodyWrap"><div class="body">${mdBlock(body)}</div></div>` : ''}
      </div>
    </li>`;
}

// ── Cross-link card (used by Object/Artist/Section) ─────────────────
function renderCrossLink(link, lang, locale) {
  const target = findByType(link.targetType, link.targetSlug);
  const title = pickLang(target?.title, lang) ?? link.targetSlug;
  const note = pickLang(link.note, lang) ?? '';
  const typeLabel = tr(locale, `entities.${link.targetType}`);
  const seg = SEGMENT[link.targetType]?.[lang] ?? link.targetType;

  if (link.status === 'planned') {
    return `
      <article class="card planned" aria-disabled="true">
        <p class="kicker">
          <span>${esc(typeLabel)}</span>
          <span class="badge">${esc(tr(locale, 'common.comingSoon'))}</span>
        </p>
        <h3 class="title">${esc(title)}</h3>
        ${note ? `<p class="note">${esc(note)}</p>` : ''}
      </article>`;
  }
  return `
    <a class="cardLink" href="/${lang}/${seg}/${esc(link.targetSlug)}">
      <article class="card">
        <p class="kicker">${esc(typeLabel)}</p>
        <h3 class="title">${esc(title)}</h3>
        ${note ? `<p class="note">${esc(note)}</p>` : ''}
        <span class="arrow" aria-hidden="true">→</span>
      </article>
    </a>`;
}

// ── Circle member (Artist only) ─────────────────────────────────────
function renderCircleMember(member, lang) {
  const name = pickLang(member.name, lang) ?? '';
  const note = pickLang(member.note, lang) ?? '';
  const showArabicCallout =
    lang === 'en' && member.arabicName && member.arabicName !== name;

  const inner = `
    <article class="circleMember">
      <p class="circleMemberName">
        <span lang="${lang}">${esc(name)}</span>
        ${showArabicCallout ? `<span class="circleMemberArabic" lang="ar" dir="rtl">${esc(member.arabicName)}</span>` : ''}
      </p>
      ${member.years ? `<p class="circleMemberYears" dir="ltr">${esc(member.years)}</p>` : ''}
      ${note ? `<p class="circleMemberNote"><span class="body">${mdInline(note)}</span></p>` : ''}
    </article>`;

  if (member.artistSlug) {
    return `
      <li class="circleMemberItem">
        <a class="circleMemberLink" href="/${lang}/${SEGMENT.artist[lang]}/${esc(member.artistSlug)}">
          ${inner}
        </a>
      </li>`;
  }
  return `<li class="circleMemberItem">${inner}</li>`;
}

// ── Static TopBar (mirror of src/components/TopBar.tsx) ───────────
function renderTopBar(locale, lang) {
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

// ── HTML document shell ─────────────────────────────────────────────
function buildShell({ lang, dir, pageTitle, type, slug, bodyHtml }) {
  const cssChunks = cssBundles[type] ?? [];
  const locale = lang === 'ar' ? arLocale : enLocale;
  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(pageTitle)}</title>
  <style>${fontFaceCss}</style>
  <style>${tokensCss}</style>
  <style>${globalCss}</style>
  ${cssChunks.map((c) => `<style>${c}</style>`).join('\n')}
  <style>
    .toolbarButton:disabled { opacity: 0.55; cursor: default; }
  </style>
</head>
<body>
  ${renderTopBar(locale, lang)}
  ${bodyHtml}
  ${renderSiteFooter(locale)}
</body>
</html>`;
}

// ── Object renderer ─────────────────────────────────────────────────
function renderObjectPage(obj, lang) {
  const locale = lang === 'ar' ? arLocale : enLocale;
  const titleActive = pickLang(obj.title, lang);
  const titleOther = pickLang(obj.title, lang === 'en' ? 'ar' : 'en');
  const otherLang = lang === 'en' ? 'ar' : 'en';
  const category = pickLang(obj.category, lang);
  const attribution = obj.attributedTo ? pickLang(obj.attributedTo, lang) : undefined;
  const medium = pickLang(obj.medium, lang);
  const dating = pickLang(obj.dating, lang);
  const currentLocation = pickLang(obj.currentLocation, lang);
  const artist = obj.artistSlug ? allArtists[obj.artistSlug] : null;
  const section = allSections[obj.biennialSection];
  const venue = venuesBySlug[obj.originVenue];

  const metaItems = [];
  if (medium) metaItems.push({ label: tr(locale, 'sections.medium'),
    value: `<span class="body">${mdInline(medium)}</span>` });
  if (dating) metaItems.push({ label: tr(locale, 'sections.dating'), value: esc(dating) });
  if (obj.dimensions) metaItems.push({ label: tr(locale, 'sections.dimensions'),
    value: `<span dir="ltr">${esc(obj.dimensions)}</span>` });
  if (venue) metaItems.push({ label: tr(locale, 'sections.originVenue'),
    value: esc(pickLang(venue.name, lang) ?? venue.slug) });
  if (currentLocation) metaItems.push({ label: tr(locale, 'sections.currentLocation'),
    value: `<span class="body">${mdInline(currentLocation)}</span>` });
  if (section) metaItems.push({ label: tr(locale, 'sections.biennialSection'),
    value: `<a class="inlineLink" href="/${lang}/${SEGMENT.section[lang]}/${section.slug}">${esc(pickLang(section.title, lang) ?? section.slug)}</a>` });
  if (obj.flow) metaItems.push({ label: tr(locale, 'flows.label'),
    value: esc(tr(locale, `flows.${obj.flow}`)) });

  const sourcesItems = obj.sources
    .map((src) => pickLang(src, lang)).filter(Boolean)
    .map((s) => `<li class="sourceItem"><span class="body">${mdInline(s)}</span></li>`)
    .join('');

  return `<main class="page">
    <header class="header">
      <p class="kicker">
        <span>${esc(tr(locale, 'entities.object'))}</span>
        <span class="kickerDot">·</span>
        <span class="tier">${esc(tr(locale, `object.tier.${obj.tier}`))}</span>
      </p>
      <h1 class="title" lang="${lang}">${esc(titleActive)}</h1>
      ${titleOther ? `<p class="titleAlt" lang="${otherLang}" dir="${otherLang === 'ar' ? 'rtl' : 'ltr'}">${esc(titleOther)}</p>` : ''}
      ${category ? `<p class="category">${esc(category)}</p>` : ''}
      ${artist
        ? `<p class="attribution">${esc(tr(locale, 'sections.attribution'))}: <a class="attributionLink" href="/${lang}/${SEGMENT.artist[lang]}/${artist.slug}">${esc(pickLang(artist.title, lang))}</a></p>`
        : attribution
          ? `<p class="attribution">${esc(tr(locale, 'sections.attribution'))}: <span>${esc(attribution)}</span></p>`
          : ''}
    </header>

    <dl class="metaGrid">
      ${metaItems.map((m) => `
        <div class="metaItem">
          <dt class="metaLabel">${esc(m.label)}</dt>
          <dd class="metaValue">${m.value}</dd>
        </div>`).join('')}
    </dl>

    <section class="stratigraphy" aria-label="${esc(tr(locale, 'sections.provenance'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.provenance'))}</h2>
      <ol class="list">
        ${obj.strata.map((s) => renderStratum(s, lang)).join('')}
      </ol>
    </section>

    ${obj.relatedObjects.length > 0 ? `
    <section class="related" aria-label="${esc(tr(locale, 'sections.relatedObjects'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.relatedObjects'))}</h2>
      <div class="relatedGrid">
        ${obj.relatedObjects.map((link) => renderCrossLink(link, lang, locale)).join('')}
      </div>
    </section>` : ''}

    ${sourcesItems ? `
    <section class="sources" aria-label="${esc(tr(locale, 'sections.sources'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.sources'))}</h2>
      <ol class="sourcesList">${sourcesItems}</ol>
    </section>` : ''}

    <nav class="footerNav">
      <a class="backLink" href="/${lang}/${SEGMENT.object[lang]}">← ${esc(tr(locale, 'entities.objectPlural'))}</a>
    </nav>
  </main>`;
}

// ── Artist renderer ─────────────────────────────────────────────────
function renderArtistPage(artist, lang) {
  const locale = lang === 'ar' ? arLocale : enLocale;
  const titleActive = pickLang(artist.title, lang);
  const titleOther = pickLang(artist.title, lang === 'en' ? 'ar' : 'en');
  const otherLang = lang === 'en' ? 'ar' : 'en';
  const biography = pickLang(artist.biography, lang);
  const birthplace = pickLang(artist.birthplace, lang);
  const activeIn = pickLang(artist.activeIn, lang);
  const workMediums = pickLang(artist.workMediums, lang);
  const roleBadges = pickLangArray(artist.roleBadges, lang);
  const circleLabel = pickLang(artist.circle.label, lang);

  const tierKey = artist.historical ? 'artist.meta.historicalBadge' : 'artist.meta.contemporaryBadge';

  return `<main class="page">
    <header class="header">
      <p class="kicker">
        <span>${esc(tr(locale, 'entities.artist'))}</span>
        <span class="kickerDot">·</span>
        <span class="tier">${esc(tr(locale, tierKey))}</span>
      </p>
      <h1 class="title" lang="${lang}">${esc(titleActive)}</h1>
      ${titleOther ? `<p class="titleAlt" lang="${otherLang}" dir="${otherLang === 'ar' ? 'rtl' : 'ltr'}">${esc(titleOther)}</p>` : ''}
      ${roleBadges.length > 0 ? `
        <ul class="roleBadges" aria-label="${esc(tr(locale, 'sections.attribution'))}">
          ${roleBadges.map((b) => `<li class="roleBadge">${esc(b)}</li>`).join('')}
        </ul>` : ''}
    </header>

    ${biography ? `
    <section class="biography" aria-label="Biography">
      <div class="biographyBody"><div class="body">${mdBlock(biography)}</div></div>
    </section>` : ''}

    <dl class="metaGrid">
      ${artist.lifespan ? `
        <div class="metaItem">
          <dt class="metaLabel">${esc(tr(locale, 'artist.meta.lifespan'))}</dt>
          <dd class="metaValue" dir="ltr">${esc(artist.lifespan)}</dd>
        </div>` : ''}
      ${birthplace ? `
        <div class="metaItem">
          <dt class="metaLabel">${esc(tr(locale, 'artist.meta.birthplace'))}</dt>
          <dd class="metaValue"><span class="body">${mdInline(birthplace)}</span></dd>
        </div>` : ''}
      ${activeIn ? `
        <div class="metaItem">
          <dt class="metaLabel">${esc(tr(locale, 'artist.meta.activeIn'))}</dt>
          <dd class="metaValue"><span class="body">${mdInline(activeIn)}</span></dd>
        </div>` : ''}
      ${workMediums ? `
        <div class="metaItem">
          <dt class="metaLabel">${esc(tr(locale, 'artist.meta.workMediums'))}</dt>
          <dd class="metaValue"><span class="body">${mdInline(workMediums)}</span></dd>
        </div>` : ''}
    </dl>

    <section class="stratigraphy" aria-label="${esc(tr(locale, 'sections.provenance'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.provenance'))}</h2>
      <ol class="list">${artist.strata.map((s) => renderStratum(s, lang)).join('')}</ol>
    </section>

    ${artist.worksDisplayed?.length > 0 ? `
    <section class="related" aria-label="${esc(tr(locale, 'sections.worksDisplayed'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.worksDisplayed'))}</h2>
      <div class="relatedGrid">
        ${artist.worksDisplayed.map((link) => renderCrossLink(link, lang, locale)).join('')}
      </div>
    </section>` : ''}

    ${artist.circle?.direction !== 'none' && artist.circle?.members?.length > 0 ? `
    <section class="circle" aria-label="${esc(tr(locale, 'sections.circle'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.circle'))}</h2>
      ${circleLabel ? `<p class="circleLabel"><span class="body">${mdInline(circleLabel)}</span></p>` : ''}
      <ul class="circleMembers">
        ${artist.circle.members.map((m) => renderCircleMember(m, lang)).join('')}
      </ul>
    </section>` : ''}

    ${artist.sources?.length > 0 ? `
    <section class="sources" aria-label="${esc(tr(locale, 'sections.sources'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.sources'))}</h2>
      <ol class="sourcesList">
        ${artist.sources.map((src) => pickLang(src, lang)).filter(Boolean)
          .map((s) => `<li class="sourceItem"><span class="body">${mdInline(s)}</span></li>`).join('')}
      </ol>
    </section>` : ''}

    <nav class="footerNav">
      <a class="backLink" href="/${lang}/${SEGMENT.artist[lang]}">← ${esc(tr(locale, 'entities.artistPlural'))}</a>
    </nav>
  </main>`;
}

// ── Section renderer ────────────────────────────────────────────────
function renderSectionPage(sect, lang) {
  const locale = lang === 'ar' ? arLocale : enLocale;
  const titleActive = pickLang(sect.title, lang);
  const titleOther = pickLang(sect.title, lang === 'en' ? 'ar' : 'en');
  const otherLang = lang === 'en' ? 'ar' : 'en';
  const curator = pickLang(sect.curator, lang);
  const statement = pickLang(sect.curatorialStatement, lang);
  const narrative = pickLang(sect.narrative, lang);

  // Synthesized CrossLinks for objects[] and artists[]
  const objectLinks = (sect.objects ?? []).map((s) => ({
    targetType: 'object', targetSlug: s, note: {}, status: 'live',
  }));
  const artistLinks = (sect.artists ?? []).map((s) => ({
    targetType: 'artist', targetSlug: s, note: {}, status: 'live',
  }));

  const venuesHtml = (sect.venueAnchors ?? []).map((vSlug) => {
    const v = venuesBySlug[vSlug];
    if (!v) return `<li class="venueItem"><p class="venueName">${esc(vSlug)}</p></li>`;
    const venueName = pickLang(v.name, lang) ?? v.slug;
    const venueDesc = pickLang(v.description, lang);
    const typeLabel = v.type === 'pavilion'
      ? tr(locale, 'atlas.venueTypePavilion')
      : tr(locale, 'atlas.venueTypeOrigin');
    return `<li class="venueItem">
      <p class="venueKicker">${esc(typeLabel)}</p>
      <p class="venueName">${esc(venueName)}</p>
      ${venueDesc ? `<div class="venueDescription"><div class="body">${mdBlock(venueDesc)}</div></div>` : ''}
    </li>`;
  }).join('');

  return `<main class="page">
    <header class="header">
      <p class="kicker">
        <span>${esc(tr(locale, 'entities.section'))}</span>
        <span class="kickerDot">·</span>
        <span class="tier">${esc(tr(locale, `section.tier.${sect.tier}`))}</span>
      </p>
      <h1 class="title" lang="${lang}">${esc(titleActive)}</h1>
      ${titleOther ? `<p class="titleAlt" lang="${otherLang}" dir="${otherLang === 'ar' ? 'rtl' : 'ltr'}">${esc(titleOther)}</p>` : ''}
      ${curator ? `<p class="curatorLine">
        <span class="curatorLabel">${esc(tr(locale, 'sections.curator'))}:</span>
        <span class="curatorValue"><span class="body">${mdInline(curator)}</span></span>
      </p>` : ''}
    </header>

    ${statement ? `
    <section class="statement" aria-label="${esc(tr(locale, 'sections.curatorialStatement'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.curatorialStatement'))}</h2>
      <div class="proseBody"><div class="body">${mdBlock(statement)}</div></div>
    </section>` : ''}

    ${narrative ? `
    <section class="narrative" aria-label="${esc(tr(locale, 'sections.narrative'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.narrative'))}</h2>
      <div class="proseBody"><div class="body">${mdBlock(narrative)}</div></div>
    </section>` : ''}

    ${objectLinks.length > 0 ? `
    <section class="related" aria-label="${esc(tr(locale, 'sections.objectsDisplayed'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.objectsDisplayed'))}</h2>
      <div class="relatedGrid">
        ${objectLinks.map((l) => renderCrossLink(l, lang, locale)).join('')}
      </div>
    </section>` : ''}

    ${artistLinks.length > 0 ? `
    <section class="related" aria-label="${esc(tr(locale, 'sections.artistsInSection'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.artistsInSection'))}</h2>
      <div class="relatedGrid">
        ${artistLinks.map((l) => renderCrossLink(l, lang, locale)).join('')}
      </div>
    </section>` : ''}

    ${venuesHtml ? `
    <section class="venues" aria-label="${esc(tr(locale, 'sections.venueAnchors'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.venueAnchors'))}</h2>
      <ul class="venuesList">${venuesHtml}</ul>
    </section>` : ''}

    ${sect.sources?.length > 0 ? `
    <section class="sources" aria-label="${esc(tr(locale, 'sections.sources'))}">
      <h2 class="sectionTitle">${esc(tr(locale, 'sections.sources'))}</h2>
      <ol class="sourcesList">
        ${sect.sources.map((src) => pickLang(src, lang)).filter(Boolean)
          .map((s) => `<li class="sourceItem"><span class="body">${mdInline(s)}</span></li>`).join('')}
      </ol>
    </section>` : ''}

    <nav class="footerNav">
      <a class="backLink" href="/${lang}/${SEGMENT.section[lang]}">← ${esc(tr(locale, 'entities.sectionPlural'))}</a>
    </nav>
  </main>`;
}

// ── Dispatch ────────────────────────────────────────────────────────
function renderBodyByType(entity, lang, type) {
  switch (type) {
    case 'object':  return renderObjectPage(entity, lang);
    case 'artist':  return renderArtistPage(entity, lang);
    case 'section': return renderSectionPage(entity, lang);
    default: throw new Error(`unknown type: ${type}`);
  }
}

function renderForLang(entity, lang, type) {
  const titleActive = pickLang(entity.title, lang);
  const pageTitle = `${titleActive} · Mahjar al-Funūn`;
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const bodyHtml = renderBodyByType(entity, lang, type);
  return buildShell({ lang, dir, pageTitle, type, slug: entity.slug, bodyHtml });
}

// ── Main ────────────────────────────────────────────────────────────
const outDir = join(root, 'dist-preview');
mkdirSync(outDir, { recursive: true });

for (const { type, slug } of TARGETS) {
  const entity = findByType(type, slug);
  if (!entity) {
    console.error(`[preview] ${type}/${slug} not found`);
    process.exit(1);
  }
  for (const lang of ['en', 'ar']) {
    const html = renderForLang(entity, lang, type);
    const outPath = join(outDir, `${lang}-${slug}.html`);
    writeFileSync(outPath, html, 'utf8');
    console.log(`[preview] wrote ${outPath.replace(root + '/', '')}  (${type})`);
  }
}
