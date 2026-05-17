import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { homeUrl } from '@/router/paths';

/**
 * 404 page. Mahjar Phase 1 minimal: title + back-to-home link.
 * Phase 6 polish: "did you mean?" suggestions powered by didYouMean util.
 */
export default function NotFound() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const isAr = lang === 'ar';

  return (
    <main style={{ padding: '4rem 2rem', maxWidth: '36rem', margin: '0 auto', textAlign: 'center' }}>
      <h1 style={{ fontSize: '3rem', fontFamily: 'EB Garamond, serif', margin: 0 }}>404</h1>
      <p style={{ fontSize: '1.1rem', marginTop: '1rem', color: 'var(--fg-faint, #888)' }}>
        {isAr ? 'الصَّفحةُ غَيرُ مَوجودة' : 'Page not found'}
      </p>
      <p style={{ marginTop: '2rem' }}>
        <Link to={homeUrl(lang)}>{t('common.back')}</Link>
      </p>
    </main>
  );
}
