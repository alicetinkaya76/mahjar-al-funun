// Mahjar al-Funūn · corpus validator (Zod-integrated)
// -----------------------------------------------------------------------
// Two-pass validation:
//
//   Pass 1 (per-file)
//     For each MDX in content/{objects,artists,sections,flows}:
//       a. Read frontmatter; parse YAML.
//       b. Run the matching Zod schema (from src/content/schema.ts).
//       c. Collect issues (don't fail-fast; we want the whole picture).
//
//   Pass 2 (cross-corpus integrity)
//     Build slug indexes (artist, object, section, venue, flow).
//     For each entity, walk cross-links and confirm targets exist
//     (status:'live' only; status:'planned' is allowed to dangle).
//
// Output:
//   • count summary per entity type
//   • flat list of issues (file path + Zod path + message)
//   • exit 0 if zero issues, exit 1 otherwise
//
// Performance: O(files × schema-cost) for pass 1; O(crosslinks) for
// pass 2. For ~150 MDX with ~5 cross-links each, total wall-clock
// stays well under 1 s.
//
// Why tsx (not plain node): we import src/content/schema.ts (TypeScript +
// Zod) directly. tsx transpiles on the fly and is already a dev
// dependency from the manifest pipeline.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

// Import the schema layer (TypeScript) via tsx's on-the-fly transpiler.
import {
  safeParseFrontmatter,
  validateCorpusIntegrity,
  formatZodIssues,
} from '../src/content/schema.ts';
import { ATLAS_PLACE_SLUGS } from '../src/content/atlas.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const dirs = {
  object:  join(root, 'content/objects'),
  artist:  join(root, 'content/artists'),
  section: join(root, 'content/sections'),
  flow:    join(root, 'content/flows'),
};

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---/;

// ─── helpers ───────────────────────────────────────────────────────────

function readFrontmatter(path) {
  const raw = readFileSync(path, 'utf8');
  const match = raw.match(FM_RE);
  if (!match) {
    return { ok: false, error: 'no frontmatter block (--- … ---)' };
  }
  try {
    const fm = yaml.load(match[1]);
    if (!fm || typeof fm !== 'object') {
      return { ok: false, error: 'frontmatter is not an object' };
    }
    return { ok: true, value: fm };
  } catch (e) {
    return { ok: false, error: `YAML parse error: ${e.message}` };
  }
}

function scanDir(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => ({
      filename: f,
      slug: f.replace(/\.mdx$/, ''),
      path: join(dir, f),
    }));
}

// ─── Pass 1 — per-file ─────────────────────────────────────────────────

const errors = [];
const parsed = { object: [], artist: [], section: [], flow: [] };

for (const [type, dir] of Object.entries(dirs)) {
  for (const { slug, path } of scanDir(dir)) {
    const fm = readFrontmatter(path);
    if (!fm.ok) {
      errors.push({ file: path, path: '', message: fm.error });
      continue;
    }

    // Filename ↔ frontmatter consistency.
    if (fm.value.slug && fm.value.slug !== slug) {
      errors.push({
        file: path,
        path: 'slug',
        message: `frontmatter.slug '${fm.value.slug}' disagrees with filename slug '${slug}'`,
      });
    }
    if (fm.value.type && fm.value.type !== type) {
      errors.push({
        file: path,
        path: 'type',
        message: `frontmatter.type '${fm.value.type}' disagrees with directory '${type}'`,
      });
    }

    // Run Zod schema.
    const result = safeParseFrontmatter(type, fm.value);
    if (!result.success) {
      const issues = formatZodIssues(result.error);
      for (const issue of issues) {
        errors.push({ file: path, path: issue.path, message: issue.message });
      }
      continue;
    }

    parsed[type].push(result.data);
  }
}

// ─── Pass 2 — cross-corpus integrity ───────────────────────────────────

if (errors.length === 0) {
  const index = {
    objectSlugs:  new Set(parsed.object.map((o) => o.slug)),
    artistSlugs:  new Set(parsed.artist.map((a) => a.slug)),
    sectionSlugs: new Set(parsed.section.map((s) => s.slug)),
    flowSlugs:    new Set(parsed.flow.map((f) => f.slug)),
    venueSlugs:   ATLAS_PLACE_SLUGS,
  };

  const integrityErrors = validateCorpusIntegrity(
    parsed.object,
    parsed.artist,
    parsed.section,
    parsed.flow,
    index
  );

  for (const e of integrityErrors) {
    errors.push({ file: '(corpus)', path: e.path, message: e.message });
  }
}

// ─── Report ────────────────────────────────────────────────────────────

const counts = {
  object:  parsed.object.length,
  artist:  parsed.artist.length,
  section: parsed.section.length,
  flow:    parsed.flow.length,
};

console.log(
  `[validate] objects=${counts.object} artists=${counts.artist} sections=${counts.section} flows=${counts.flow}`
);

if (errors.length > 0) {
  console.error(`[validate] ${errors.length} issue(s):`);
  for (const e of errors) {
    const rel = e.file === '(corpus)' ? '(corpus)' : e.file.replace(root + '/', '');
    const pathPart = e.path ? `#${e.path}` : '';
    console.error(`  ✗ ${rel}${pathPart}: ${e.message}`);
  }
  process.exit(1);
}

console.log('[validate] OK · Zod-strict schema + cross-corpus integrity');
