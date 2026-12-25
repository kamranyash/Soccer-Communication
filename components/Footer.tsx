import Link from 'next/link';
import { GUIDES } from '@/lib/guides';
import { REGIONS } from '@/lib/options';
import { INSTAGRAM_URL, SUPPORT_EMAIL } from '@/lib/site';
import Logo from './Logo';

const linkClass = 'inline-block py-1 text-white/85 hover:text-white hover:underline underline-offset-4';
const headClass = 'font-sans text-base font-semibold';

export default function Footer() {
  return (
    <footer className="on-dark relative text-white">
      <div className="bg-socal-night">
        <div className="page grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:py-12 lg:grid-cols-[1.7fr_1fr_1.1fr_1.1fr_1.1fr]">
          <div className="col-span-2 max-w-xs lg:col-span-1">
            <Logo />
            <p className="mt-3 text-white/85">
              Tryouts, guest spots, players and coaches in Southern California club soccer.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener"
              aria-label="@socal_or on Instagram"
              className="mt-3 inline-flex items-center gap-2.5 py-1 font-semibold underline-offset-4 hover:underline"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4.1" />
                <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
              </svg>
              @socal_or
            </a>
          </div>
          <nav aria-label="Site">
            <h2 className={headClass}>Browse</h2>
            <ul className="mt-2">
              <li><Link className={linkClass} href="/posts">Tryouts and guest spots</Link></li>
              <li><Link className={linkClass} href="/pickup">Pickup games</Link></li>
              <li><Link className={linkClass} href="/scrimmages">Scrimmages</Link></li>
              <li><Link className={linkClass} href="/players">Players</Link></li>
              <li><Link className={linkClass} href="/coaches">Coaches</Link></li>
            </ul>
          </nav>
          <nav aria-label="Regions">
            <h2 className={headClass}>Tryouts by region</h2>
            <ul className="mt-2">
              {REGIONS.map((region) => (
                <li key={region.slug}>
                  <Link className={linkClass} href={`/tryouts/${region.slug}`}>
                    {region.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Guides">
            <h2 className={headClass}>Guides</h2>
            <ul className="mt-2">
              {GUIDES.map((guide) => (
                <li key={guide.slug}>
                  <Link className={linkClass} href={`/guides/${guide.slug}`}>
                    {guide.short}
                  </Link>
                </li>
              ))}
              <li><Link className={linkClass} href="/guides">All guides</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className={headClass}>Contact</h2>
            <ul className="mt-2">
              <li><Link className={linkClass} href="/contact">Send a message</Link></li>
              <li><a className={linkClass} href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></li>
              <li><Link className={linkClass} href="/privacy">Privacy policy</Link></li>
              <li><Link className={linkClass} href="/terms">Terms and conditions</Link></li>
              <li><Link className={linkClass} href="/photo-credits">Photo credits</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
