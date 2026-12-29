import Link from 'next/link';
import { ARTICLES, articlePath } from '@/lib/articles';
import { BEAR_INK, BEAR_YELLOW } from '@/lib/bear';
import { FOUNDER } from '@/lib/founder';
import { GUIDES } from '@/lib/guides';
import { REGIONS } from '@/lib/options';
import { INSTAGRAM_URL, SITE_NAME, SUPPORT_EMAIL } from '@/lib/site';
import FrontPageLink from './FrontPageLink';
import Logo, { LogoMark } from './Logo';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { href: '/posts', label: 'Tryouts' },
      { href: '/pickup', label: 'Pickup games' },
      { href: '/tournaments', label: 'Tournaments' },
      { href: '/players', label: 'Players' },
      { href: '/coaches', label: 'Coaches' },
      { href: '/clubs', label: 'Clubs' },
    ],
  },
  {
    title: 'Tryouts near you',
    links: REGIONS.map(({ slug, name }) => ({ href: `/tryouts/${slug}`, label: name })),
  },
  {
    title: 'Guides',
    links: [
      ...GUIDES.map(({ slug, short }) => ({ href: `/guides/${slug}`, label: short })),
      { href: '/guides', label: 'All guides' },
    ],
  },
  {
    title: 'New articles',
    links: [
      ...ARTICLES.slice(0, 3).map((a) => ({ href: articlePath(a), label: a.title })),
      { href: '/articles', label: 'All articles' },
    ],
  },
];

const SMALL_PRINT = [
  { href: FOUNDER.path, label: 'Founder' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/photo-credits', label: 'Photo credits' },
];

const boxClass =
  'inline-flex h-11 items-center gap-2.5 rounded-xl border border-white/20 bg-white/[0.06] px-3.5 font-semibold transition-colors hover:border-socal-bib hover:text-socal-bib';

const linkClass = 'inline-block py-[0.3125rem] leading-snug text-white/75 transition-colors hover:text-socal-bib';

export default function Footer() {
  return (
    <footer className="on-dark relative overflow-hidden bg-socal-night text-white">
      <div className="page pt-12 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.7fr_0.8fr_1.15fr_1.1fr_1.6fr] lg:gap-x-10">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block">
              <Logo />
            </Link>
            <p className="mt-5 max-w-[21rem] text-white/75">
              Tryouts, tournaments, pickup games, players and coaches across Southern California. Free for everyone.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener" aria-label="@socal_or on Instagram" className={boxClass}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4.1" />
                  <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
                </svg>
                @socal_or
              </a>
              <a href={`mailto:${SUPPORT_EMAIL}`} className={boxClass}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2.5" y="5" width="19" height="14.5" rx="2.5" />
                  <path d="m3.5 7 8.5 6.5L20.5 7" />
                </svg>
                Email us
              </a>
            </div>
          </div>
          {COLUMNS.map(({ title, links }) => (
            <nav key={title} aria-label={title} className={title === 'Guides' || title === 'New articles' ? 'col-span-2 lg:col-span-1' : ''}>
              <h2 className="font-sans text-base font-bold">{title}</h2>
              <ul className={`mt-3 ${title === 'Guides' ? 'grid grid-cols-2 gap-x-6 lg:block' : ''}`}>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
                {title === 'Explore' && <FrontPageLink className={linkClass} />}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-1 pr-28 text-[0.9375rem] text-white/75 sm:pr-40 lg:mt-10">
          <p className="w-full py-1 sm:w-auto">
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
          {SMALL_PRINT.map(({ href, label }) => (
            <Link key={href} href={href} className="py-1 transition-colors hover:text-socal-bib">
              {label}
            </Link>
          ))}
        </div>

        <div className="relative mt-2.5 sm:mt-3">
          {/* Sits beside the line above, so it takes no room. Each paw lands on a letter: A and L on a phone, T and R on anything wider. */}
          <a
            href="#"
            aria-label="Back to top"
            className="absolute bottom-full left-[68%] z-10 block w-[23%] sm:left-[84.1%] sm:w-[12.5%]"
          >
            <span className="block aspect-[90/58] overflow-hidden">
              <LogoMark className="peek block w-full" />
            </span>
            <svg viewBox="5 0 90 14" className="absolute inset-x-0 bottom-0 w-full translate-y-1/2 overflow-visible" fill={BEAR_YELLOW} stroke={BEAR_INK} strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              {[16, 84].map((x) => (
                <g key={x}>
                  <rect x={x - 9.5} y="0" width="19" height="14" rx="7" />
                  <path d={`M${x - 3} 9.5v3M${x + 3} 9.5v3`} strokeWidth="1.8" />
                </g>
              ))}
            </svg>
          </a>
          <picture>
            <source media="(min-width: 640px)" srcSet="/name-long.svg" width={1960} height={188} />
            <img src="/name-short.svg" alt="" width={1964} height={628} loading="lazy" className="mb-6 block h-auto w-full sm:mb-9" />
          </picture>
        </div>
      </div>
    </footer>
  );
}
