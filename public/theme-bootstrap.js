/**
 * Mahjar al-Funūn · theme bootstrap.
 *
 * Pre-React script that prevents theme flicker (FOUC). Reads the theme
 * from localStorage or from `prefers-color-scheme`, and sets the
 * `data-theme` attribute on <html> BEFORE body parse begins. The
 * parchment/dark CSS variables key off this attribute, so the correct
 * colours are visible before React mounts.
 *
 * Loaded as an external script in index.html (not inline), so a strict
 * CSP `script-src 'self'` accepts it without needing `'unsafe-inline'`.
 *
 * Storage key: 'mahjar-theme' (Riḥlat used 'rihla-theme' — separate so
 * a visitor's choice doesn't bleed between projects).
 */
(function () {
  try {
    var t = localStorage.getItem('mahjar-theme');
    if (!t) {
      t = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {
    /* noop — localStorage blocked; fall through to default light theme */
  }
})();
