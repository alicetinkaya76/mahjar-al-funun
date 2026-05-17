import { useTranslation } from 'react-i18next';

import styles from './SiteFooter.module.css';

/**
 * Site-wide bottom chrome.
 *
 * Top chrome (TopBar) carries brand + language + theme;
 * bottom chrome carries the site signature.
 *
 * Visible on every page; placed below AppRoutes in App.tsx.
 *
 * Minimal design: a single line — brand mark · brand name · edition stamp.
 * Colours sit at --fg-faint so the footer never competes with page content.
 * RTL handled naturally by flex+dir=rtl on the document.
 *
 * Note: an About link will return when an About page is authored
 * (the version inherited from Riḥlat had one; we removed it during
 * Mahjar Phase 1 because no About content exists yet).
 */

const EDITION = '0.1.0 · prototype';

export default function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true" />
          <span className={styles.brandName}>{t('nav.brand')}</span>
        </span>

        <span className={styles.sep} aria-hidden="true">
          {t('footer.colophonMark')}
        </span>

        <span className={styles.edition}>
          {t('footer.edition')} {EDITION}
        </span>
      </div>
    </footer>
  );
}
