// Phase 7 · Deliverable 7.1 smoke test.
// ----------------------------------------------------------------------
// Per PHASE_7_HANDOFF.md §6 step 5: "Test 7.1 with a single throwaway
// page before moving to 7.2." This script is the throwaway test —
// runnable from Node without spinning up Vite.
//
// What it verifies:
//   1. parseFrontmatter (src/content/parseFrontmatter.ts) loads a real
//      MDX file and returns { frontmatter, body } with the right shape.
//   2. The frontmatter parses as expected (slug, type, strata length).
//   3. A stratum's Markdown body, run through marked, produces HTML
//      that contains inline italics for `*saz*`-style emphasis, and
//      anchor tags for `[label](/path)` cross-links.
//
// Run:  npx tsx scripts/test-mdx-loader.mjs
//
// Exit codes: 0 on pass, 1 on any failure (CI-friendly).

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '../src/content/parseFrontmatter.ts';
import { marked } from 'marked';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const fixture = join(root, 'content/objects/iznik-dish-saz.mdx');

let failed = false;
function check(name, cond, detail = '') {
  if (cond) {
    console.log(`  ✓ ${name}`);
  } else {
    console.error(`  ✗ ${name}${detail ? ' — ' + detail : ''}`);
    failed = true;
  }
}

console.log(`[7.1 smoke test] parsing ${fixture.replace(root + '/', '')}`);
const raw = readFileSync(fixture, 'utf8');
const { frontmatter, body } = parseFrontmatter(raw);

check('frontmatter is an object', typeof frontmatter === 'object' && frontmatter !== null);
check('frontmatter.slug matches filename', frontmatter.slug === 'iznik-dish-saz',
  `got: ${frontmatter.slug}`);
check('frontmatter.type is "object"', frontmatter.type === 'object',
  `got: ${frontmatter.type}`);
check('frontmatter.strata has 5 entries', Array.isArray(frontmatter.strata) && frontmatter.strata.length === 5,
  `got length: ${frontmatter.strata?.length}`);
check('body is non-empty string', typeof body === 'string' && body.length > 0,
  `got length: ${body.length}`);
check('body begins after the closing ---', !body.startsWith('---'),
  `body starts with: ${JSON.stringify(body.slice(0, 20))}`);

console.log(`\n[7.1 smoke test] rendering stratum-1 body (EN) through marked`);
const stratum1bodyEN = frontmatter.strata[0]?.body?.en;
check('stratum-1.body.en is a string', typeof stratum1bodyEN === 'string',
  `got type: ${typeof stratum1bodyEN}`);

const html = marked.parse(stratum1bodyEN, { async: false, gfm: true, breaks: false });
check('marked returned a string synchronously', typeof html === 'string');
check('html contains <p>', html.includes('<p>'));
check('html italicises *Line & Form*',
  html.includes('<em>Line &amp; Form</em>') || html.includes('<em>Line & Form</em>'),
  'looking for em-wrapped "Line & Form"');
check('html anchor-wraps the Sheikh Hamdullah cross-link',
  html.includes('href="/en/artists/sheikh-hamdullah"'),
  'looking for href="/en/artists/sheikh-hamdullah"');

console.log(`\n[7.1 smoke test] rendering stratum-1 headline (EN) through marked.parseInline`);
const stratum1headlineEN = frontmatter.strata[0]?.headline?.en;
const inlineHtml = marked.parseInline(stratum1headlineEN, { async: false, gfm: true });
check('parseInline returned a string synchronously', typeof inlineHtml === 'string');
check('parseInline did NOT wrap in <p>', !inlineHtml.startsWith('<p>'),
  `got: ${inlineHtml.slice(0, 50)}…`);
check('parseInline preserved italic *Line & Form*',
  inlineHtml.includes('<em>Line &amp; Form</em>') || inlineHtml.includes('<em>Line & Form</em>'));

console.log(`\n[7.1 smoke test] sample HTML head (50 chars): ${html.slice(0, 80)}…`);

if (failed) {
  console.error('\n[7.1 smoke test] FAILED');
  process.exit(1);
}
console.log('\n[7.1 smoke test] OK');
