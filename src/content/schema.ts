/**
 * MAHJAR AL-FUNŪN · Zod schema
 * ----------------------------------------------------------------------
 * Strict runtime validation for every entity's MDX frontmatter. Wired
 * into:
 *   • scripts/validate-corpus.mjs (build-time fail-fast)
 *   • src/content/registry.ts (optional dev-time sanity check)
 *
 * Design rules (codified from Mahjar GRAND_PLAN + Riḥlat Session 8):
 *
 *   1. Every Localized field requires `en` (museum-catalogue lingua
 *      franca). `ar` is recommended but optional; the validator may
 *      warn when missing, but won't fail.
 *
 *   2. Exactly 5 strata, ids '1' through '5' in order. Tuple semantics:
 *      a sixth stratum, or a missing '3', is an error.
 *
 *   3. ArtistCircle.direction === 'none' implies members.length === 0.
 *      ArtistCircle.direction !== 'none' implies members.length >= 1.
 *      This is the "Session 8 trip wire" — Riḥlat's hand-coded validator
 *      missed this; Zod's `superRefine` catches it from day one.
 *
 *   4. Cross-links carry `status: 'live'|'planned'`. Integrity (target
 *      slug exists in the corpus) is checked *after* per-entity parsing
 *      by `validateCorpusIntegrity` — schema validation alone cannot see
 *      across files.
 */

import { z } from 'zod';
import type { Lang, MediumType } from '@/types/entities';

// ───────────────────────────────────────────────────────────────────────
// §0 · Reusable primitives
// ───────────────────────────────────────────────────────────────────────

/** Slug discipline — kebab-case ASCII, no leading/trailing dash. */
export const SlugSchema = z
  .string()
  .min(1, 'slug must be non-empty')
  .regex(
    /^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/,
    'slug must be kebab-case ASCII (a-z, 0-9, -), no leading/trailing dash'
  );

/**
 * Bilingual Localized — EN required, AR optional.
 *
 * Why EN required:
 *   • Museum-catalogue discipline: international visitor sees EN.
 *   • Fallback chain (pickLang) terminates at EN; if EN is missing,
 *     the AR-only viewer sees nothing in EN-fallback mode.
 *   • Avoids the "Localized<T> with all keys empty" silent bug.
 *
 * Why AR optional (with a warning option, not error):
 *   • AR drafts catch up to EN during content authoring; tolerating
 *     missing AR keeps the dev loop fast.
 *   • CI/build can tighten this with a flag once the corpus is mature.
 */
const localizedString = z.object({
  en: z.string().min(1, 'en field required'),
  ar: z.string().min(1).optional(),
});

/** Localized<string[]> — for arrays like Artist.roleBadges. */
const localizedStringArray = z.object({
  en: z.array(z.string().min(1)).min(1, 'en array must have ≥1 entry'),
  ar: z.array(z.string().min(1)).optional(),
});

/**
 * Localized<string> that ALLOWS both en and ar to be missing
 * (only used for fields explicitly nullable per Object schema, e.g.
 * attributedTo when artistSlug is set).
 */
const localizedStringNullable = localizedString.nullable();

// ───────────────────────────────────────────────────────────────────────
// §1 · CrossLink
// ───────────────────────────────────────────────────────────────────────

const CrossLinkSchema = z.object({
  targetType: z.enum(['object', 'artist', 'section', 'venue', 'flow']),
  targetSlug: SlugSchema,
  note: localizedString,
  status: z.enum(['live', 'planned']),
});

// ───────────────────────────────────────────────────────────────────────
// §2 · Stratum + StrictStrata
// ───────────────────────────────────────────────────────────────────────

const StratumIdSchema = z.enum(['1', '2', '3', '4', '5']);

const StratumSchema = z.object({
  id: StratumIdSchema,
  period: localizedString,
  place: localizedString,
  title: localizedString,
  headline: localizedString,
  body: localizedString,
});

/**
 * Strict 5-tuple of strata with strict id ordering: positions 0..4
 * must carry ids '1'..'5' in order, no duplicates, no gaps.
 *
 * This is the Riḥlat Session-8 invariant that ran loose for 4 hours of
 * debug; Mahjar enforces it at the Zod layer from commit 1.
 */
