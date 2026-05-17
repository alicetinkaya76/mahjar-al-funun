import type { EntityType, Lang } from '@/types/entities';

/**
 * URL entity-segment definition — Mahjar's central path table.
 *
 * Architectural decision (forking from Riḥlat):
 *   Riḥlat held a single Turkish segment per entity type, language-agnostic:
 *     /tr/kelime/X · /en/kelime/X · /ar/kelime/X  (segment "kelime" in all)
 *
 *   Mahjar uses LANGUAGE-SPECIFIC segments instead:
 *     /en/objects/X · /ar/athar/X
 *     /en/artists/X · /ar/fannan/X
 *     /en/sections/X · /ar/qism/X
 *     /en/venues/X · /ar/makan/X
 *     /en/flows/X · /ar/wasit/X
 *
 * Why: for an Arabic-reading visitor `/ar/objects/X` is half-English; the
 * URL itself is part of the bilingual experience. The cost — `swapLangInPath`
 * must translate segments, not just swap the `:lang` prefix — is small and
 * paid once here.
 *
 * Bidirectional map below: ENTITY_PATH_SEGMENT is type→{lang→segment};
 * PATH_SEGMENT_TO_TYPE is segment→type (flat, both languages collapsed).
 */
export const ENTITY_PATH_SEGMENT: Record<EntityType, Record<Lang, string>> = {
  object:  { en: 'objects',  ar: 'athar'   },  // آثار
  artist:  { en: 'artists',  ar: 'fannan'  },  // فنّان
  section: { en: 'sections', ar: 'qism'    },  // قسم
  venue:   { en: 'venues',   ar: 'makan'   },  // مكان
  flow:    { en: 'flows',    ar: 'wasit'   },  // وسيط (canonical AR for "medium")
};

/**
 * Reverse map: any segment string (EN or AR) → EntityType.
 * Flat — both languages contribute. Used by routing to resolve a URL
 * segment to an entity type without knowing the active lang.
 */
export const PATH_SEGMENT_TO_TYPE: Record<string, EntityType> = (() => {
  const m: Record<string, EntityType> = {};
  for (const [type, langMap] of Object.entries(ENTITY_PATH_SEGMENT) as [
    EntityType,
    Record<Lang, string>,
  ][]) {
    for (const seg of Object.values(langMap)) m[seg] = type;
  }
  return m;
})();

/** All entity segment strings (both languages, flat). Used by router to
 *  declare lazy routes and by didYouMean's reserved-segment guard. */
export const ALL_ENTITY_SEGMENTS: readonly string[] = Object.keys(PATH_SEGMENT_TO_TYPE);

export const SUPPORTED_LANGS_TUPLE = ['en', 'ar'] as const;

export function isLang(value: string | undefined): value is Lang {
  return value === 'en' || value === 'ar';
}

export function isEntitySegment(seg: string | undefined): seg is string {
  return seg !== undefined && seg in PATH_SEGMENT_TO_TYPE;
}

/**
 * Resolve a path segment to its EntityType, regardless of which language
 * it came from. Returns null when the segment is not an entity segment.
 */
export function segmentToEntityType(seg: string): EntityType | null {
  return PATH_SEGMENT_TO_TYPE[seg] ?? null;
}

/** Canonical URL for an entity. */
export function entityUrl(lang: Lang, type: EntityType, slug: string): string {
  return `/${lang}/${ENTITY_PATH_SEGMENT[type][lang]}/${encodeURIComponent(slug)}`;
}

/** Home (atlas) URL for a language. */
export function homeUrl(lang: Lang): string {
  return `/${lang}`;
}

/**
 * Listing-page URLs — the slug-less form of an entity segment.
 * Mahjar uses the same segment for both singular and listing:
 *   /en/objects        → ObjectsListPage
 *   /en/objects/iznik-dish-2025-X → ObjectPage
 *
 * (Riḥlat used distinct plural segments — `kelimeler` for list,
 * `kelime` for single. Mahjar drops that split because, with
 * language-specific segments already taking the routing budget,
 * adding singular/plural per language would balloon the URL surface
 * 5×2×2 = 20 segments instead of 10.)
 */
export function entityListUrl(lang: Lang, type: EntityType): string {
  return `/${lang}/${ENTITY_PATH_SEGMENT[type][lang]}`;
}

/**
 * Swap the language prefix of a path AND translate any entity-segment
 * found inside. This is the bidirectional operation Mahjar adds over
 * Riḥlat's simple prefix-swap.
 *
 * Examples:
 *   swapLangInPath('/en/objects/iznik-dish', 'ar')
 *     → '/ar/athar/iznik-dish'
 *   swapLangInPath('/ar/fannan/sami-mohammed', 'en')
 *     → '/en/artists/sami-mohammed'
 *   swapLangInPath('/en', 'ar')   → '/ar'
 *   swapLangInPath('/', 'ar')     → '/ar'
 */
export function swapLangInPath(currentPath: string, nextLang: Lang): string {
  const parts = currentPath.split('/').filter(Boolean);
  if (parts.length === 0) return `/${nextLang}`;

  // Swap or insert the language prefix.
  if (isLang(parts[0])) {
    parts[0] = nextLang;
  } else {
    parts.unshift(nextLang);
  }

  // If parts[1] is an entity segment, translate it to nextLang's variant.
  if (parts.length >= 2) {
    const seg = parts[1];
    if (seg !== undefined) {
      const type = segmentToEntityType(seg);
      if (type !== null) {
        parts[1] = ENTITY_PATH_SEGMENT[type][nextLang];
      }
    }
  }

  return '/' + parts.join('/');
}
