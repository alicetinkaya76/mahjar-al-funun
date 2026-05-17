import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import ar from './locales/ar.json';

import type { Lang } from '@/types/entities';

export const SUPPORTED_LANGS: Lang[] = ['en', 'ar'];
export const DEFAULT_LANG: Lang = 'en';

/** UI chrome translations — *content* lives in MDX/data, not here. */
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ar: { translation: ar },
    },
    fallbackLng: DEFAULT_LANG,
    supportedLngs: SUPPORTED_LANGS,
    interpolation: {
      escapeValue: false, // React escapes already.
    },
    detection: {
      // Stored choice → browser → html tag.
      // Note: localStorage key is 'mahjar-lang' (not 'rihla-lang') so that
      // users who visit both projects don't have crossed preferences.
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'mahjar-lang',
      caches: ['localStorage'],
    },
    react: {
      useSuspense: false,
    },
  });

/** Whether a given language code is RTL. Mahjar has only AR as RTL. */
export function isRtl(lang: string): boolean {
  return lang === 'ar';
}

/** Normalise a browser-detected language to a supported Lang.
 *  Strips region (e.g. "en-GB" → "en"); falls back to DEFAULT_LANG. */
export function normalizeLang(lang: string | undefined | null): Lang {
  if (!lang) return DEFAULT_LANG;
  const base = lang.toLowerCase().split('-')[0] as Lang;
  return SUPPORTED_LANGS.includes(base) ? base : DEFAULT_LANG;
}

export default i18n;