const StrataSchema = z
  .array(StratumSchema)
  .length(5, 'exactly 5 strata required')
  .superRefine((strata, ctx) => {
    const expected = ['1', '2', '3', '4', '5'] as const;
    strata.forEach((stratum, idx) => {
      if (stratum.id !== expected[idx]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [idx, 'id'],
          message: `stratum at index ${idx} must have id '${expected[idx]}' (found '${stratum.id}')`,
        });
      }
    });
  });

// ───────────────────────────────────────────────────────────────────────
// §3 · ArtistCircle — the Session 8 trip wire
// ───────────────────────────────────────────────────────────────────────

const CircleMemberSchema = z.object({
  name: localizedString,
  arabicName: z.string().optional(),
  years: z.string().min(1),
  note: localizedString,
  artistSlug: SlugSchema.optional(),
});

/**
 * Circle.direction === 'none'  ⇒ members MUST be empty.
 * Circle.direction !== 'none'  ⇒ members.length MUST be >= 1.
 *
 * Hand-coded validators in Riḥlat allowed `direction='forward'` with
 * `members:[]`, which then crashed the renderer at runtime. Zod catches
 * it here before the file ever loads.
 */
const ArtistCircleSchema = z
  .object({
    direction: z.enum(['none', 'forward', 'backward', 'contemporary']),
    label: localizedString,
    members: z.array(CircleMemberSchema),
  })
  .superRefine((circle, ctx) => {
    if (circle.direction === 'none' && circle.members.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message:
          "ArtistCircle.direction='none' requires members:[] (empty); found " +
          `${circle.members.length} member(s)`,
      });
    }
    if (circle.direction !== 'none' && circle.members.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message:
          `ArtistCircle.direction='${circle.direction}' requires members.length >= 1; ` +
          'found empty array (this is the Session 8 trip wire — set direction:"none" ' +
          'until members are authored, or add at least one member)',
      });
    }
  });

// ───────────────────────────────────────────────────────────────────────
// §4 · Object (artwork)
// ───────────────────────────────────────────────────────────────────────

const MEDIUM_VALUES: readonly MediumType[] = [
  'manuscript',
  'ceramic',
  'textile',
  'calligraphy',
  'metalwork',
  'jewelry',
  'architecture',
  'contemporary-mixed',
];
const MediumSchema = z.enum(MEDIUM_VALUES as [MediumType, ...MediumType[]]);

export const ObjectSchema = z
  .object({
    slug: SlugSchema,
    type: z.literal('object'),
    tier: z.enum(['showcase', 'catalogue']),
    title: localizedString,
    category: localizedString,
    artistSlug: SlugSchema.nullable(),
    attributedTo: localizedStringNullable,
    medium: localizedString,
    dimensions: z.string().nullable(),
    dating: localizedString,
    originVenue: SlugSchema,
    currentLocation: localizedString,
    biennialSection: SlugSchema,
    strata: StrataSchema,
    sources: z
      .array(localizedString)
      .min(1, 'at least one source required (museum-catalogue discipline)'),
    relatedObjects: z.array(CrossLinkSchema).default([]),
    flow: MediumSchema.optional(),
  })
  .superRefine((obj, ctx) => {
    // Cross-consistency: if artistSlug is null, attributedTo MUST be set
    // (we need *some* attribution string — "anonymous, Iznik workshop"
    // is informative even when artistSlug is null).
    if (obj.artistSlug === null && obj.attributedTo === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['attributedTo'],
        message:
          'when artistSlug is null, attributedTo must be set (e.g. "anonymous, Iznik workshop")',
      });
    }
    // Inverse: if artistSlug is set, attributedTo should be null
    // (avoid double-bookkeeping).
    if (obj.artistSlug !== null && obj.attributedTo !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['attributedTo'],
        message:
          'when artistSlug is set, attributedTo must be null (the artist entity carries attribution)',
      });
    }
  });

// ───────────────────────────────────────────────────────────────────────
// §5 · Artist
// ───────────────────────────────────────────────────────────────────────

export const ArtistSchema = z.object({
  slug: SlugSchema,
  type: z.literal('artist'),
  tier: z.enum(['showcase', 'catalogue']),
  historical: z.boolean(),
  title: localizedString,
  biography: localizedString,
  lifespan: z.string().min(1),
  birthplace: localizedString,
  activeIn: localizedString,
  workMediums: localizedString,
  roleBadges: localizedStringArray,
  strata: StrataSchema,
  worksDisplayed: z.array(CrossLinkSchema).default([]),
  circle: ArtistCircleSchema,
  sources: z
    .array(localizedString)
    .min(1, 'at least one source required (museum-catalogue discipline)'),
});

