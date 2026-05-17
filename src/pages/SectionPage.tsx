import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useEntity } from '@/hooks/useEntity';
import { loadSectionBody } from '@/content/loader';
import { findVenue } from '@/content/atlas';
import { pickLang } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import CrossLinkCard from '@/components/CrossLinkCard';
import MdxBody from '@/components/MdxBody';

import styles from './SectionPage.module.css';

import type { Section, CrossLink } from '@/types/entities';
import type { MdxContent } from '@/content/loader';

/**
 * SectionPage — full curatorial entry for one Section entity.
 *
 * Shares the visual register of ObjectPage and ArtistPage (parchment
 * palette, serif/Amiri display stack, 52rem reading column) but diverges
 * in content layout because Section is the only entity-type without
 * strata — its substance is curatorial prose, not provenance layers.
 *
 *   1. KICKER         — entity type ("Section") · tier ("Magnum essay")
 *   2. HEADER         — bilingual title
 *   3. CURATOR LINE   — small-caps name(s) of the curator(s)
 *   4. CURATORIAL STATEMENT — the canonical paragraph(s) from
 *                              `curatorialStatement[lang]` via MdxBody
 *   5. NARRATIVE      — Mahjar's own framing of why this section matters
 *                       to the project, from `narrative[lang]` via MdxBody.
 *                       Visually distinct (slight indent / different
 *                       prose color) so the visitor can tell author voice
 *                       apart from biennale voice.
 *   6. OBJECTS DISPLAYED — CrossLinkCard grid for the section's `objects[]`
 *                          (slugs, no notes — we synthesise empty-note
 *                          CrossLinks so the card UI is reused).
 *   7. ARTISTS IN SECTION — same shape, for `artists[]`.
 *   8. VENUE ANCHORS  — inline cards reading directly from the atlas
 *                       (venues aren't entities with detail pages, so
 *                       they don't pass through CrossLinkCard).
 *   9. SOURCES
 *
 * Localized discipline: all of Section's Localized fields are typed as
 * `Localized` (not `Localized | null`), so pickLang takes them directly
 * — no `?? undefined` coalesce needed. The `Localized | null` trap from
 * Session 2 (ObjectEntity.attributedTo) does not appear on Section.
 */

