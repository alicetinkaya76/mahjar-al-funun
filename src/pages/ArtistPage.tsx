import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useLang } from '@/hooks/useLang';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useEntity } from '@/hooks/useEntity';
import { loadArtistBody } from '@/content/loader';
import { pickLang, pickLangArray } from '@/utils/localized';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';

import Stratigraphy from '@/components/Stratigraphy';
import CrossLinkCard from '@/components/CrossLinkCard';
import MdxBody from '@/components/MdxBody';

import styles from './ArtistPage.module.css';

import type { Artist, ArtistCircleMember } from '@/types/entities';
import type { MdxContent } from '@/content/loader';

/**
 * ArtistPage — full scholarly entry for one Artist entity.
 *
 * Mirror of ObjectPage in section ordering and visual register, with the
 * artist-specific affordances slotted into the same skeleton:
 *
 *   1. KICKER         — entity type ("Artist") · historical/contemporary badge
 *   2. HEADER         — bilingual title (active large; alt smaller, opposing
 *                       script)
 *   3. BIOGRAPHY      — full prose paragraph(s) via MdxBody. This is the
 *                       artist's substantive intro and the one place where
 *                       a paragraph-length narrative sits before the
 *                       metadata grid. Replaces ObjectPage's `category`
 *                       line — which on Object is a single italic noun
 *                       phrase, whereas Artist needs a few sentences.
 *   4. ROLE BADGES    — small chip row, "Master painter · Head of …" — the
 *                       artist-flavoured analogue of an Object's category.
 *   5. METADATA GRID  — lifespan · birthplace · active in · working media
 *   6. STRATIGRAPHY   — 5 strata, latest-first. Repurposed from object
 *                       provenance to artist career arc; same component.
 *   7. WORKS DISPLAYED — CrossLinkCard grid for `worksDisplayed[]`.
 *   8. WORKSHOP & CIRCLE — direction label + members rendered as a card
 *                          grid. Per handoff §4, NOT a node-graph: each
 *                          member is a small card with name · years ·
 *                          note. If the member has an `artistSlug` *and*
 *                          that slug resolves in the corpus, the card is
 *                          a Link; otherwise it's static (most members
 *                          will be static — peers who aren't in our
 *                          pilot corpus).
 *   9. SOURCES        — numbered scholarly citations
 *
 * The Localized type discipline: per src/types/entities.ts, all Artist
 * Localized fields are non-null `Localized` (not `Localized | null`), so
 * no `?? undefined` coalesce is needed — pickLang accepts `Localized |
 * undefined` directly. Only ObjectEntity.attributedTo is the `| null`
 * trap; ArtistPage doesn't touch it.
 */

