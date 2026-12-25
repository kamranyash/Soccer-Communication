/** Where game footage can come from. Players are mostly minors, so their links only go to sites people know. */
const VIDEO_SITES = [
  { name: 'YouTube', hosts: ['youtube.com', 'youtu.be'] },
  { name: 'Hudl', hosts: ['hudl.com'] },
  { name: 'Veo', hosts: ['veo.co'] },
  { name: 'Trace', hosts: ['traceup.com'] },
  { name: 'Vimeo', hosts: ['vimeo.com'] },
  { name: 'Google Drive', hosts: ['drive.google.com'] },
  { name: 'Google Photos', hosts: ['photos.google.com', 'photos.app.goo.gl'] },
  { name: 'Instagram', hosts: ['instagram.com'] },
  { name: 'TikTok', hosts: ['tiktok.com'] },
  { name: 'Dropbox', hosts: ['dropbox.com'] },
  { name: 'iCloud', hosts: ['icloud.com'] },
  { name: 'NFHS Network', hosts: ['nfhsnetwork.com'] },
];

export const VIDEO_SITE_NAMES = VIDEO_SITES.map((site) => site.name);
export const MAX_LINKS = 12;

const videoSite = (host: string) =>
  VIDEO_SITES.find((site) => site.hosts.some((h) => host === h || host.endsWith(`.${h}`)));

/** What to call the site a link goes to. */
export function siteName(url: string) {
  const host = new URL(url).hostname;
  return videoSite(host)?.name ?? host.replace(/^www\./, '');
}

/** Cleans up a pasted link, or says what is wrong with it. */
export function readLink(pasted: string, { videoOnly }: { videoOnly: boolean }): { url: string } | { error: string } {
  const text = pasted.trim();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    return { error: 'That isn’t a link. Copy it from the address bar or the Share button.' };
  }
  const named = /^([a-z\d-]+\.)+[a-z]{2,}$/i.test(url.hostname);
  if (!/^https?:$/.test(url.protocol) || !named || url.username || url.password || url.port || url.href.length > 600) {
    return { error: 'That isn’t a link. Copy it from the address bar or the Share button.' };
  }
  if (videoOnly && !videoSite(url.hostname)) {
    return { error: `We don’t link to ${url.hostname.replace(/^www\./, '')}. Use ${VIDEO_SITE_NAMES.slice(0, 5).join(', ')} or another video site from the list.` };
  }
  url.protocol = 'https:';
  return { url: url.href };
}

/** The address of a player that can sit in our page, for the sites that offer one. */
export function embedUrl(link: string): string | null {
  const url = new URL(link);
  const site = videoSite(url.hostname)?.name;
  const path = url.pathname.split('/').filter(Boolean);
  if (site === 'YouTube') {
    const id = url.hostname.endsWith('youtu.be')
      ? path[0]
      : ['shorts', 'live', 'embed'].includes(path[0])
        ? path[1]
        : url.searchParams.get('v');
    const start = parseInt(url.searchParams.get('t') ?? url.searchParams.get('start') ?? '', 10);
    return id && /^[\w-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start > 0 ? `&start=${start}` : ''}`
      : null;
  }
  if (site === 'Vimeo') {
    const at = path.findIndex((part) => /^\d{6,}$/.test(part));
    if (at < 0) return null;
    // Unlisted videos carry a second code.
    const code = url.searchParams.get('h') ?? path[at + 1];
    return `https://player.vimeo.com/video/${path[at]}?autoplay=1&dnt=1${code && /^[\da-f]+$/i.test(code) ? `&h=${code}` : ''}`;
  }
  return null;
}

/** The address of a clip uploaded to our own Cloudinary account, tidied up. Null for anything else. */
export function ourClip(value: unknown, cloudName: string | undefined): string | null {
  if (typeof value !== 'string' || value.length > 600 || !cloudName || !URL.canParse(value)) return null;
  const url = new URL(value);
  const [, account, kind, how] = url.pathname.split('/');
  // Cloudinary can also pass on videos from other sites, under /fetch/ instead of /upload/.
  const ours = url.origin === 'https://res.cloudinary.com' && !url.username && !url.password && account === cloudName && kind === 'video' && how === 'upload';
  return ours ? url.href : null;
}
