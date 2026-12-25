export const SITE_URL = 'https://socal-or.org';
export const SITE_NAME = 'SoCal Open Roster';
export const SUPPORT_EMAIL = 'support@socal-or.org';
export const INSTAGRAM_URL = 'https://www.instagram.com/socal_or/';
export const SITE_DESCRIPTION =
  'Find soccer tryouts, pickup games, tournaments and guest player spots across Southern California. Free for players, parents and coaches.';

/** Origin for links in emails: the deployment's own URL, or the live site. */
export function appUrl() {
  return (process.env.NEXTAUTH_URL || SITE_URL).replace(/\/$/, '');
}
