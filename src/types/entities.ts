/**
 * MAHJAR AL-FUNŪN · data model
 * ----------------------------------------------------------------------
 * Bilingual EN/AR scholarly companion to the Diriyah Islamic Arts Biennale.
 *
 * Inherited from Riḥlat al-Kalimāt's architecture, with these differences:
 *  • Bilingual (EN/AR) — no TR.
 *  • Entity vocabulary: Object · Artist · Section · Venue · Flow
 *    (was: Word · Person · Book · Theme · Journey)
 *  • The five-stratum unit is now provenance (object history), not etymology.
 *  • Flow replaces Journey: medium taxonomy (8 media), not loanword archetypes.
 *  • Strict runtime validation lives in `src/content/schema.ts` (Zod) and
 *    is wired into `scripts/validate-corpus.mjs` from the first commit —
 *    Session 8 of Riḥlat surfaced the cost of *not* doing this.
 *
 * Design discipline:
 *  • Compile-time enforceable rules sit in this file (discriminated unions
 *    on ArtistCircle, VenueKind).
 *  • "Exactly 5 strata" is enforced at runtime by Zod (see schema.ts).
 *  • Section deliberately does NOT extend BaseEntity — it has no strata
 *    (it carries curatorial prose, not object-provenance).
 *  • Venue is a pure atlas record — it has no strata either; it sits in
 *    `src/content/atlas.ts` as a const, not as MDX.
 *  • Flow has narrative but no strata; one MDX file per medium type.
 */

// ───────────────────────────────────────────────────────────────────────
// §1 · Helper types
// ───────────────────────────────────────────────────────────────────────

export type Lang = 'en' | 'ar';

/** A field's bilingual dictionary. At least one language is expected
 *  (showcase tier: both; runtime validator enforces). */
export type Localized<T = string> = Partial<Record<Lang, T>>;

export type EntityType = 'object' | 'artist' | 'section' | 'venue' | 'flow';
export type Tier = 'showcase' | 'catalogue';
export type CircleDirection = 'forward' | 'contemporary' | 'backward' | 'none';
export type VenueKind = 'pavilion' | 'origin';

/**
 * Eight broad media taxa for Islamic-art objects. Each value is a slug,
 * URL-safe, lowercase. One MDX file per medium under `content/flows/`.
 *
 *   manuscript          → illuminated codices, scientific treatise pages,
 *                         Qurʾān bindings, miniature albums
 *   ceramic             → Iznik tiles, Persian lustre ware, Mamluk
 *                         blue-and-white, kāshī
 *   textile             → carpets, kiswah cloth, Ottoman silks, Mamluk
 *                         embroidery
 *   calligraphy         → standalone calligraphic panels, levha,
 *                         epigraphic stone or wood
 *   metalwork           → bronze ewers, inlaid trays, astrolabes,
 *                         celestial globes, Mamluk lamps
 *   jewelry             → Mughal jewelled objects, Al Thani-style
 *                         precious materials, gem-set ceremonial pieces
 *   architecture        → architectural fragments, mihrabs, pavilion
 *                         elements (the AlMusalla prize sits here)
 *   contemporary-mixed  → commissioned contemporary works, often
 *                         multi-media installation
 *
 * Updates: add a member here, add the matching i18n key under
 * `flows.<type>` in en.json/ar.json, and add the MDX file.
 */
export type MediumType =
  | 'manuscript'
  | 'ceramic'
  | 'textile'
  | 'calligraphy'
  | 'metalwork'
  | 'jewelry'
  | 'architecture'
  | 'contemporary-mixed';

/** Tupled array of all medium types — single source of truth for
 *  validator + UI mapping. Add a new medium = update three places:
 *  this list, MediumType union, i18n locale keys. */
export const MEDIUM_TYPES = [
  'manuscript',
  'ceramic',
  'textile',
  'calligraphy',
  'metalwork',
  'jewelry',
  'architecture',
  'contemporary-mixed',
] as const satisfies readonly MediumType[];

// ───────────────────────────────────────────────────────────────────────
// §2 · Stratum (provenance unit for Object and Artist)
// ───────────────────────────────────────────────────────────────────────

export type StratumId = '1' | '2' | '3' | '4' | '5';

