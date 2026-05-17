import { useEffect } from 'react';

/**
 * Per-page `document.title` manager.
 *
 * Template: `<title> · Mahjar al-Funūn` — when title is empty or
 * whitespace, falls back to base brand alone ("Mahjar al-Funūn").
 *
 * Usage:
 *   const object = useObject(slug);
 *   usePageTitle(pickLang(object?.title, lang));
 *
 *   // HomePage: pass empty so the title is just the brand
 *   usePageTitle('');
 */
const BRAND = 'Mahjar al-Funūn';

export function usePageTitle(title: string | null | undefined): void {
  useEffect(() => {
    const trimmed = (title ?? '').trim();
    document.title = trimmed ? `${trimmed} · ${BRAND}` : BRAND;
  }, [title]);
}
