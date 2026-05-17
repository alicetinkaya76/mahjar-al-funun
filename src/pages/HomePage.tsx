import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { listObjects, listArtists, listSections } from '@/content/registry';
import { ATLAS_PLACES } from '@/content/atlas';
import { pickLang } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import LeafletAtlas from '@/components/LeafletAtlas';

import styles from './HomePage.module.css';

/**
 * HomePage — Phase 7.6 · the landing page.
 *
 * Composition:
 *   1. HERO        — project title (EN + AR), short scholarly tagline
 *   2. ATLAS       — full-width LeafletAtlas with all 21 venues
 *   3. DIRECTORY   — grouped index of the 10 corpus entries (5 objects
 *                    + 3 artists + 2 sections), each linking to its
 *                    detail page. Visitors who don't want to navigate
 *                    the map have a flat directory below.
 *
 * Data flow is fully synchronous — atlas places live in
 * `src/content/atlas.ts` as a module const, and the three registry
 * `listX()` functions read the eager manifest. No useEntity hops, no
 * Suspense fallback inside HomePage — the route's outer Suspense
 * handles initial code-load.
 *
 * Why we don't show every venue/object cross-referenced together: that
 * would be Phase-8 territory (atlas pin → corpus highlight). For Phase
 * 7 the atlas is the geographical view; the directory below is the
 * editorial view; both compose the corpus without coupling.
 */

export default function HomePage() {
  const { lang } = useLang();
  const { t } = useTranslation();

  const objects = listObjects();
  const artists = listArtists();
  const sections = listSections();

  // The HomePage title is the project title itself (set by AppShell).
  usePageTitle(undefined);

  const tagline = lang === 'ar'
    ? 'دَليلٌ تَفاعُليٌّ ثُنائيُّ اللُّغةِ لِبِيِنالَةِ الفُنونِ الإسلامِيّةِ بالدِّرعِيّة. عَشرةُ مَداخِلَ نَموذَجيّةٌ تُغَطّي خَمسةَ آثارٍ، وَثَلاثةَ فَنّانينَ، وَقِسمَينِ تَنسيقيَّينِ مِن دَورةِ ٢٠٢٥.'
    : 'A bilingual interactive guide prototype for the Diriyah Islamic Arts Biennale. Ten pilot entries cover five objects, three artists, and two curatorial sections from the 2025 edition.';

  const isAr = lang === 'ar';

  return (
    <main className={styles.page}>
      {/* ── HERO ────────────────────────────────────────────────── */}
      <header className={styles.hero}>
        <h1 className={styles.brand}>
          <span className={styles.brandEn}>Mahjar al-Funūn</span>
          <span className={styles.brandAr} lang="ar" dir="rtl">
            مَهجَرُ الفُنون
          </span>
        </h1>
        <p className={styles.tagline}>{tagline}</p>
      </header>

      {/* ── ATLAS ───────────────────────────────────────────────── */}
      <section className={styles.atlasSection} aria-label={t('home.atlasTitle')}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>{t('home.atlasTitle')}</h2>
          <p className={styles.sectionSubtitle}>{t('home.atlasSubtitle')}</p>
        </div>
        <LeafletAtlas
          venues={ATLAS_PLACES}
          lang={lang}
          ariaLabel={t('home.atlasTitle')}
        />
      </section>

      {/* ── DIRECTORY ──────────────────────────────────────────── */}
      <section className={styles.directorySection} aria-label={t('home.directoryTitle')}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>{t('home.directoryTitle')}</h2>
          <p className={styles.sectionSubtitle}>{t('home.directorySubtitle')}</p>
        </div>

        {/* Three sub-groups, by entity type. Within each, items are
            authored-order (which is also tier-descending — showcase
            entries come before catalogue ones in the manifest). */}
        <DirectoryGroup
          heading={t('entities.objectPlural')}
          listPath={`/${lang}/${ENTITY_PATH_SEGMENT.object[lang]}`}
          listLabel={isAr ? 'كُلُّ الآثار' : 'All objects'}
          entries={objects.map((o) => ({
            slug: o.slug,
            title: pickLang(o.title, lang) ?? o.slug,
            titleAlt: pickLang(o.title, isAr ? 'en' : 'ar'),
            detail: pickLang(o.category, lang),
            href: `/${lang}/${ENTITY_PATH_SEGMENT.object[lang]}/${o.slug}`,
            lang,
          }))}
        />

        <DirectoryGroup
          heading={t('entities.artistPlural')}
          listPath={`/${lang}/${ENTITY_PATH_SEGMENT.artist[lang]}`}
          listLabel={isAr ? 'كُلُّ الفَنّانين' : 'All artists'}
          entries={artists.map((a) => ({
            slug: a.slug,
            title: pickLang(a.title, lang) ?? a.slug,
            titleAlt: pickLang(a.title, isAr ? 'en' : 'ar'),
            detail: a.lifespan,
            detailLtr: true,
            href: `/${lang}/${ENTITY_PATH_SEGMENT.artist[lang]}/${a.slug}`,
            lang,
          }))}
        />

        <DirectoryGroup
          heading={t('entities.sectionPlural')}
          listPath={`/${lang}/${ENTITY_PATH_SEGMENT.section[lang]}`}
          listLabel={isAr ? 'كُلُّ الأَقسام' : 'All sections'}
          entries={sections.map((s) => ({
            slug: s.slug,
            title: pickLang(s.title, lang) ?? s.slug,
            titleAlt: pickLang(s.title, isAr ? 'en' : 'ar'),
            detail: t(`section.tier.${s.tier}`),
            href: `/${lang}/${ENTITY_PATH_SEGMENT.section[lang]}/${s.slug}`,
            lang,
          }))}
        />
      </section>
    </main>
  );
}

