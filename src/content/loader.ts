import { parseFrontmatter, type MdxContent } from './parseFrontmatter';
import type {
  ObjectEntity,
  Artist,
  Section,
  Flow,
} from '@/types/entities';

/**
 * Lazy MDX content loader (Path B · Phase 7).
 *
 * Replaces the Phase-1 stub that expected `@mdx-js/rollup`-compiled
 * modules. Path-B reads each .mdx file as RAW TEXT via Vite's `?raw`
 * import suffix, then splits frontmatter from body at the YAML fence.
 *
 *   Phase-1 (deprecated):
 *     import.meta.glob<MdxModule>('../../content/objects/*.mdx')
 *       → loader returns { default: ReactComponent }  ← needs MDX plugin
 *
 *   Phase-7 (active):
 *     import.meta.glob<string>(
 *       '../../content/objects/*.mdx',
 *       { query: '?raw', import: 'default' }
 *     )
 *       → loader returns raw file text as a string
 *       → parseFrontmatter splits it into { frontmatter, body }
 *
 * Why lazy: every loader is `() => Promise<…>`, so each MDX is its own
 * dynamic-import chunk. Visiting one object page downloads that object's
 * body only — the other 4 stay un-fetched until their pages are visited.
 *
 * Coexistence with the eager manifest: `src/content/manifest.generated.ts`
 * currently inlines every entity's full frontmatter (~197 KB raw,
 * ~50 KB gzipped) for synchronous use by listing pages and cross-link
 * resolution. That's a known overlap. Trimming the manifest to a
 * summary-only shape is deferred — when it lands, the detail pages keep
 * working via this loader unchanged.
 */

type RawLoader = () => Promise<string>;
type RawLoaderMap = Record<string, RawLoader>;

const objectLoaders = import.meta.glob<string>(
  '../../content/objects/*.mdx',
  { query: '?raw', import: 'default' }
);

const artistLoaders = import.meta.glob<string>(
  '../../content/artists/*.mdx',
  { query: '?raw', import: 'default' }
);

const sectionLoaders = import.meta.glob<string>(
  '../../content/sections/*.mdx',
  { query: '?raw', import: 'default' }
);

const flowLoaders = import.meta.glob<string>(
  '../../content/flows/*.mdx',
  { query: '?raw', import: 'default' }
);

function pickLoader(map: RawLoaderMap, slug: string): RawLoader | undefined {
  // Filename match: `…/<slug>.mdx`. The glob keys are like
  // '../../content/objects/iznik-dish-saz.mdx'.
  const key = Object.keys(map).find((k) => k.endsWith(`/${slug}.mdx`));
  return key ? map[key] : undefined;
}

async function loadOf<T>(
  map: RawLoaderMap,
  slug: string
): Promise<MdxContent<T> | undefined> {
  const loader = pickLoader(map, slug);
  if (!loader) return undefined;
  const raw = await loader();
  return parseFrontmatter<T>(raw);
}

export async function loadObjectBody(
  slug: string
): Promise<MdxContent<ObjectEntity> | undefined> {
  return loadOf<ObjectEntity>(objectLoaders, slug);
}

export async function loadArtistBody(
  slug: string
): Promise<MdxContent<Artist> | undefined> {
  return loadOf<Artist>(artistLoaders, slug);
}

export async function loadSectionBody(
  slug: string
): Promise<MdxContent<Section> | undefined> {
  return loadOf<Section>(sectionLoaders, slug);
}

export async function loadFlowBody(
  slug: string
): Promise<MdxContent<Flow> | undefined> {
  return loadOf<Flow>(flowLoaders, slug);
}

// Re-export the content type for consumers (useEntity callers etc.).
export type { MdxContent } from './parseFrontmatter';
