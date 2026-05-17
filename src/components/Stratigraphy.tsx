import { useTranslation } from 'react-i18next';

import { pickLang } from '@/utils/localized';
import MdxBody from './MdxBody';
import styles from './Stratigraphy.module.css';

import type { Lang, Stratum } from '@/types/entities';

/**
 * Stratigraphy — Mahjar's signature five-stratum timeline.
 *
 * The 5-stratum unit (1: current display → 5: material origin) is the
 * scholarly heart of every Object and Artist entity. Authors arrange the
 * strata 1-first → 5-last in the MDX, which is also the visitor's
 * walk-back order: today's biennale is at the top, the material's deep
 * past at the bottom. The component preserves that order — no reverse,
 * no sort.
 *
 * Per stratum the layout shows, in order:
 *   • The stratum kicker — small caps · numeric id (1–5) · canonical title
 *     ("In the Biennale" / "Modern Collection" / etc.)
 *   • A meta line — period · place, separated by an interpunct
 *   • Headline — one-sentence summary, rendered via MdxBody inline mode
 *     so inline italics and links pass through
 *   • Body — full paragraph(s) via MdxBody block mode
 *
 * Visual element: a vertical timeline rule on the inline-start side
 * (left in LTR, right in RTL — logical properties handle the flip
 * automatically). A circle marker on each stratum sits on the rule.
 *
 * Deferred to a later phase (per handoff §4):
 *   • Year-proportional spacing (i18n keys exist; logic punted)
 *   • Stratum-level expand/collapse
 *   • Anchored deep-links (#stratum-3)
 */
interface StratigraphyProps {
  strata: Stratum[];
  lang: Lang;
}

export default function Stratigraphy({ strata, lang }: StratigraphyProps) {
  const { t } = useTranslation();

  if (strata.length === 0) {
    // Defensive: the Zod schema enforces strata.length === 5 at validate
    // time, but a buggy authoring pipeline could in theory ship empty
    // arrays. Render nothing rather than a misleading empty timeline.
    return null;
  }

  return (
    <section className={styles.stratigraphy} aria-label={t('sections.provenance')}>
      <h2 className={styles.sectionTitle}>{t('sections.provenance')}</h2>
      <ol className={styles.list}>
        {strata.map((stratum) => {
          const title = pickLang(stratum.title, lang);
          const period = pickLang(stratum.period, lang);
          const place = pickLang(stratum.place, lang);
          const headline = pickLang(stratum.headline, lang);
          const body = pickLang(stratum.body, lang);

          return (
            <li
              key={stratum.id}
              className={styles.stratum}
              data-stratum-id={stratum.id}
            >
              <div className={styles.marker} aria-hidden="true">
                <span className={styles.markerDot}>{stratum.id}</span>
              </div>

              <div className={styles.content}>
                {title && (
                  <p className={styles.kicker}>
                    <span className={styles.kickerNum}>· {stratum.id} ·</span>
                    <span className={styles.kickerTitle}>{title}</span>
                  </p>
                )}
                {(period || place) && (
                  <p className={styles.meta}>
                    {[period, place].filter(Boolean).join(' · ')}
                  </p>
                )}
                {headline && (
                  <h3 className={styles.headline}>
                    <MdxBody body={headline} inline className={styles.headlineInner} />
                  </h3>
                )}
                {body && (
                  <div className={styles.bodyWrap}>
                    <MdxBody body={body} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
