import yaml from 'js-yaml';

/**
 * Pure YAML-frontmatter splitter for MDX/Markdown files.
 *
 * Phase 7 · Path-B rendering. The .mdx files in /content/{objects,
 * artists,sections,flows}/ open with `---\n…\n---\n` followed by the
 * Markdown body. We treat them as "frontmatter + body" rather than as
 * compiled-MDX modules (Path A) because we ship no `@mdx-js/rollup`
 * dependency — see PHASE_7_HANDOFF.md §2.
 *
 * Why this lives in its own file (not in loader.ts):
 *   • loader.ts uses Vite's `import.meta.glob`, which is Vite-only.
 *   • This function is plain TS — usable from Node/tsx scripts
 *     (manifest generator, validators, smoke tests). Keeping the pure
 *     bit factored out avoids Vite-coupling those tools.
 *
 * Contract:
 *   • A file MUST start with `---` on its own line.
 *   • The YAML between the two `---` fences is parsed; the rest is
 *     returned untouched as `body` (with the leading newline trimmed).
 *   • Throws if no frontmatter is found — we don't silently degrade
 *     because every MDX file in this corpus is required to declare
 *     frontmatter (Zod-validated downstream).
 *
 * Compatible with `scripts/generate-manifest.mjs` (which uses the same
 * regex). If you change one, change the other.
 */
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export interface MdxContent<T> {
  /** YAML frontmatter parsed as the entity type. Caller is responsible
   *  for runtime validation if untrusted input (this corpus is trusted —
   *  generate-manifest.mjs + Zod validator run in the prebuild). */
  frontmatter: T;
  /** Markdown body — everything after the closing `---` fence, with
   *  leading whitespace preserved. In the current corpus the body is
   *  typically a single placeholder heading; the substantive prose lives
   *  inside the frontmatter's strata[i].body fields. */
  body: string;
}

export function parseFrontmatter<T>(raw: string): MdxContent<T> {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) {
    throw new Error(
      'parseFrontmatter: input does not start with a YAML frontmatter block ' +
        '(expected `---\\n…\\n---\\n` at offset 0)'
    );
  }
  // `match[1]` is the YAML body (capture group 1 of FRONTMATTER_RE).
  // noUncheckedIndexedAccess makes it `string | undefined` — but the
  // regex guarantees this group is present whenever `match` is truthy,
  // so the empty-string fallback below is unreachable in practice.
  const yamlSource = match[1] ?? '';
  const frontmatter = yaml.load(yamlSource) as T;
  const body = raw.slice(match[0].length);
  return { frontmatter, body };
}
