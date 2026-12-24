import type { Metadata } from 'next';
import { openGraph } from './metadata';
import type { Filters } from './queries';

export type SearchParams = Record<string, string | string[] | undefined>;

export function readFilters(params: SearchParams, keys: (keyof Filters)[]) {
  const filters: Record<string, string> = {};
  for (const key of keys) {
    const raw = params[key];
    const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 80);
    if (value) filters[key] = value;
  }
  const page = Math.min(Math.max(parseInt(String(params.page), 10) || 1, 1), 1000);
  return { filters: filters as Omit<Filters, 'page'>, page };
}

/**
 * One indexable URL per list (and per page of it). Filter combinations stay
 * crawlable but out of the index, so they don't compete with the main page.
 */
export function listMetadata(
  path: string,
  { filters, page }: ReturnType<typeof readFilters>,
  meta: { title: string; description: string }
): Metadata {
  const url = page > 1 ? `${path}?page=${page}` : path;
  return {
    title: page > 1 ? `${meta.title}, page ${page}` : meta.title,
    description: meta.description,
    alternates: { canonical: url },
    openGraph: openGraph({ ...meta, url }),
    ...(Object.keys(filters).length > 0 && { robots: { index: false, follow: true } }),
  };
}
