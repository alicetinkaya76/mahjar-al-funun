import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

/**
 * Mahjar al-Funūn content-manifest plugin.
 *
 * Responsibilities:
 *   1. buildStart       — regenerate `src/content/manifest.generated.ts`
 *                          when a fresh build starts.
 *   2. configureServer  — during dev, watch content/{objects,artists,
 *                          sections,flows}/*.mdx; on change/add/unlink,
 *                          regenerate the manifest. Vite's module graph
 *                          invalidates automatically when the manifest
 *                          file on disk changes.
 *
 * Why a child process (spawnSync) rather than in-process dynamic import:
 *   • The generator is Node-only (fs, js-yaml). Dynamic import is
 *     possible but a subprocess is cleaner — generator errors stay
 *     local, log output is contained.
 *   • Runtime is small (< 100 ms for the planned ~10–150 MDX files).
 */
function mahjarContentManifest(): Plugin {
  const generatorPath = path.resolve(__dirname, 'scripts/generate-manifest.mjs');
  const manifestPath = path.resolve(__dirname, 'src/content/manifest.generated.ts');
  const tsxBin = path.resolve(
    __dirname,
    'node_modules/.bin',
    process.platform === 'win32' ? 'tsx.cmd' : 'tsx'
  );
  const contentRe = /\/content\/(objects|artists|sections|flows)\/[^/]+\.mdx$/;

  function regenerate(reason: string): void {
    const res = spawnSync(tsxBin, [generatorPath], {
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    });
    if (res.status === 0) {
      const out = (res.stdout ?? '').trim();
      // eslint-disable-next-line no-console
      console.log(`[mahjar-manifest:${reason}] ${out.split('\n').join(' ')}`);
    } else {
      // eslint-disable-next-line no-console
      console.error(`[mahjar-manifest:${reason}] generation failed (exit ${res.status})`);
      // eslint-disable-next-line no-console
      console.error(res.stderr ?? '');
    }
  }

  return {
    name: 'mahjar-content-manifest',

    buildStart() {
      regenerate('buildStart');
      if (!existsSync(manifestPath)) {
        throw new Error(
          `[mahjar-manifest] manifest still missing after generation: ${manifestPath}`
        );
      }
    },

    configureServer(server) {
      const handler = (file: string) => {
        const norm = file.replace(/\\/g, '/');
        if (!contentRe.test(norm)) return;
        regenerate('watch');
      };
      server.watcher.on('change', handler);
      server.watcher.on('add', handler);
      server.watcher.on('unlink', handler);
    },
  };
}

/**
 * Production-origin injection plugin.
 *
 * At build time, replaces `https://mahjar.example` placeholders in
 * index.html (OG/Twitter meta + canonical link) with the real origin.
 * Sources, by priority:
 *   1. SITE_ORIGIN env var (CI/CD/local deploy override)
 *   2. data/site-config.json → `origin` field
 *   3. Fallback: leave placeholder as-is (a clear marker that origin
 *      injection didn't happen — local builds remain inspectable)
 *
 * Only runs at `apply: 'build'`; dev server keeps placeholders so the
 * developer sees what production will replace.
 */
function mahjarOriginInject(): Plugin {
  const PLACEHOLDER = 'https://mahjar.example';

  function resolveOrigin(): string {
    // 1. Env override
    const env = process.env.SITE_ORIGIN;
    if (env && env.trim().length > 0) return env.trim().replace(/\/$/, '');

    // 2. data/site-config.json
    try {
      const configPath = path.resolve(__dirname, 'data/site-config.json');
      if (existsSync(configPath)) {
        const raw = readFileSync(configPath, 'utf8');
        const json = JSON.parse(raw);
        if (typeof json.origin === 'string' && json.origin.length > 0) {
          return String(json.origin).replace(/\/$/, '');
        }
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('[mahjar-origin] failed reading data/site-config.json:', e);
    }

    // 3. Fallback
    return PLACEHOLDER;
  }

  return {
    name: 'mahjar-origin-inject',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const origin = resolveOrigin();
        if (origin === PLACEHOLDER) {
          // eslint-disable-next-line no-console
          console.warn(
            `[mahjar-origin] using placeholder origin (${PLACEHOLDER}); set SITE_ORIGIN env or data/site-config.json for production`
          );
          return html;
        }
        const replaced = html.split(PLACEHOLDER).join(origin);
        // eslint-disable-next-line no-console
        console.log(`[mahjar-origin] injected production origin: ${origin}`);
        return replaced;
      },
    },
  };
}

export default defineConfig({
  // Base path for asset URLs:
  //   • local dev / preview     → BASE_PATH unset → '/' (default)
  //   • GitHub Pages production → BASE_PATH=/mahjar-al-funun/ set in CI
  //   • custom domain           → BASE_PATH=/
  // The trailing slash is significant — Vite builds asset URLs from it.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), mahjarContentManifest(), mahjarOriginInject()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