/**
 * One provenance layer. Canonical stratum titles (per GRAND_PLAN
 * § "Stil sabitleri"):
 *   1 — "In the Biennale / في البِيِنالة"     (current display)
 *   2 — "Modern Collection / المَجموعةُ الحَديثة"     (20–21 c. movement)
 *   3 — "Historical Ownership / المِلكيّةُ التَّاريخيّة"  (historical patronage)
 *   4 — "Date of Creation / زَمَنُ الإنشاء"     (workshop and period)
 *   5 — "The Material · X / المادّةُ · X"     (material/technique origin)
 *
 * For Artist entities the same five-stratum frame is repurposed for the
 * artist's biographical/career trajectory.
 */
export interface Stratum {
  id: StratumId;
  /** Free-form date span — "c. 1640", "16th century, Tabriz workshop",
   *  "2025 →", "↓ before Iznik". The "↓" sigil marks pre-stratum (origin). */
  period: Localized;
  place: Localized;
  title: Localized;
  headline: Localized;
  /** Markdown body with inline italic transliterations + parenthetical
   *  scholarly references (author + year). Per GRAND_PLAN, every stratum
   *  body should carry ≥1 inline reference (museum-catalogue discipline). */
  body: Localized;
}

/** Strict-tuple alias — "exactly 5 strata" at the type level for code
 *  paths that hand-construct objects. MDX-parsed strata are validated
 *  by Zod at runtime. */
export type StrictStrata = readonly [Stratum, Stratum, Stratum, Stratum, Stratum];

// ───────────────────────────────────────────────────────────────────────
// §3 · CrossLink (sidebar cards, related-object links)
// ───────────────────────────────────────────────────────────────────────

export interface CrossLink {
  targetType: EntityType;
  targetSlug: string;
  note: Localized;
  status: 'live' | 'planned';
}

// ───────────────────────────────────────────────────────────────────────
// §4 · Base interface for stratified entities (Object, Artist)
// ───────────────────────────────────────────────────────────────────────

export interface BaseEntity {
  slug: string;
  type: EntityType;
  tier: Tier;
  title: Localized;
  strata: Stratum[];
  /** A list of bilingual citations — each entry is a `{ en?, ar? }`
   *  dictionary holding a single citation in each language. */
  sources: Localized[];
}

// ───────────────────────────────────────────────────────────────────────
// §5 · Object (artwork on display)
// ───────────────────────────────────────────────────────────────────────

export interface ObjectEntity extends BaseEntity {
  type: 'object';
  category: Localized;
  /** Slug of the artist entity (under `content/artists/`), or null if
   *  anonymous / attributed to a workshop or circle. */
  artistSlug: string | null;
  /** Free-form attribution when artistSlug is null — "circle of X",
   *  "school of Y", "anonymous, Iznik workshop". */
  attributedTo: Localized | null;
  medium: Localized;
  /** Free-form dimensions string — "32 × 21 cm", "diameter 18 cm".
   *  Null when not in published catalogues. */
  dimensions: string | null;
  dating: Localized;
  /** Atlas slug pointing to a venue of type 'origin' — where the object
   *  was made (e.g., 'iznik', 'isfahan'). */
  originVenue: string;
  /** Free-form text describing the object's permanent collection
   *  (museum, library, private collection). Distinct from biennialSection
   *  (where it's on display at the biennale). */
  currentLocation: Localized;
  /** Slug of the biennale section entity (under `content/sections/`)
   *  where this object is exhibited. */
  biennialSection: string;
  /** Cross-links to other objects in the corpus — same artist, same
   *  workshop, same medium, same patronage. */
  relatedObjects: CrossLink[];
  /** Optional: medium taxonomy slug (one of `MediumType`). When set,
   *  the object appears in the corresponding flow page. */
  flow?: MediumType;
}

// ───────────────────────────────────────────────────────────────────────
// §6 · Artist — discriminated by historical vs contemporary
// ───────────────────────────────────────────────────────────────────────

export interface ArtistCircleMember {
  name: Localized;
  arabicName?: string;
  years: string;
  note: Localized;
  artistSlug?: string;
}

