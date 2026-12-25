export const SITE_URL = 'https://socal-or.org';
export const SITE_NAME = 'SoCal Open Roster';
export const SUPPORT_EMAIL = 'support@socal-or.org';
export const INSTAGRAM_URL = 'https://www.instagram.com/socal_or/';
export const SITE_DESCRIPTION =
  'Find club soccer tryouts, guest player spots, players and coaches across Southern California. Free profiles, game footage and direct messages.';

/** Origin for links in emails: the deployment's own URL, or the live site. */
export function appUrl() {
  return (process.env.NEXTAUTH_URL || SITE_URL).replace(/\/$/, '');
}
