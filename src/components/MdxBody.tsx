import { useMemo, useCallback, type MouseEvent } from 'react';
import { marked } from 'marked';
import { useNavigate } from 'react-router-dom';

import styles from './MdxBody.module.css';

/**
 * MdxBody — renders a Markdown string as HTML.
 *
 * Phase 7 · Path-B rendering. The .mdx files in this corpus carry their
 * substantive prose inside frontmatter fields (strata[i].body[lang],
 * Section.curatorialStatement[lang], etc.) — each of which is a plain
 * Markdown string. This component is the single render path for any
 * such string.
 *
 * Modes:
 *   block (default) — wraps marked output in a <div>; suitable for
 *                     stratum bodies, narrative paragraphs, sources.
 *   inline          — uses marked.parseInline (no <p> wrap); suitable for
 *                     headlines that contain `*italics*` and `[link]()`
 *                     but must sit inside <h2>/<h3>/<span> contexts where
 *                     <p> nesting would be invalid HTML.
 *
 * Internal-link interception:
 *   The corpus's Markdown bodies link to other pages via absolute
 *   site paths like `/en/artists/sheikh-hamdullah`. A raw <a href> click
 *   triggers a full-page navigation, which (a) breaks SPA flow with a
 *   white flash, and (b) misses BASE_PATH on subdirectory deploys
 *   (e.g. /mahjar-al-funun/) — the browser navigates to the wrong URL.
 *   We solve both by attaching a single click handler to the wrapper
 *   that intercepts in-app navigation and delegates to React Router's
 *   navigate(). External links (http(s)://, mailto:, target="_blank",
 *   or any modifier-key click) pass through unchanged.
 *
 * Why dangerouslySetInnerHTML is acceptable here:
 *   Content is author-controlled (us, in a git-tracked /content/ tree).
 *   Marked v15 preserves raw HTML by default — that's intentional in
 *   our authoring discipline. There is no untrusted user input on this
 *   render path.
 */
interface MdxBodyProps {
  body: string;
  /** Optional className applied to the wrapper element. */
  className?: string;
  /** Inline mode: no <p> wrap, suitable for headlines. */
  inline?: boolean;
}

export default function MdxBody({ body, className, inline = false }: MdxBodyProps) {
  const navigate = useNavigate();

  const html = useMemo(() => {
    // marked v15: both calls return string synchronously when no async
    // extensions are registered. `async: false` is the explicit default
    // and protects us from a future version flipping to Promise-return.
    const opts = { async: false, gfm: true, breaks: false } as const;
    return inline
      ? (marked.parseInline(body, opts) as string)
      : (marked.parse(body, opts) as string);
  }, [body, inline]);

  // Single delegated click handler — cheaper than rebinding listeners
  // per <a>, and survives re-renders without manual cleanup.
  const onClick = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (!anchor) return;

      // Honor user intent on modifier-clicks (open-in-new-tab etc.).
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.button !== 0) return; // left-click only
      if (anchor.target && anchor.target !== '_self') return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      // Only intercept site-absolute paths. External (http://, https://,
      // mailto:, tel:, javascript:) and protocol-relative (//host) pass through.
      if (!href.startsWith('/') || href.startsWith('//')) return;

      // Same-host check via the resolved href — defends against odd `<base>` tricks.
      const resolved = new URL(anchor.href, window.location.href);
      if (resolved.origin !== window.location.origin) return;

      e.preventDefault();
      // navigate() respects the BrowserRouter basename automatically;
      // we pass the path-as-authored ("/en/artists/foo") and Router
      // composes the final URL on subdirectory deploys.
      navigate(href);
    },
    [navigate]
  );

  const Wrapper = inline ? 'span' : 'div';
  return (
    <Wrapper
      className={[styles.body, className].filter(Boolean).join(' ')}
      onClick={onClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