/**
 * The artist's working circle. Two shapes:
 *   • direction === 'none'  → members must be empty (used when full circle
 *                              data isn't yet authored; placeholder OK).
 *   • direction !== 'none'  → members.length >= 1 is required at runtime
 *                              (Zod schema enforces; this is the Session 8
 *                              trip wire from Riḥlat — caught at the
 *                              schema level from day one).
 *
 * `direction` semantics:
 *   forward       → influence flowing forward in time (master → student)
 *   backward      → influence flowing backward (student → master)
 *   contemporary  → lateral (peers in same workshop or circle)
 */
export interface ArtistCircle {
  direction: CircleDirection;
  label: Localized;
  members: ArtistCircleMember[];
}

export interface Artist extends BaseEntity {
  type: 'artist';
  /** Historical figure (medieval/early-modern Islamic artist) vs
   *  contemporary artist (alive or 20-21 c.). UI exposes this as a badge. */
  historical: boolean;
  biography: Localized;
  lifespan: string;
  birthplace: Localized;
  activeIn: Localized;
  workMediums: Localized;
  /** Multi-language array of short role labels — ["Painter",
   *  "Calligrapher", "Illuminator"] / ["مُصَوِّر", "خَطّاط", "مُذَهِّب"]. */
  roleBadges: Localized<string[]>;
  /** Cross-links to objects (in this corpus) attributed to or
   *  associated with this artist. */
  worksDisplayed: CrossLink[];
  circle: ArtistCircle;
}

// ───────────────────────────────────────────────────────────────────────
// §7 · Section (biennale exhibition section / pavilion)
// ───────────────────────────────────────────────────────────────────────

export interface Section {
  slug: string;
  type: 'section';
  /** Section tier — magnum sections carry full curatorial essays
   *  (the seven 2025 components: AlBidayah, AlMadar, AlMuqtani, etc.);
   *  cluster sections are sub-themes or future expansion. */
  tier: 'magnum' | 'cluster';
  title: Localized;
  /** Free-form curator string — "Julian Raby, Amin Jaffer, Abdul Rahman
   *  Azzam" (artistic directors) or specific curator names. */
  curator: Localized;
  curatorialStatement: Localized;
  narrative: Localized;
  /** Slugs of object entities exhibited in this section. */
  objects: string[];
  /** Slugs of artist entities contributing to this section. */
  artists: string[];
  /** Slugs of venue entities (atlas pavilions) where this section is housed. */
  venueAnchors: string[];
  sources: Localized[];
}

// ───────────────────────────────────────────────────────────────────────
// §8 · Venue (atlas record — pavilion OR origin place of making)
// ───────────────────────────────────────────────────────────────────────

export interface Venue {
  slug: string;
  /** [latitude, longitude] in WGS84 — passes straight to Leaflet's
   *  LatLng convention. */
  coords: [number, number];
  type: VenueKind;
  name: Localized;
  description: Localized;
  /** Optional architectural note — for pavilions, a sentence on the
   *  building's significance (e.g., Aga Khan Award for the Hajj Terminal).
   *  For origin places, optional context (workshop tradition, urban role). */
  architecturalNote?: Localized;
}

// ───────────────────────────────────────────────────────────────────────
// §9 · Flow (medium taxonomy entry — one MDX per medium)
// ───────────────────────────────────────────────────────────────────────

export interface Flow {
  slug: MediumType;
  type: 'flow';
  title: Localized;
  /** Markdown narrative — definition of the medium, its place in
   *  Islamic-art history, what kinds of objects belong here. */
  narrative: Localized;
  sources: Localized[];
}

// ───────────────────────────────────────────────────────────────────────
// §10 · Corpus container — handed by the content loader to consumers
// ───────────────────────────────────────────────────────────────────────

export interface Corpus {
  objects: ObjectEntity[];
  artists: Artist[];
  sections: Section[];
  flows: Flow[];
}

// ───────────────────────────────────────────────────────────────────────
// §11 · Validation error type (thrown by Zod schema validators)
// ───────────────────────────────────────────────────────────────────────

export class CorpusValidationError extends Error {
  constructor(
    message: string,
    public readonly path: string
  ) {
    super(`[${path}] ${message}`);
    this.name = 'CorpusValidationError';
  }
}

/** Stratified entities — those carrying a five-stratum unit. */
export type StratifiedEntity = ObjectEntity | Artist;