export default function ArtistPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLang();
  const { t } = useTranslation();

  const { entity: content, status } = useEntity<MdxContent<Artist>>(
    slug,
    loadArtistBody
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
        <p className={styles.kicker}>{t('entities.artist')}</p>
        <h1 className={styles.title}>{slug}</h1>
        <p className={styles.metaIntro}>{t('common.comingSoon')}</p>
      </main>
    );
  }

  const artist = content.frontmatter;
  const titleActive = pickLang(artist.title, lang);
  const titleOther = pickLang(artist.title, lang === 'en' ? 'ar' : 'en');
  const biography = pickLang(artist.biography, lang);
  const birthplace = pickLang(artist.birthplace, lang);
  const activeIn = pickLang(artist.activeIn, lang);
  const workMediums = pickLang(artist.workMediums, lang);
  const roleBadges = pickLangArray(artist.roleBadges, lang);
  const circleLabel = pickLang(artist.circle.label, lang);

  const otherLangAttr = lang === 'en' ? 'ar' : 'en';
  const tierBadgeKey = artist.historical
    ? 'artist.meta.historicalBadge'
    : 'artist.meta.contemporaryBadge';

  return (
    <main className={styles.page}>
      {/* ── HEADER ──────────────────────────────────────────────── */}
      <header className={styles.header}>
        <p className={styles.kicker}>
          <span>{t('entities.artist')}</span>
          <span className={styles.kickerDot}>·</span>
          <span className={styles.tier}>{t(tierBadgeKey)}</span>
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

        {/* Role-badge chip row — short, single-line, replaces ObjectPage's
            `category` italic line. Rendered only when at least one badge
            is present. */}
        {roleBadges.length > 0 && (
          <ul className={styles.roleBadges} aria-label={t('sections.attribution')}>
            {roleBadges.map((label, i) => (
              <li key={i} className={styles.roleBadge}>{label}</li>
            ))}
          </ul>
        )}
      </header>

      {/* ── BIOGRAPHY ───────────────────────────────────────────── */}
      {biography && (
        <section className={styles.biography} aria-label="Biography">
          <MdxBody body={biography} className={styles.biographyBody} />
        </section>
      )}

      {/* ── METADATA GRID ───────────────────────────────────────── */}
      <dl className={styles.metaGrid}>
        {artist.lifespan && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('artist.meta.lifespan')}</dt>
            {/* Lifespan is language-agnostic ("c. 1505 – 1555 CE"); LTR. */}
            <dd className={styles.metaValue} dir="ltr">{artist.lifespan}</dd>
          </div>
        )}
        {birthplace && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('artist.meta.birthplace')}</dt>
            <dd className={styles.metaValue}>
              <MdxBody body={birthplace} inline />
            </dd>
          </div>
        )}
        {activeIn && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('artist.meta.activeIn')}</dt>
            <dd className={styles.metaValue}>
              <MdxBody body={activeIn} inline />
            </dd>
          </div>
        )}
        {workMediums && (
          <div className={styles.metaItem}>
            <dt className={styles.metaLabel}>{t('artist.meta.workMediums')}</dt>
            <dd className={styles.metaValue}>
              <MdxBody body={workMediums} inline />
            </dd>
          </div>
        )}
      </dl>

      {/* ── STRATIGRAPHY (career arc) ──────────────────────────── */}
      <Stratigraphy strata={artist.strata} lang={lang} />

      {/* ── WORKS DISPLAYED ─────────────────────────────────────── */}
      {artist.worksDisplayed.length > 0 && (
        <section
          className={styles.related}
          aria-label={t('sections.worksDisplayed')}
        >
          <h2 className={styles.sectionTitle}>{t('sections.worksDisplayed')}</h2>
          <div className={styles.relatedGrid}>
            {artist.worksDisplayed.map((link) => (
              <CrossLinkCard
                key={`${link.targetType}-${link.targetSlug}`}
                link={link}
                lang={lang}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── WORKSHOP & CIRCLE ───────────────────────────────────── */}
      {artist.circle.direction !== 'none' && artist.circle.members.length > 0 && (
        <section className={styles.circle} aria-label={t('sections.circle')}>
          <h2 className={styles.sectionTitle}>{t('sections.circle')}</h2>
          {circleLabel && (
            <p className={styles.circleLabel}>
              <MdxBody body={circleLabel} inline />
            </p>
          )}
          <ul className={styles.circleMembers}>
            {artist.circle.members.map((m, i) => (
              <CircleMemberCard key={i} member={m} lang={lang} />
            ))}
          </ul>
        </section>
      )}

      {/* ── SOURCES ─────────────────────────────────────────────── */}
      {artist.sources.length > 0 && (
        <section className={styles.sources} aria-label={t('sections.sources')}>
          <h2 className={styles.sectionTitle}>{t('sections.sources')}</h2>
          <ol className={styles.sourcesList}>
            {artist.sources.map((src, i) => {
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
          to={`/${lang}/${ENTITY_PATH_SEGMENT.artist[lang]}`}
          className={styles.backLink}
        >
          ← {t('entities.artistPlural')}
        </Link>
      </nav>
    </main>
  );
}

/**
 * CircleMemberCard — inline subcomponent for one workshop-circle member.
 *
 * Per handoff §4: NOT a node-graph. Each member is a small card with
 *   • name (active language, with Arabic transliteration when present)
 *   • years (lifespan / active dates, plain string)
 *   • note (curator's bridge — what this peer contributed)
 *
 * If member.artistSlug is set, the card is wrapped in a Link to that
 * artist's page. Otherwise the card is static (most members in the pilot
 * corpus are peers who aren't authored as their own Artist entity — e.g.
 * Mīr Musavvir, Āqā Mīrak, etc. for Sulṭān Muḥammad's circle).
 */
interface CircleMemberCardProps {
  member: ArtistCircleMember;
  lang: import('@/types/entities').Lang;
}

function CircleMemberCard({ member, lang }: CircleMemberCardProps) {
  const name = pickLang(member.name, lang) ?? '';
  const note = pickLang(member.note, lang);
  // Show the Arabic transliteration alongside in EN view (and only when
  // it differs from the EN name and isn't already what's displayed).
  const showArabicCallout =
    lang === 'en' && member.arabicName && member.arabicName !== name;

  const body = (
    <article className={styles.circleMember}>
      <p className={styles.circleMemberName}>
        <span lang={lang}>{name}</span>
        {showArabicCallout && (
          <span className={styles.circleMemberArabic} lang="ar" dir="rtl">
            {member.arabicName}
          </span>
        )}
      </p>
      {member.years && (
        <p className={styles.circleMemberYears} dir="ltr">{member.years}</p>
      )}
      {note && (
        <p className={styles.circleMemberNote}>
          <MdxBody body={note} inline />
        </p>
      )}
    </article>
  );

  if (member.artistSlug) {
    return (
      <li className={styles.circleMemberItem}>
        <Link
          to={`/${lang}/${ENTITY_PATH_SEGMENT.artist[lang]}/${member.artistSlug}`}
          className={styles.circleMemberLink}
        >
          {body}
        </Link>
      </li>
    );
  }

  return <li className={styles.circleMemberItem}>{body}</li>;
}
