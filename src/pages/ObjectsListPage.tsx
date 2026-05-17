import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { listObjects } from '@/content/registry';
import { pickLang } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import styles from './Listing.module.css';

/**
 * ObjectsListPage — directory of all Object entries in the corpus.
 *
 * Sync read from `listObjects()` (manifest-backed); no async hydration
 * (the page is already lazy at the route level via AppRoutes' Suspense).
 * Each card links to `/:lang/{objects,athar}/:slug`, the ObjectPage.
 *
 * Card content: tier badge · category italic · bilingual title pair.
 * No sort UI, no filter UI — pure scholarly directory per Session 3
 * brief. Sort/filter affordances are deferred (i18n keys for them
 * already exist in `objectsList.*`; the next phase can wire them).
 */

export default function ObjectsListPage() {
  const { lang } = useLang();
  const { t } = useTranslation();

  const objects = listObjects();
  const pluralLabel = t('entities.objectPlural');
  usePageTitle(pluralLabel);

  const otherLangAttr = lang === 'en' ? 'ar' : 'en';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>{pluralLabel}</p>
        <h1 className={styles.title}>{pluralLabel}</h1>
        <p className={styles.subtitle}>{t('objectsList.subtitle')}</p>
        <p className={styles.count}>
          {t('objectsList.count', { count: objects.length })}
        </p>
      </header>

      <ul className={styles.grid}>
        {objects.map((obj) => {
          const titleActive = pickLang(obj.title, lang);
          const titleOther = pickLang(obj.title, lang === 'en' ? 'ar' : 'en');
          const category = pickLang(obj.category, lang);
          const tierLabel = t(`object.tier.${obj.tier}`);
          const href = `/${lang}/${ENTITY_PATH_SEGMENT.object[lang]}/${obj.slug}`;

          return (
            <li key={obj.slug} className={styles.cell}>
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
                  {category && <p className={styles.cardDetail}>{category}</p>}
                </article>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
