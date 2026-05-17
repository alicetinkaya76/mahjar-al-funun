import { useEffect, useState } from 'react';

/**
 * Lazy entity hydration hook.
 *
 * Pulls an entity body whose slug is in the manifest but whose body has
 * not yet been downloaded, via dynamic import. Three states:
 *   • 'loading'    — network pending
 *   • 'loaded'     — entity ready
 *   • 'not-found'  — slug undefined or fetcher resolved to undefined
 *
 * Race-safe: when slug changes while a previous Promise is in flight
 * (e.g. user navigates `/en/objects/iznik-dish-2025-X` → `/en/objects/
 * isfahan-carpet-Y` and the component re-uses instead of unmounting), the
 * earlier resolution is dropped via the `alive` flag pattern.
 *
 * Usage:
 *   const { entity: object, status } = useEntity(slug, loadObjectBody);
 *   if (status === 'loading')   return <RouteFallback />;
 *   if (status === 'not-found') return <ComingSoon slug={slug} />;
 *   // status === 'loaded' → object is guaranteed defined
 *
 * Cache: registry caches at module scope (slug → manifest entry); the
 * fetcher's own implementation may add a Promise cache. This hook does
 * not add another layer.
 */
export type EntityStatus = 'loading' | 'loaded' | 'not-found';

export interface EntityState<T> {
  entity: T | undefined;
  status: EntityStatus;
}

export function useEntity<T>(
  slug: string | undefined,
  fetcher: (slug: string) => Promise<T | undefined>
): EntityState<T> {
  const [state, setState] = useState<EntityState<T>>(() =>
    slug
      ? { entity: undefined, status: 'loading' }
      : { entity: undefined, status: 'not-found' }
  );

  useEffect(() => {
    if (!slug) {
      setState({ entity: undefined, status: 'not-found' });
      return;
    }
    let alive = true;
    setState({ entity: undefined, status: 'loading' });
    fetcher(slug).then((e) => {
      if (!alive) return;
      setState(
        e !== undefined
          ? { entity: e, status: 'loaded' }
          : { entity: undefined, status: 'not-found' }
      );
    });
    return () => {
      alive = false;
    };
    // fetcher referansının kararlı olduğunu varsayıyoruz (registry export'u
    // module scope'ta sabit); dep listesine ekleyince edge case'lerde
    // gereksiz re-fire olur. Cağıranların inline lambda passing'inden
    // kaçınması beklenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return state;
}
