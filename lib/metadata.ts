import type { Metadata } from 'next';
import { SITE_NAME } from './site';
import { excerpt } from './format';

/** Google cuts titles off around here. */
const TITLE_MAX = 60;

/** The most detailed of these that fits in a search result. List them longest first. */
export const fitTitle = (...options: string[]) =>
  options.find((title) => title.length <= TITLE_MAX) ?? excerpt(options[options.length - 1], TITLE_MAX);

/** Adds the site's name after a title when there's room for both. */
export const pageTitle = (title: string): Metadata['title'] =>
  `${title} | ${SITE_NAME}`.length <= TITLE_MAX ? title : { absolute: title };

/**
 * A page's openGraph replaces the layout's instead of merging with it, so
 * every page needs the full set.
 */
export const openGraph = (page: { title: string; description: string; url: string }) =>
  ({
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${SITE_NAME} over a photo of a team training at night` }],
    ...page,
  }) satisfies Metadata['openGraph'];
