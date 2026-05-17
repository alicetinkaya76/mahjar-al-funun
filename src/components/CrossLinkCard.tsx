import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { pickLang } from '@/utils/localized';
import { findArtist, findObject, findSection, findFlow } from '@/content/registry';
import { ENTITY_PATH_SEGMENT } from '@/router/paths';
import styles from './CrossLinkCard.module.css';

import type { CrossLink, EntityType, Lang, Localized } from '@/types/entities';

/**
 * CrossLinkCard — a small clickable card pointing from one entity to
 * another within the corpus.
 *
 * Used on ObjectPage (relatedObjects[]), Artist page (worksDisplayed[]),
 * and the workshop circle (members with artistSlug). Pattern is the
 * same in all three: resolve the target slug → entity title (in the
 * active language) and a curated `note` field that explains *why* the
 * cross-link is interesting.
 *
 * Status handling:
 *   • 'live'    → renders as a real <Link>. Hover bumps the title; the
 *                 right-arrow drifts slightly to telegraph navigation.
 *   • 'planned' → renders as a non-interactive card with reduced opacity
 *                 and a "Coming soon" badge. The Zod validator allows
 *                 'planned' cross-links to targets that don't yet exist
 *                 in the corpus — useful for authoring placeholders.
 *
 * Resolution: O(N) over the corresponding manifest array. With 10
 * entities total in Phase 7 this is trivial; if the corpus grows to
 * hundreds, we'd memoize a slug→entity map in the registry.
 */

interface CrossLinkCardProps {
  link: CrossLink;
  lang: Lang;
}

/** Look up the target's localized title in the manifest. Returns
 *  `undefined` if the slug isn't in the corpus (only legitimate when
 *  status === 'planned' — and even then we render a graceful fallback). */
function resolveTitle(targetType: EntityType, targetSlug: string): Localized | undefined {
  switch (targetType) {
    case 'object':
      return findObject(targetSlug)?.title;
    case 'artist':
      return findArtist(targetSlug)?.title;
    case 'section':
      return findSection(targetSlug)?.title;
    case 'flow':
      // Flow slugs are MediumType-typed; the manifest currently carries
      // 0 flows (Phase 7 scope) but the lookup is still safe.
      return findFlow(targetSlug as never)?.title;
    case 'venue':
      // Venues live in atlas.ts, not in the manifest. Cross-linking to
      // venues isn't a documented authoring pattern but the discriminated
      // union allows it; render the slug as a fallback in that edge case.
      return undefined;
  }
}

function buildPath(targetType: EntityType, targetSlug: string, lang: Lang): string {
  const segment = ENTITY_PATH_SEGMENT[targetType][lang];
  return `/${lang}/${segment}/${targetSlug}`;
}

export default function CrossLinkCard({ link, lang }: CrossLinkCardProps) {
  const { t } = useTranslation();
  const title = resolveTitle(link.targetType, link.targetSlug);
  const displayTitle = pickLang(title, lang) ?? link.targetSlug;
  const note = pickLang(link.note, lang);
  const typeLabel = t(`entities.${link.targetType}`);

  // status === 'planned' → render as muted static card with a badge.
  if (link.status === 'planned') {
    return (
      <article className={`${styles.card} ${styles.planned}`} aria-disabled="true">
        <p className={styles.kicker}>
          <span>{typeLabel}</span>
          <span className={styles.badge}>{t('common.comingSoon')}</span>
        </p>
        <h3 className={styles.title}>{displayTitle}</h3>
        {note && <p className={styles.note}>{note}</p>}
      </article>
    );
  }

  return (
    <Link to={buildPath(link.targetType, link.targetSlug, lang)} className={styles.cardLink}>
      <article className={styles.card}>
        <p className={styles.kicker}>{typeLabel}</p>
        <h3 className={styles.title}>{displayTitle}</h3>
        {note && <p className={styles.note}>{note}</p>}
        <span className={styles.arrow} aria-hidden="true">
          {/* The arrow direction follows reading direction: → in LTR,
              ← in RTL. We use the unicode “rightwards arrow” and rely on
              the document's `direction` to mirror it via a CSS transform. */}
          →
        </span>
      </article>
    </Link>
  );
}
