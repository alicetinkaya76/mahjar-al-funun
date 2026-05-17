// Mahjar al-Funūn · sitemap builder
// -----------------------------------------------------------------------
// Emits public/sitemap.xml listing the home page and every entity URL
// in BOTH supported languages (EN + AR), using language-specific
// segments (objects/athar, artists/fannan, …).
//
// Origin: read from SITE_ORIGIN env var (CI sets it to the GitHub
// Pages URL). Falls back to a placeholder for local builds.
//
// Compared to Riḥlat: 3 langs × N entities → 2 langs × N entities.

import { existsSync, readdirSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function resolveOrigin() {
  // 1. Env override
  const env = process.env.SITE_ORIGIN;
  if (env && env.trim().length > 0) return env.trim().replace(/\/$/, '');
  // 2. data/site-config.json
  try {
    const configPath = join(root, 'data/site-config.json');
    if (existsSync(configPath)) {
      const json = JSON.parse(readFileSync(configPath, 'utf8'));
      if (typeof json.origin === 'string' && json.origin.length > 0) {
        return String(json.origin).replace(/\/$/, '');
      }
    }
  } catch (_) {
    /* fall through */
  }
  // 3. Placeholder
  return 'https://mahjar.example';
}

const SITE_ORIGIN = resolveOrigin();
const BASE_PATH = (process.env.BASE_PATH || '/').replace(/^\/?/, '/').replace(/\/$/, '');

/**
 * Resolve whether BASE_PATH is already included in SITE_ORIGIN.
 *
 * The deploy workflow sets SITE_ORIGIN to the full GitHub Pages URL
 * (e.g. https://owner.github.io/repo) — which already ends with the
 * BASE_PATH (/repo). In that case prepending BASE_PATH again would
 * produce /repo/repo/ paths (a real bug we shipped before this fix).
 *
 * For custom domains the workflow sets BASE_PATH='/' and SITE_ORIGIN
 * to the domain (no path) — no duplication risk there.
 *
 * For local builds without env vars, SITE_ORIGIN falls back to
 * 'https://mahjar.example' (no path) and BASE_PATH defaults to '/' —
 * also no duplication.
 *
 * Detection: if BASE_PATH is non-trivial ('/something' rather than ''
 * after the trailing-slash strip) and SITE_ORIGIN already ends with
 * that same path, skip the prepend.
 */
const baseAlreadyInOrigin =
  BASE_PATH !== '' && SITE_ORIGIN.endsWith(BASE_PATH);

const LANGS = ['en', 'ar'];

const ENTITY_SEGMENTS = {
  object:  { en: 'objects',  ar: 'athar'   },
  artist:  { en: 'artists',  ar: 'fannan'  },
  section: { en: 'sections', ar: 'qism'    },
  venue:   { en: 'venues',   ar: 'makan'   },
  flow:    { en: 'flows',    ar: 'wasit'   },
};

function scanSlugs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''));
}

const slugs = {
  object:  scanSlugs(join(root, 'content/objects')),
  artist:  scanSlugs(join(root, 'content/artists')),
  section: scanSlugs(join(root, 'content/sections')),
  flow:    scanSlugs(join(root, 'content/flows')),
};

function url(path) {
  // If SITE_ORIGIN already ends with BASE_PATH (workflow's
  // owner.github.io/repo case), skip the prepend to avoid /repo/repo/.
  const prefix = baseAlreadyInOrigin ? SITE_ORIGIN : `${SITE_ORIGIN}${BASE_PATH}`;
  return `${prefix}${path}`;
}

const urls = [];

// Home — one per language
for (const lang of LANGS) {
  urls.push(url(`/${lang}`));
}

// Entity listing pages — one per (entity-type, language)
for (const [type, segMap] of Object.entries(ENTITY_SEGMENTS)) {
  for (const lang of LANGS) {
    urls.push(url(`/${lang}/${segMap[lang]}`));
  }
}

// Entity detail pages — one per slug × language. Venue has no MDX (only
// const records in atlas.ts), so we skip it here; if a future Phase adds
// venue MDX, extend.
for (const type of ['object', 'artist', 'section', 'flow']) {
  for (const slug of slugs[type]) {
    for (const lang of LANGS) {
      urls.push(url(`/${lang}/${ENTITY_SEGMENTS[type][lang]}/${slug}`));
    }
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;

const outPath = join(root, 'public/sitemap.xml');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, xml, 'utf8');

console.log(
  `[sitemap] wrote ${urls.length} URLs (origin=${SITE_ORIGIN}, base=${BASE_PATH || '/'}) → public/sitemap.xml`
);
