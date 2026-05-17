import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useEntity } from '@/hooks/useEntity';
import { loadObjectBody } from '@/content/loader';
import { findArtist, findSection } from '@/content/registry';
import { findVenue } from '@/content/atlas';
import { pickLang } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import Stratigraphy from '@/components/Stratigraphy';
import CrossLinkCard from '@/components/CrossLinkCard';
import MdxBody from '@/components/MdxBody';

import styles from './ObjectPage.module.css';

import type { ObjectEntity } from '@/types/entities';
import type { MdxContent } from '@/content/loader';

/**
 * ObjectPage — full scholarly entry for one Object entity.
 *
 * Layout (top → bottom):
 *   1. KICKER         — tier badge ("Showcase entry" / "Catalogue entry")
 *   2. HEADER         — bilingual title (active lang large; the other lang
 *                       reads as a subtitle in opposing-script type)
 *   3. CATEGORY LINE  — italic, dimmed (e.g. "Ceramic dish, fritware…")
 *   4. ATTRIBUTION    — linked when artistSlug is set; falls back to the
 *                       attributedTo prose when null (workshop, anonymous)
 *   5. METADATA GRID  — medium · dating · dimensions · place of making ·
 *                       current location · biennale section · flow
 *   6. STRATIGRAPHY   — 5 strata, latest-first (per Plan §"Faz 4")
 *   7. RELATED        — cards to other corpus entities (relatedObjects[])
 *   8. SOURCES        — numbered scholarly citations (bilingual array)
 *
 * Data: useEntity(slug, loadObjectBody) returns MdxContent<ObjectEntity>
 *   ⇒ frontmatter is the full ObjectEntity with all bilingual fields and
 *     the 5 strata; body is the post-fence Markdown which currently
 *     carries only a placeholder heading in the pilot corpus.
 *
 * Phase 7 deliberately does not render the body text (frontmatter is the
 * substance for objects); a future flow page may use the body for prose.
 */