// ───────────────────────────────────────────────────────────────────────
// §6 · Section
// ───────────────────────────────────────────────────────────────────────

export const SectionSchema = z.object({
  slug: SlugSchema,
  type: z.literal('section'),
  tier: z.enum(['magnum', 'cluster']),
  title: localizedString,
  curator: localizedString,
  curatorialStatement: localizedString,
  narrative: localizedString,
  objects: z.array(SlugSchema).default([]),
  artists: z.array(SlugSchema).default([]),
  venueAnchors: z.array(SlugSchema).default([]),
  sources: z
    .array(localizedString)
    .min(1, 'at least one source required'),
});

// ───────────────────────────────────────────────────────────────────────
// §7 · Venue (atlas record — declared in atlas.ts, not MDX, but schema
//      is here so build-time and tests share one definition)
// ───────────────────────────────────────────────────────────────────────

export const VenueSchema = z.object({
  slug: SlugSchema,
  coords: z.tuple([z.number(), z.number()]),
  type: z.enum(['pavilion', 'origin']),
  name: localizedString,
  description: localizedString,
  architecturalNote: localizedString.optional(),
});

// ───────────────────────────────────────────────────────────────────────
// §8 · Flow (medium taxonomy)
// ───────────────────────────────────────────────────────────────────────

export const FlowSchema = z.object({
  slug: MediumSchema, // slug MUST be one of the 8 MediumType values
  type: z.literal('flow'),
  title: localizedString,
  narrative: localizedString,
  sources: z.array(localizedString).default([]),
});

// ───────────────────────────────────────────────────────────────────────
// §9 · Per-type parser helpers
// ───────────────────────────────────────────────────────────────────────

export type ParsedObject = z.infer<typeof ObjectSchema>;
export type ParsedArtist = z.infer<typeof ArtistSchema>;
export type ParsedSection = z.infer<typeof SectionSchema>;
export type ParsedFlow = z.infer<typeof FlowSchema>;
export type ParsedVenue = z.infer<typeof VenueSchema>;

const SCHEMA_BY_TYPE = {
  object: ObjectSchema,
  artist: ArtistSchema,
  section: SectionSchema,
  flow: FlowSchema,
} as const;

export type ParsedEntity =
  | ParsedObject
  | ParsedArtist
  | ParsedSection
  | ParsedFlow;

/**
 * Parse a frontmatter object as a known entity type. Throws z.ZodError
 * on failure; the validator script catches and prints. The discriminator
 * is the entity type (passed in, since the YAML key `type` may not yet
 * be set — though our schemas check it via z.literal).
 */
export function parseFrontmatter(
  type: 'object' | 'artist' | 'section' | 'flow',
  raw: unknown
): ParsedEntity {
  const schema = SCHEMA_BY_TYPE[type];
  return schema.parse(raw);
}

/**
 * Safe variant — returns success/failure result instead of throwing.
 * Useful for collecting all errors in one validator pass.
 */
export function safeParseFrontmatter(
  type: 'object' | 'artist' | 'section' | 'flow',
  raw: unknown
): z.SafeParseReturnType<unknown, ParsedEntity> {
  const schema = SCHEMA_BY_TYPE[type];
  return schema.safeParse(raw);
}

// ───────────────────────────────────────────────────────────────────────
// §10 · Cross-entity integrity (called after per-entity parsing succeeds)
// ───────────────────────────────────────────────────────────────────────

export interface CorpusIndex {
  objectSlugs: ReadonlySet<string>;
  artistSlugs: ReadonlySet<string>;
  sectionSlugs: ReadonlySet<string>;
  flowSlugs: ReadonlySet<string>;
  venueSlugs: ReadonlySet<string>;
}

export interface IntegrityError {
  path: string;
  message: string;
}

/**
 * Once every MDX file has parsed into its schema, walk cross-links and
 * confirm targets exist. Zod alone cannot do this (per-file scope);
 * the caller (validate-corpus.mjs) builds the index and invokes this
 * pass after the per-file pass succeeds.
 */
