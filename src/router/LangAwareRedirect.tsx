import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { DEFAULT_LANG, normalizeLang } from '@/i18n/config';

/**
 * Root-path redirect. `/` → `/:lang` where :lang is i18next's resolved
 * language (browser preference + localStorage + fallback).
 *
 * Without this, hitting `/` directly leaves no language context for
 * downstream pages; LangScope upstream demands `:lang`.
 */
export default function LangAwareRedirect() {
  const { i18n } = useTranslation();
  const lang = normalizeLang(i18n.resolvedLanguage ?? i18n.language ?? DEFAULT_LANG);
  return <Navigate to={`/${lang}`} replace />;
}
