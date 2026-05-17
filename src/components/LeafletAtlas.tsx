import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { latLngBounds } from 'leaflet';
import { useTranslation } from 'react-i18next';

import { pickLang } from '@/utils/localized';
import 'leaflet/dist/leaflet.css';
import styles from './LeafletAtlas.module.css';

import type { Lang, Venue } from '@/types/entities';

/**
 * LeafletAtlas — interactive world map of the Mahjar atlas.
 *
 * Renders one `CircleMarker` per venue (vector, no external icon
 * assets) so the build is self-contained — no relative-image-URL
 * surprises on subdirectory deploys (e.g. /mahjar-al-funun/). Pavilion
 * venues sit in the Jeddah cluster and render as filled gold dots;
 * origin venues render as outline ink dots across the wider Islamic
 * world. Each marker has a Popup showing the localized name, the
 * venue-type label, and a short description.
 *
 * Auto-fit: a tiny inner component watches the venues prop and calls
 * `map.fitBounds()` once they're laid out. Without this the user
 * sees a default centred world view that doesn't match the data.
 *
 * Deferred (per handoff §4):
 *   • Year-axis filter on atlas (`atlas.timeline*` i18n keys exist).
 *   • Search across venues (`atlas.search*` keys exist).
 *   • Pin-to-corpus highlighting (clicking an object card highlights
 *     its origin venue, etc.).
 *
 * SSR note: This component imports Leaflet at module top, which runs
 * `delete L.Icon.Default.prototype._getIconUrl` and other browser
 * setup. Mahjar is CSR-only (vanilla Vite SPA, single index.html), so
 * this is fine; the component is route-level lazy-loaded only when the
 * user lands on HomePage. If a future phase introduces SSR, wrap the
 * import with a dynamic `await import('react-leaflet')` inside an
 * effect.
 */

interface LeafletAtlasProps {
  venues: Venue[];
  lang: Lang;
  /** Optional aria-label override; defaults to a sensible bilingual string. */
  ariaLabel?: string;
}

export default function LeafletAtlas({ venues, lang, ariaLabel }: LeafletAtlasProps) {
  const { t } = useTranslation();

  if (venues.length === 0) {
    return null;
  }

  return (
    <div
      className={styles.atlas}
      role="region"
      aria-label={ariaLabel ?? t('home.atlasTitle')}
    >
      <MapContainer
        center={[30, 40]}
        zoom={3}
        minZoom={2}
        maxZoom={7}
        scrollWheelZoom={false}
        className={styles.map}
        attributionControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <FitToVenues venues={venues} />

        {venues.map((v) => {
          const isPavilion = v.type === 'pavilion';
          const name = pickLang(v.name, lang) ?? v.slug;
          const description = pickLang(v.description, lang);
          const typeLabel = isPavilion
            ? t('atlas.venueTypePavilion')
            : t('atlas.venueTypeOrigin');

          return (
            <CircleMarker
              key={v.slug}
              center={v.coords}
              radius={isPavilion ? 8 : 5}
              pathOptions={
                isPavilion
                  ? {
                      color: '#3a2a14',
                      weight: 1.5,
                      fillColor: '#a88b3d',
                      fillOpacity: 0.9,
                    }
                  : {
                      color: '#3a2a14',
                      weight: 1.5,
                      fillColor: '#f4ebd7',
                      fillOpacity: 0.7,
                    }
              }
            >
              <Popup className={styles.popup}>
                <p className={styles.popupKicker}>{typeLabel}</p>
                <p className={styles.popupName} lang={lang}>{name}</p>
                {description && (
                  <p className={styles.popupDescription}>
                    {/* The description is full Markdown; for the popup
                        we render it as text (no MdxBody) because Leaflet
                        re-parents the popup DOM and a React tree inside
                        a Popup is fine but routing context here is for
                        venue-internal text, not links. Plain-string
                        rendering keeps popup payload small. */}
                    {plainExcerpt(description, 240)}
                  </p>
                )}
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}

/**
 * Inner child of MapContainer — calls map.fitBounds() on mount and
 * whenever the venue set changes. Returns null because Leaflet effects
 * happen via the `useMap()` handle, not via rendered DOM.
 */
function FitToVenues({ venues }: { venues: Venue[] }) {
  const map = useMap();
  useEffect(() => {
    if (venues.length === 0) return;
    const bounds = latLngBounds(venues.map((v) => v.coords));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, venues]);
  return null;
}

/**
 * Strip Markdown to a short plain excerpt for the popup. The atlas
 * descriptions carry inline *italics* and parenthetical references
 * which look odd in a popup; we strip the lightest set of marks (the
 * asterisks, underscores, and backslashes around inline emphasis) and
 * truncate to `maxChars` with a trailing ellipsis. Anything more
 * elaborate would be a small dependency for one-line popup text.
 */
function plainExcerpt(md: string, maxChars: number): string {
  const stripped = md
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length <= maxChars) return stripped;
  // Cut at the last word boundary before maxChars.
  const cut = stripped.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return cut.slice(0, lastSpace > 0 ? lastSpace : maxChars) + '…';
}