// ──────────────────────────────────────────────────────────────────
// DirectoryGroup — one type-band of the directory (Objects, Artists,
// Sections). Each entry is a small Link tile with title + alt title +
// detail line.
// ──────────────────────────────────────────────────────────────────

interface DirectoryEntry {
  slug: string;
  title: string;
  titleAlt: string | undefined;
  detail: string | undefined;
  /** Force LTR on the detail line (e.g. for date spans). */
  detailLtr?: boolean;
  href: string;
  lang: 'en' | 'ar';
}

interface DirectoryGroupProps {
  heading: string;
  listPath: string;
  listLabel: string;
  entries: DirectoryEntry[];
}

function DirectoryGroup({ heading, listPath, listLabel, entries }: DirectoryGroupProps) {
  if (entries.length === 0) return null;

  return (
    <div className={styles.group}>
      <div className={styles.groupHead}>
        <h3 className={styles.groupHeading}>{heading}</h3>
        <Link to={listPath} className={styles.groupSeeAll}>
          {listLabel} →
        </Link>
      </div>
      <ul className={styles.groupGrid}>
        {entries.map((e) => {
          const otherLangAttr = e.lang === 'en' ? 'ar' : 'en';
          return (
            <li key={e.slug} className={styles.entryCell}>
              <Link to={e.href} className={styles.entryLink}>
                <article className={styles.entry}>
                  <h4 className={styles.entryTitle} lang={e.lang}>
                    {e.title}
                  </h4>
                  {e.titleAlt && (
                    <p
                      className={styles.entryTitleAlt}
                      lang={otherLangAttr}
                      dir={otherLangAttr === 'ar' ? 'rtl' : 'ltr'}
                    >
                      {e.titleAlt}
                    </p>
                  )}
                  {e.detail && (
                    <p
                      className={styles.entryDetail}
                      dir={e.detailLtr ? 'ltr' : undefined}
                    >
                      {e.detail}
                    </p>
                  )}
                </article>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