export default function ObjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLang();
  const { t } = useTranslation();

  const { entity: content, status } = useEntity<MdxContent<ObjectEntity>>(
    slug,
    loadObjectBody
  );

  // Update document title based on the title we resolve (lang-dependent).
  // We compute it unconditionally — when content is undefined the hook
  // receives undefined and falls back to the brand alone.
  const pageTitle = content ? pickLang(content.frontmatter.title, lang) : undefined;
  usePageTitle(pageTitle);

  if (status === 'loading') {
    return (
      <main className={styles.page} aria-busy="true">
        <p className={styles.loading}>{t('common.loading')}</p>
      </main>
    );
  }

  if (status === 'not-found' || !content) {
    return (
      <main className={styles.page}>
        <p className={styles.kicker}>{t('entities.object')}</p>
        <h1 className={styles.title}>{slug}</h1>
        <p className={styles.metaIntro}>
          {t('common.comingSoon')}
        </p>
      </main>
    );
  }

  const obj = content.frontmatter;
  const titleActive = pickLang(obj.title, lang);
  const titleOther = pickLang(obj.title, lang === 'en' ? 'ar' : 'en');
  const category = pickLang(obj.category, lang);
  const attribution = pickLang(obj.attributedTo ?? undefined, lang);
  const medium = pickLang(obj.medium, lang);
  const dating = pickLang(obj.dating, lang);
  const currentLocation = pickLang(obj.currentLocation, lang);

  // Resolve linked references (artist, section, origin venue) through
  // their registries. All three return undefined gracefully if the slug
  // is missing — only happens during authoring before validate runs.
  const artist = obj.artistSlug ? findArtist(obj.artistSlug) : null;
  const section = findSection(obj.biennialSection);
  const originVenue = findVenue(obj.originVenue);

  const isAr = lang === 'ar';
  const otherLangAttr = lang === 'en' ? 'ar' : 'en';

  return (
    <main className={styles.page}>
      {/* ── HEADER ──────────────────────────────────────────────── */}
      <header className={styles.header}>
        <p className={styles.kicker}>
          <span>{t('entities.object')}</span>
          <span className={styles.kickerDot}>·</span>
          <span className={styles.tier}>{t(`object.tier.${obj.tier}`)}</span>
        </p>

        <h1 className={styles.title} lang={lang}>
          {titleActive}
        </h1>

        {titleOther && (
          <p
            className={styles.titleAlt}
            lang={otherLangAttr}
            dir={otherLangAttr === 'ar' ? 'rtl' : 'ltr'}
          >
            {titleOther}
          </p>
        )}

        {category && <p className={styles.category}>{category}</p>}

        {/* Attribution line — linked when artistSlug present. */}
        {artist ? (
          <p className={styles.attribution}>
            {t('sections.attribution')}:{' '}
            <Link
              to={`/${lang}/${ENTITY_PATH_SEGMENT.artist[lang]}/${artist.slug}`}
              className={styles.attributionLink}
            >
              {pickLang(artist.title, lang)}
            </Link>
          </p>
        ) : attribution ? (
          <p className={styles.attribution}>
            {t('sections.attribution')}: <span>{attribution}</span>
          </p>
        ) : null}
      </header>

      {/* ── METADATA GRID ───────────────────────────────────────── */}
      <dl className={styles.metaGrid}>
        {medium && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('sections.medium')}</dt>
            <dd className={styles.metaValue}>
              <MdxBody body={medium} inline />
            </dd>
          </div>
        )}
        {dating && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('sections.dating')}</dt>
            <dd className={styles.metaValue}>{dating}</dd>
          </div>
        )}
        {obj.dimensions && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('sections.dimensions')}</dt>
            {/* Dimensions are language-agnostic numerals (cm); force LTR. */}
            <dd className={styles.metaValue} dir="ltr">{obj.dimensions}</dd>
          </div>
        )}
        {originVenue && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('sections.originVenue')}</dt>
            <dd className={styles.metaValue}>
              {pickLang(originVenue.name, lang) ?? originVenue.slug}
            </dd>
          </div>
        )}
        {currentLocation && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('sections.currentLocation')}</dt>
            <dd className={styles.metaValue}>
              <MdxBody body={currentLocation} inline />
            </dd>
          </div>
        )}
        {section && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('sections.biennialSection')}</dt>
            <dd className={styles.metaValue}>
              <Link
                to={`/${lang}/${ENTITY_PATH_SEGMENT.section[lang]}/${section.slug}`}
                className={styles.inlineLink}
              >
                {pickLang(section.title, lang) ?? section.slug}
              </Link>
            </dd>
          </div>
        )}
        {obj.flow && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('flows.label')}</dt>
            <dd className={styles.metaValue}>{t(`flows.${obj.flow}`)}</dd>
          </div>
        )}
      </dl>

      {/* ── STRATIGRAPHY ────────────────────────────────────────── */}
      <Stratigraphy strata={obj.strata} lang={lang} />

      {/* ── RELATED OBJECTS / CROSS-LINKS ───────────────────────── */}
      {obj.relatedObjects.length > 0 && (
        <section className={styles.related} aria-label={t('sections.relatedObjects')}>
          <h2 className={styles.sectionTitle}>{t('sections.relatedObjects')}</h2>
          <div className={styles.relatedGrid}>
            {obj.relatedObjects.map((link) => (
              <CrossLinkCard
                key={`${link.targetType}-${link.targetSlug}`}
                link={link}
                lang={lang}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── SOURCES ─────────────────────────────────────────────── */}
      {obj.sources.length > 0 && (
        <section className={styles.sources} aria-label={t('sections.sources')}>
          <h2 className={styles.sectionTitle}>{t('sections.sources')}</h2>
          <ol className={styles.sourcesList}>
            {obj.sources.map((src, i) => {
              const text = pickLang(src, lang);
              if (!text) return null;
              return (
                <li key={i} className={styles.sourceItem}>
                  <MdxBody body={text} inline />
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* ── FOOTER: subtle back link ────────────────────────────── */}
      <nav className={styles.footerNav}>
        <Link
          to={`/${lang}/${ENTITY_PATH_SEGMENT.object[lang]}`}
          className={styles.backLink}
        >
          {isAr ? '← ' : '← '}{t('entities.objectPlural')}
        </Link>
      </nav>
    </main>
  );
}
