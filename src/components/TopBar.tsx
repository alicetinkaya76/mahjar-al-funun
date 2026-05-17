import { useTranslation } from 'react-i18next';

import LangSwitch from './LangSwitch';
import ShareButton from './ShareButton';
import ThemeToggle from './ThemeToggle';
import styles from './TopBar.module.css';

interface TopBarProps {
  /** Brand-link target — can be customised when router context changes. */
  homeHref?: string;
}

/**
 * Sticky chrome — shared by every page.
 * Minimal by design: brand + language switch + theme toggle.
 * Routing-based nav (objects/artists/sections/flows) will be added in a
 * later phase once the corpus pages are written.
 */
export default function TopBar({ homeHref = '/' }: TopBarProps) {
  const { t } = useTranslation();

  return (
    <header className={styles.topbar}>
      <a
        href={homeHref}
        className={styles.brand}
        aria-label={`${t('nav.brand')} — ${t('nav.home')}`}
      >
        <span className={styles.brandMark} aria-hidden="true" />
        <span>{t('nav.brand')}</span>
        <span className={styles.brandSeparator} aria-hidden="true">
          ·
        </span>
        <span className={styles.brandArabic} lang="ar" dir="rtl">
          {t('nav.brandArabic')}
        </span>
      </a>

      <div className={styles.controls}>
        <LangSwitch />
        <ShareButton />
        <ThemeToggle />
      </div>
    </header>
  );
}
