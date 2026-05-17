import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { listSections } from '@/content/registry';
import { pickLang } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import styles from './Listing.module.css';

/**
 * SectionsListPage — directory of all Section entries in the corpus.
 *
 * Card content: tier kicker (magnum/cluster) · bilingual title pair ·
 * curator excerpt (clamped to 2 lines via cardDetailClamped). Sections
 * are few (2 in the Phase-7 pilot corpus) but the page is included for
 * symmetry with the Objects and Artists directories — and so the AR
 * URL `/ar/qism` doesn't drop into a StubPage.
 */

export default function SectionsListPage() {
  const { lang } = useLang();
  const { t } = useTranslation();

  const sections = listSections();
  const pluralLabel = t('entities.sectionPlural');
  usePageTitle(pluralLabel);

  const otherLangAttr = lang === 'en' ? 'ar' : 'en';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>{pluralLabel}</p>
        <h1 className={styles.title}>{pluralLabel}</h1>
        <p className={styles.subtitle}>{t('sectionsList.subtitle')}</p>
        <p className={styles.count}>{t('sectionsList.count', { count: sections.length })}</p>
      </header>

      <ul className={styles.grid}>
        {sections.map((sect) => {
          const titleActive = pickLang(sect.title, lang);
          const titleOther = pickLang(sect.title, lang === 'en' ? 'ar' : 'en');
          const curator = pickLang(sect.curator, lang);
          const tierLabel = t(`section.tier.${sect.tier}`);
          const href = `/${lang}/${ENTITY_PATH_SEGMENT.section[lang]}/${sect.slug}`;

          return (
            <li key={sect.slug} className={styles.cell}>
              <Link to={href} className={styles.cellLink}>
                <article className={styles.card}>
                  <p className={styles.cardKicker}>
                    <span className={styles.cardKickerTier}>{tierLabel}</span>
                  </p>
                  <h2 className={styles.cardTitle} lang={lang}>{titleActive}</h2>
                  {titleOther && (
                    <p
                      className={styles.cardTitleAlt}
                      lang={otherLangAttr}
                      dir={otherLangAttr === 'ar' ? 'rtl' : 'ltr'}
                    >
                      {titleOther}
                    </p>
                  )}
                  {curator && (
                    <p className={`${styles.cardDetail} ${styles.cardDetailClamped}`}>
                      {curator}
                    </p>
                  )}
                </article>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
