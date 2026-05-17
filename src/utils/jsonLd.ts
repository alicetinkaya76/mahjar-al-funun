import type {
  Artist,
  Lang,
  ObjectEntity,
  Section,
} from '@/types/entities';
import { pickLang, pickLangArray } from './localized';

/**
 * Schema.org JSON-LD builders.
 *
 * Each function returns a `Record<string, unknown>` suitable for
 * embedding inside a `<script type="application/ld+json">` block (the
 * `JsonLd` React component handles serialisation and `<` escaping).
 *
 * Phase 1: minimal — three entity types, no cross-link enrichment.
 * Phase 6 polish: add `creator`/`subjectOf` cross-references, image
 * URLs (once licensed), `breadcrumb` JSON-LD, `WebSite` site root.
 */

const SCHEMA_CONTEXT = 'https://schema.org';

/** Pick a value or fall back to undefined — JSON-LD prefers absent keys
 *  to empty strings. */
function pickOrUndef(value: ReturnType<typeof pickLang<string>>): string | undefined {
  return value && value.toString().trim().length > 0 ? value.toString() : undefined;
}

/** Build a VisualArtwork node for an Object entity. */
export function objectJsonLd(
  object: ObjectEntity,
  lang: Lang,
  origin: string,
  path: string,
): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'VisualArtwork',
    name: pickOrUndef(pickLang(object.title, lang)),
    inLanguage: lang,
    artform: pickOrUndef(pickLang(object.category, lang)),
    artMedium: pickOrUndef(pickLang(object.medium, lang)),
    dateCreated: pickOrUndef(pickLang(object.dating, lang)),
    locationCreated: pickOrUndef(pickLang(object.title, lang))
      ? object.originVenue
      : undefined,
    url: `${origin}${path}`,
    description: pickOrUndef(pickLang(object.title, lang)),
  };
}

/** Build a Person (or Organization-ish) node for an Artist entity. */
export function artistJsonLd(
  artist: Artist,
  lang: Lang,
  origin: string,
  path: string,
): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Person',
    name: pickOrUndef(pickLang(artist.title, lang)),
    inLanguage: lang,
    description: pickOrUndef(pickLang(artist.biography, lang)),
    birthPlace: pickOrUndef(pickLang(artist.birthplace, lang)),
    knowsAbout: pickLangArray(artist.roleBadges, lang),
    url: `${origin}${path}`,
  };
}

/** Build a CreativeWorkSeries (catalogue-style) node for a Section. */
export function sectionJsonLd(
  section: Section,
  lang: Lang,
  origin: string,
  path: string,
): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'ExhibitionEvent',
    name: pickOrUndef(pickLang(section.title, lang)),
    inLanguage: lang,
    description: pickOrUndef(pickLang(section.curatorialStatement, lang)),
    url: `${origin}${path}`,
  };
}

/** WebSite root — emitted on the home page. */
export function siteJsonLd(origin: string): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    name: 'Mahjar al-Funūn',
    alternateName: 'مَهجَرُ الفُنون',
    url: origin,
    inLanguage: ['en', 'ar'],
  };
}
