import {
  OBJECTS_MANIFEST,
  ARTISTS_MANIFEST,
  SECTIONS_MANIFEST,
  FLOWS_MANIFEST,
} from './manifest.generated';
import type {
  ObjectEntity,
  Artist,
  Section,
  Flow,
  Corpus,
} from '@/types/entities';

/**
 * Read-only entity directories.
 *
 * The registry exposes typed lookups over the eager manifest. Body content
 * (MDX prose) is loaded lazily by individual page components — keeping the
 * initial JS payload small. This mirrors Riḥlat's separation but applied
 * to Mahjar's five entity types.
 */

export function listObjects(): readonly ObjectEntity[] {
  return OBJECTS_MANIFEST;
}

export function listArtists(): readonly Artist[] {
  return ARTISTS_MANIFEST;
}

export function listSections(): readonly Section[] {
  return SECTIONS_MANIFEST;
}

export function listFlows(): readonly Flow[] {
  return FLOWS_MANIFEST;
}

export function findObject(slug: string): ObjectEntity | undefined {
  return OBJECTS_MANIFEST.find((o) => o.slug === slug);
}

export function findArtist(slug: string): Artist | undefined {
  return ARTISTS_MANIFEST.find((a) => a.slug === slug);
}

export function findSection(slug: string): Section | undefined {
  return SECTIONS_MANIFEST.find((s) => s.slug === slug);
}

export function findFlow(slug: string): Flow | undefined {
  return FLOWS_MANIFEST.find((f) => f.slug === slug);
}

/** Return the whole corpus as a single object — used by validators. */
export function getCorpus(): Corpus {
  return {
    objects: [...OBJECTS_MANIFEST],
    artists: [...ARTISTS_MANIFEST],
    sections: [...SECTIONS_MANIFEST],
    flows: [...FLOWS_MANIFEST],
  };
}
