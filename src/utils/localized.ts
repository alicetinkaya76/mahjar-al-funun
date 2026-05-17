import type { Lang, Localized } from '@/types/entities';

/**
 * Mahjar fallback chain: only 'en' is a fallback.
 *
 *   AR active + AR missing → pickLang returns EN
 *   EN active + EN missing → pickLang returns undefined (caller's job to handle)
 *
 * This is intentional: museum-catalogue discipline insists that
 * EN copy is always present (the lingua franca for international visitors).
 * If EN is missing, that's a content-authoring error to surface, not a
 * silent fallback to some other language.
 *
 * The Zod schema in src/content/schema.ts enforces EN presence on every
 * Localized field, so in practice this branch is reached only during
 * authoring (the brief window between writing a field and validating).
 */
const FALLBACK_CHAIN: Lang[] = ['en'];

/**
 * Pick the value of a Localized<T> matching the active language; fall
 * back to EN if AR is missing; return undefined if EN is also missing.
 */
export function pickLang<T>(loc: Localized<T> | undefined, lang: Lang): T | undefined {
  if (!loc) return undefined;
  if (loc[lang] !== undefined) return loc[lang];
  for (const f of FALLBACK_CHAIN) {
    if (f !== lang && loc[f] !== undefined) return loc[f];
  }
  return undefined;
}

/** Array-valued helper — for Localized<string[]> (e.g. Artist.roleBadges). */
export function pickLangArray(
  loc: Localized<string[]> | undefined,
  lang: Lang
): string[] {
  return pickLang(loc, lang) ?? [];
}
