import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Private pages carry a noindex tag or a sign-in redirect. They aren't blocked
// here, because a crawler has to be able to open a page to see that tag.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
