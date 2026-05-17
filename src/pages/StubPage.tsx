import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { useLang } from '@/hooks/useLang';
import type { EntityType } from '@/types/entities';

interface StubPageProps {
  entityType: EntityType;
  /** 'list' = /:lang/objects · 'item' = /:lang/objects/:slug */
  mode: 'list' | 'item';
}

/**
 * Generic Phase-1 stub for every entity route until Phase 4 (pilot
 * content) lands. Renders the entity-type label in the active language
 * plus a polite "coming soon" note. The slug (when present) is shown
 * verbatim so authors can confirm routing works end-to-end.
 */
export default function StubPage({ entityType, mode }: StubPageProps) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { slug } = useParams<{ slug?: string }>();
  const isAr = lang === 'ar';

  const typeLabel = t(`entities.${entityType}`);
  const typeLabelPlural = t(`entities.${entityType}Plural`);

  return (
    <main style={{ padding: '2.5rem 2rem', maxWidth: '40rem', margin: '0 auto' }}>
      <p style={{ color: 'var(--fg-faint, #888)', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
        {mode === 'list' ? typeLabelPlural : typeLabel}
      </p>
      <h1 style={{ fontFamily: 'EB Garamond, serif', fontSize: '2rem', margin: 0 }}>
        {mode === 'list'
          ? isAr
            ? `جميعُ ${typeLabelPlural}`
            : `All ${typeLabelPlural}`
          : slug
            ? slug
            : isAr
              ? 'بدونِ مَدخَل'
              : 'No slug'}
      </h1>
      <p style={{ marginTop: '2rem', lineHeight: 1.6, color: 'var(--fg-faint, #888)' }}>
        {isAr ? (
          <>
            هذِهِ الصَّفحةُ نائِبٌ مُؤَقَّتٌ — سَتَظهَرُ المُحتَوياتُ
            الكامِلةُ في المَرحَلةِ الرَّابعةِ مع إضافةِ الآثارِ
            النَّموذَجيّةِ الخَمسة.
          </>
        ) : (
          <>
            This page is a Phase-1 placeholder. Full content will arrive
            in Phase 4, alongside the five pilot objects and their
            cross-linked artists and sections.
          </>
        )}
      </p>
    </main>
  );
}