export function validateCorpusIntegrity(
  objects: ParsedObject[],
  artists: ParsedArtist[],
  sections: ParsedSection[],
  flows: ParsedFlow[],
  index: CorpusIndex
): IntegrityError[] {
  const errors: IntegrityError[] = [];

  // Helper: check a cross-link
  function checkCrossLink(
    link: { targetType: string; targetSlug: string; status: string },
    path: string
  ): void {
    if (link.status !== 'live') return; // planned targets need not exist yet
    const pool =
      link.targetType === 'object'
        ? index.objectSlugs
        : link.targetType === 'artist'
          ? index.artistSlugs
          : link.targetType === 'section'
            ? index.sectionSlugs
            : link.targetType === 'venue'
              ? index.venueSlugs
              : link.targetType === 'flow'
                ? index.flowSlugs
                : null;
    if (!pool) {
      errors.push({ path, message: `unknown targetType '${link.targetType}'` });
      return;
    }
    if (!pool.has(link.targetSlug)) {
      errors.push({
        path,
        message: `${link.targetType} '${link.targetSlug}' not found in corpus`,
      });
    }
  }

  // Objects: artistSlug, originVenue, biennialSection, relatedObjects
  for (const obj of objects) {
    const p = `object/${obj.slug}`;
    if (obj.artistSlug !== null && !index.artistSlugs.has(obj.artistSlug)) {
      errors.push({
        path: `${p}#artistSlug`,
        message: `artist '${obj.artistSlug}' not found in corpus`,
      });
    }
    if (!index.venueSlugs.has(obj.originVenue)) {
      errors.push({
        path: `${p}#originVenue`,
        message: `venue '${obj.originVenue}' not found in atlas`,
      });
    }
    if (!index.sectionSlugs.has(obj.biennialSection)) {
      errors.push({
        path: `${p}#biennialSection`,
        message: `section '${obj.biennialSection}' not found in corpus`,
      });
    }
    obj.relatedObjects.forEach((link, i) =>
      checkCrossLink(link, `${p}#relatedObjects[${i}]`)
    );
  }

  // Artists: worksDisplayed (cross-links to objects)
  for (const artist of artists) {
    const p = `artist/${artist.slug}`;
    artist.worksDisplayed.forEach((link, i) =>
      checkCrossLink(link, `${p}#worksDisplayed[${i}]`)
    );
    // Circle members may carry artistSlug references too.
    artist.circle.members.forEach((member, i) => {
      if (member.artistSlug && !index.artistSlugs.has(member.artistSlug)) {
        errors.push({
          path: `${p}#circle.members[${i}].artistSlug`,
          message: `artist '${member.artistSlug}' not found in corpus`,
        });
      }
    });
  }

  // Sections: objects, artists, venueAnchors slug lists
  for (const section of sections) {
    const p = `section/${section.slug}`;
    section.objects.forEach((slug, i) => {
      if (!index.objectSlugs.has(slug)) {
        errors.push({
          path: `${p}#objects[${i}]`,
          message: `object '${slug}' not found in corpus`,
        });
      }
    });
    section.artists.forEach((slug, i) => {
      if (!index.artistSlugs.has(slug)) {
        errors.push({
          path: `${p}#artists[${i}]`,
          message: `artist '${slug}' not found in corpus`,
        });
      }
    });
    section.venueAnchors.forEach((slug, i) => {
      if (!index.venueSlugs.has(slug)) {
        errors.push({
          path: `${p}#venueAnchors[${i}]`,
          message: `venue '${slug}' not found in atlas`,
        });
      }
    });
  }

  // Flows: no cross-references in current schema. (Future: link to
  // featured objects of that medium; not in MVP.)
  void flows;

  return errors;
}

/**
 * Format a ZodError into a flat list of (path, message) pairs, for
 * pretty-printing by the validator script.
 */
export function formatZodIssues(err: z.ZodError): IntegrityError[] {
  return err.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

/**
 * Convenience: enforce that a Localized field has every language we
 * declare *required* for a given tier. For Mahjar this means: if the
 * entity is showcase tier, AR is recommended (warning-level, not
 * blocking); always required if a future flag turns this on.
 *
 * Currently exported for use in optional dev-time checks; the schema
 * itself requires only EN.
 */
export function isFullyBilingual(loc: { en: string; ar?: string }): boolean {
  return typeof loc.ar === 'string' && loc.ar.trim().length > 0;
}

// Re-export Lang and MediumType for callers that want them from one place.
export type { Lang, MediumType };
