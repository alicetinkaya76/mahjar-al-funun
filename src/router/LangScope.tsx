import { useEffect } from 'react';
import { Outlet, useParams, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { DEFAULT_LANG, isRtl } from '@/i18n/config';
import { isLang } from './paths';

/**
 * /:lang scope wrapper.
 *
 * Responsibilities:
 *   1. Validate the `:lang` URL param. Unknown lang → redirect to DEFAULT_LANG.
 *   2. Sync i18next to the URL lang (URL is the source of truth).
 *   3. Set <html lang> and <html dir> for global LTR/RTL.
 *
 * Wrapped around all language-prefixed routes in AppRoutes.
 */
export default function LangScope() {
  const { lang } = useParams<{ lang: string }>();
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!isLang(lang)) return;
    if (i18n.resolvedLanguage !== lang) {
      i18n.changeLanguage(lang);
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr';
  }, [lang, i18n]);

  if (!isLang(lang)) {
    return <Navigate to={`/${DEFAULT_LANG}`} replace />;
  }

  return <Outlet />;
}
