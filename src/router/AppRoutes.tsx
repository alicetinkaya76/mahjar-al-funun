import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';

import LangAwareRedirect from './LangAwareRedirect';
import LangScope from './LangScope';
import { ENTITY_PATH_SEGMENT } from './paths';
import type { EntityType, Lang } from '@/types/entities';

/**
 * Route table for Mahjar al-Funūn.
 *
 *   /                                  → redirect to user's language
 *   /:lang                             → HomePage
 *   /:lang/objects        | /ar/athar  → ObjectsListPage
 *   /:lang/objects/:slug  | /ar/athar/:slug  → ObjectPage
 *   /:lang/artists        | /ar/fannan → ArtistsListPage
 *   /:lang/artists/:slug  | /ar/fannan/:slug → ArtistPage
 *   /:lang/sections       | /ar/qism   → SectionsListPage
 *   /:lang/sections/:slug | /ar/qism/:slug   → SectionPage
 *   /:lang/venues         | /ar/makan  → VenuesListPage
 *   /:lang/venues/:slug   | /ar/makan/:slug  → VenuePage
 *   /:lang/flows          | /ar/wasit  → FlowsIndexPage
 *   /:lang/flows/:slug    | /ar/wasit/:slug  → FlowPage
 *   *                                  → 404
 *
 * Because Mahjar uses LANGUAGE-SPECIFIC segments, each entity type
 * contributes 2 segments (EN + AR) → 5 × 2 = 10 list-routes and the
 * same 10 detail-routes. We declare them programmatically below.
 *
 * Phase 1 reality: only HomePage and NotFound are actually written;
 * detail and list components are minimal stubs that render a small
 * "Coming soon — corpus not yet populated" placeholder. Real pages
 * land in Phase 4 alongside the pilot content.
 */

const HomePage = lazy(() => import('@/pages/HomePage'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const StubPage = lazy(() => import('@/pages/StubPage'));
// Phase 7.4 · ArtistPage and SectionPage join ObjectPage as real entity
// detail components. Only `venue` and `flow` still resolve to StubPage —
// venue has no MDX corpus (atlas-only) and flow corpus is intentionally
// empty in Phase 7 scope.
const ObjectPage = lazy(() => import('@/pages/ObjectPage'));
const ArtistPage = lazy(() => import('@/pages/ArtistPage'));
const SectionPage = lazy(() => import('@/pages/SectionPage'));
// Phase 7.5 · Real listing pages replace StubPage(list-mode) for the
// three MDX-backed entity types. Venue and flow listings still resolve
// to StubPage — atlas-only and empty-corpus respectively.
const ObjectsListPage = lazy(() => import('@/pages/ObjectsListPage'));
const ArtistsListPage = lazy(() => import('@/pages/ArtistsListPage'));
const SectionsListPage = lazy(() => import('@/pages/SectionsListPage'));

/** All (segment, EntityType) pairs across both languages. */
const SEGMENT_ROUTES: Array<{ segment: string; type: EntityType }> = (
  Object.entries(ENTITY_PATH_SEGMENT) as [EntityType, Record<Lang, string>][]
).flatMap(([type, langMap]) =>
  Object.values(langMap).map((segment) => ({ segment, type }))
);

/** Detail-route element picker — keeps the route-table JSX below readable.
 *  Object, Artist, and Section have dedicated pages; venue and flow still
 *  fall through to StubPage (no MDX corpus for them yet). */
function detailElement(type: EntityType) {
  switch (type) {
    case 'object': return <ObjectPage />;
    case 'artist': return <ArtistPage />;
    case 'section': return <SectionPage />;
    default: return <StubPage entityType={type} mode="item" />;
  }
}

/** List-route element picker — same shape as detailElement. */
function listElement(type: EntityType) {
  switch (type) {
    case 'object': return <ObjectsListPage />;
    case 'artist': return <ArtistsListPage />;
    case 'section': return <SectionsListPage />;
    default: return <StubPage entityType={type} mode="list" />;
  }
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<div aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<LangAwareRedirect />} />

        <Route path="/:lang" element={<LangScope />}>
          <Route index element={<HomePage />} />

          {SEGMENT_ROUTES.map(({ segment, type }) => (
            <Route key={`list-${segment}`} path={segment} element={listElement(type)} />
          ))}
          {SEGMENT_ROUTES.map(({ segment, type }) => (
            <Route
              key={`item-${segment}`}
              path={`${segment}/:slug`}
              element={detailElement(type)}
            />
          ))}

          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
