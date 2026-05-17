import {
  listObjects,
  listArtists,
  listSections,
  listFlows,
} from '@/content/registry';
import { ALL_ENTITY_SEGMENTS, SUPPORTED_LANGS_TUPLE } from '@/router/paths';
import type { EntityType } from '@/types/entities';

/**
 * "Did you mean" suggestion utility.
 *
 * Compares the last URL segment against every entity slug in the
 * corpus and returns the closest matches. NotFound consumes the result:
 *
 *   /en/objects/iznikk-dish  → "Did you mean: iznik-dish (Object)?"
 *   /en/artists/sami-mohamd  → "Did you mean: sami-mohammed (Artist)?"
 *   /en/random-string        → (no match — empty array)
 *
 * Algorithm: normalised Levenshtein distance (lowercase + ASCII only).
 * Threshold: distance ≤ 3 OR substring match (≥ 3 chars). Score: lower
 * is better; substring matches get a small penalty by length difference.
 *
 * Why Levenshtein and not Trie/Aho-Corasick: the corpus is small
 * (Mahjar MVP ~10 entities; full biennale ~150). n × m ≈ tens of
 * thousands of operations — trivial in 404 handlers. A Trie would
 * be over-engineering.
 */

const MAX_DISTANCE = 3;
const MAX_RESULTS = 3;

export interface SuggestionMatch {
  slug: string;
  type: EntityType;
  /** Normalised distance (0 = exact match) */
  distance: number;
  /** Sort key, lower-is-better */
  score: number;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const m = a.length;
  const n = b.length;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);

  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,        // insertion
        prev[j] + 1,            // deletion
        prev[j - 1] + cost,     // substitution
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Search across all entity types; returns the closest matches scored.
 * Empty array when nothing matches.
 */
export function findEntitySuggestions(query: string): SuggestionMatch[] {
  if (!query || query.length < 2) return [];
  const q = normalize(query);
  if (q.length < 2) return [];

  const candidates: Array<{ slug: string; type: EntityType }> = [
    ...listObjects().map((o) => ({ slug: o.slug, type: 'object' as EntityType })),
    ...listArtists().map((a) => ({ slug: a.slug, type: 'artist' as EntityType })),
    ...listSections().map((s) => ({ slug: s.slug, type: 'section' as EntityType })),
    ...listFlows().map((f) => ({ slug: f.slug, type: 'flow' as EntityType })),
  ];

  const matches: SuggestionMatch[] = [];

  for (const c of candidates) {
    const normSlug = normalize(c.slug);
    const distance = levenshtein(q, normSlug);

    if (distance === 0) {
      matches.push({ slug: c.slug, type: c.type, distance: 0, score: 0 });
      continue;
    }

    const isSubstring = normSlug.includes(q) || q.includes(normSlug);
    if (isSubstring && q.length >= 3) {
      matches.push({
        slug: c.slug,
        type: c.type,
        distance,
        score: Math.abs(normSlug.length - q.length) + 0.5,
      });
      continue;
    }

    if (distance <= MAX_DISTANCE) {
      matches.push({ slug: c.slug, type: c.type, distance, score: distance });
    }
  }

  matches.sort((a, b) => a.score - b.score);
  return matches.slice(0, MAX_RESULTS);
}

/**
 * Reserved URL tokens that should never be treated as entity slugs.
 * Drives the slug-extraction guard below. Mahjar reserves:
 *   • all language codes (en, ar)
 *   • every entity-segment string in both languages
 *     (objects, athar, artists, fannan, sections, qism,
 *      venues, makan, flows, wasit)
 */
const RESERVED: ReadonlySet<string> = new Set<string>([
  ...SUPPORTED_LANGS_TUPLE,
  ...ALL_ENTITY_SEGMENTS,
]);

/**
 * Extract a slug-like last segment from a pathname. `/en/objects/iznik`
 * → 'iznik'. Empty when the trailing segment is a reserved token
 * (language code or entity segment).
 */
export function extractSlugFromPath(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  const last = parts[parts.length - 1];
  if (!last) return '';
  if (RESERVED.has(last)) return '';
  return last;
}