export default function SectionPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLang();
  const { t } = useTranslation();

  const { entity: content, status } = useEntity<MdxContent<Section>>(
    slug,
    loadSectionBody
  );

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
        <p className={styles.kicker}>{t('entities.section')}</p>
        <h1 className={styles.title}>{slug}</h1>
        <p className={styles.metaIntro}>{t('common.comingSoon')}</p>
      </main>
    );
  }

  const sect = content.frontmatter;
  const titleActive = pickLang(sect.title, lang);
  const titleOther = pickLang(sect.title, lang === 'en' ? 'ar' : 'en');
  const curator = pickLang(sect.curator, lang);
  const curatorialStatement = pickLang(sect.curatorialStatement, lang);
  const narrative = pickLang(sect.narrative, lang);

  const otherLangAttr = lang === 'en' ? 'ar' : 'en';

  // Synthesise CrossLink shapes for the slug arrays. The section MDX
  // carries plain `objects: [slug1, slug2]` / `artists: [...]` rather
  // than curated-note CrossLinks, so the resulting cards have no `note`
  // body — CrossLinkCard handles that gracefully (no <p> rendered).
  const objectLinks: CrossLink[] = sect.objects.map((s) => ({
    targetType: 'object',
    targetSlug: s,
    note: {},
    status: 'live',
  }));
  const artistLinks: CrossLink[] = sect.artists.map((s) => ({
    targetType: 'artist',
    targetSlug: s,
    note: {},
    status: 'live',
  }));

  return (
    <main className={styles.page}>
      {/* ── HEADER ──────────────────────────────────────────────── */}
      <header className={styles.header}>
        <p className={styles.kicker}>
          <span>{t('entities.section')}</span>
          <span className={styles.kickerDot}>·</span>
          <span className={styles.tier}>{t(`section.tier.${sect.tier}`)}</span>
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

        {curator && (
          <p className={styles.curatorLine}>
            <span className={styles.curatorLabel}>
              {t('sections.curator')}:
            </span>{' '}
            <span className={styles.curatorValue}>
              <MdxBody body={curator} inline />
            </span>
          </p>
        )}
      </header>

      {/* ── CURATORIAL STATEMENT ─────────────────────────────────── */}
      {curatorialStatement && (
        <section
          className={styles.statement}
          aria-label={t('sections.curatorialStatement')}
        >
          <h2 className={styles.sectionTitle}>
            {t('sections.curatorialStatement')}
          </h2>
          <MdxBody body={curatorialStatement} className={styles.proseBody} />
        </section>
      )}

      {/* ── NARRATIVE (Mahjar's own framing) ─────────────────────── */}
      {narrative && (
        <section
          className={styles.narrative}
          aria-label={t('sections.narrative')}
        >
          <h2 className={styles.sectionTitle}>{t('sections.narrative')}</h2>
          <MdxBody body={narrative} className={styles.proseBody} />
        </section>
      )}

      {/* ── OBJECTS DISPLAYED ───────────────────────────────────── */}
      {objectLinks.length > 0 && (
        <section
          className={styles.related}
          aria-label={t('sections.objectsDisplayed')}
        >
          <h2 className={styles.sectionTitle}>{t('sections.objectsDisplayed')}</h2>
          <div className={styles.relatedGrid}>
            {objectLinks.map((link) => (
              <CrossLinkCard
                key={`object-${link.targetSlug}`}
                link={link}
                lang={lang}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── ARTISTS IN SECTION ──────────────────────────────────── */}
      {artistLinks.length > 0 && (
        <section
          className={styles.related}
          aria-label={t('sections.artistsInSection')}
        >
          <h2 className={styles.sectionTitle}>{t('sections.artistsInSection')}</h2>
          <div className={styles.relatedGrid}>
            {artistLinks.map((link) => (
              <CrossLinkCard
                key={`artist-${link.targetSlug}`}
                link={link}
                lang={lang}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── VENUE ANCHORS ───────────────────────────────────────── */}
      {sect.venueAnchors.length > 0 && (
        <section
          className={styles.venues}
          aria-label={t('sections.venueAnchors')}
        >
          <h2 className={styles.sectionTitle}>{t('sections.venueAnchors')}</h2>
          <ul className={styles.venuesList}>
            {sect.venueAnchors.map((venueSlug) => {
              const v = findVenue(venueSlug);
              if (!v) {
                // Defensive: validate-corpus should have caught a dangling
                // anchor, but if one slips through, render the bare slug
                // rather than crash.
                return (
                  <li key={venueSlug} className={styles.venueItem}>
                    <p className={styles.venueName}>{venueSlug}</p>
                  </li>
                );
              }
              const venueName = pickLang(v.name, lang) ?? v.slug;
              const venueDesc = pickLang(v.description, lang);
              return (
                <li key={venueSlug} className={styles.venueItem}>
                  <p className={styles.venueKicker}>
                    {v.type === 'pavilion'
                      ? t('atlas.venueTypePavilion')
                      : t('atlas.venueTypeOrigin')}
                  </p>
                  <p className={styles.venueName}>{venueName}</p>
                  {venueDesc && (
                    <div className={styles.venueDescription}>
                      <MdxBody body={venueDesc} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ── SOURCES ─────────────────────────────────────────────── */}
      {sect.sources.length > 0 && (
        <section className={styles.sources} aria-label={t('sections.sources')}>
          <h2 className={styles.sectionTitle}>{t('sections.sources')}</h2>
          <ol className={styles.sourcesList}>
            {sect.sources.map((src, i) => {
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
          to={`/${lang}/${ENTITY_PATH_SEGMENT.section[lang]}`}
          className={styles.backLink}
        >
          ← {t('entities.sectionPlural')}
        </Link>
      </nav>
    </main>
  );
}
