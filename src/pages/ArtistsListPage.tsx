import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { listArtists } from '@/content/registry';
import { pickLang } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import styles from './Listing.module.css';

/**
 * ArtistsListPage — directory of all Artist entries in the corpus.
 *
 * Card content: historical-or-contemporary kicker · bilingual title
 * pair · lifespan. Sync read from `listArtists()`; same lazy-at-the-
 * route pattern as ObjectsListPage.
 */

export default function ArtistsListPage() {
  const { lang } = useLang();
  const { t } = useTranslation();

  const artists = listArtists();
  const pluralLabel = t('entities.artistPlural');
  usePageTitle(pluralLabel);

  const otherLangAttr = lang === 'en' ? 'ar' : 'en';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>{pluralLabel}</p>
        <h1 className={styles.title}>{pluralLabel}</h1>
        <p className={styles.subtitle}>{t('artistsList.subtitle')}</p>
        <p className={styles.count}>
          {t('artistsList.count', { count: artists.length })}
        </p>
      </header>

      <ul className={styles.grid}>
        {artists.map((artist) => {
          const titleActive = pickLang(artist.title, lang);
          const titleOther = pickLang(artist.title, lang === 'en' ? 'ar' : 'en');
          const tierLabel = artist.historical
            ? t('artist.meta.historicalBadge')
            : t('artist.meta.contemporaryBadge');
          const href = `/${lang}/${ENTITY_PATH_SEGMENT.artist[lang]}/${artist.slug}`;

          return (
            <li key={artist.slug} className={styles.cell}>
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
                  {artist.lifespan && (
                    <p className={styles.cardDetail} dir="ltr">{artist.lifespan}</p>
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
