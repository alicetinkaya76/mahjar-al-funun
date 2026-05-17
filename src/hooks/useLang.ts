import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  isRtl,
  normalizeLang,
  SUPPORTED_LANGS,
} from '@/i18n/config';
import { swapLangInPath } from '@/router/paths';
import type { Lang } from '@/types/entities';

/**
 * Reads the active language and returns a setter.
 *
 * Important: URL = source of truth. setLang(next) changes the :lang
 * segment of the current URL and navigates there. When the URL changes,
 * the LangScope wrapper automatically syncs i18n (one direction: URL → i18n).
 *
 * This hook MUST live inside a <Router> subtree — useLocation and
 * useNavigate require it. main.tsx mounts BrowserRouter at the root.
 */
export function useLang(): {
  lang: Lang;
  isRtl: boolean;
  setLang: (next: Lang) => void;
  supportedLangs: readonly Lang[];
} {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const lang: Lang = normalizeLang(i18n.resolvedLanguage ?? i18n.language);

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      const targetPath = swapLangInPath(location.pathname, next);
      navigate(targetPath + location.search + location.hash);
    },
    [lang, location, navigate]
  );

  return {
    lang,
    isRtl: isRtl(lang),
    setLang,
    supportedLangs: SUPPORTED_LANGS,
  };
}
