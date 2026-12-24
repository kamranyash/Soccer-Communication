import type { Metadata } from 'next';
import { SITE_NAME } from './site';

/**
 * A page's openGraph replaces the layout's instead of merging with it, so
 * every page needs the full set.
 */
export const openGraph = (page: { title: string; description: string; url: string }) =>
  ({
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${SITE_NAME}: a team sheet with one spot open` }],
    ...page,
  }) satisfies Metadata['openGraph'];
