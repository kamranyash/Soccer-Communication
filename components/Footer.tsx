import Link from 'next/link';
import { REGIONS } from '@/lib/options';
import { SUPPORT_EMAIL } from '@/lib/site';
import Logo from './Logo';

const linkClass = 'inline-block py-1 text-white/75 hover:text-white hover:underline underline-offset-4';
const headClass = 'font-sans text-base font-semibold';

export default function Footer() {
  return (
    <footer className="on-dark pt-14 text-white">
      <img src="/scenes/treeline.svg" alt="" loading="lazy" className="-mb-px block h-20 w-full object-cover object-bottom sm:h-28" />
      <div className="bg-socal-night">
        <div className="page grid gap-10 pb-14 pt-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.3fr_1.3fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-white/75">
              Tryouts, guest spots, players and coaches in Southern California club soccer.
            </p>
          </div>
          <nav aria-label="Site">
            <h2 className={headClass}>Browse</h2>
            <ul className="mt-2">
              <li><Link className={linkClass} href="/posts">Tryouts and guest spots</Link></li>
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
          <div>
            <h2 className={headClass}>Contact</h2>
            <ul className="mt-2">
              <li><Link className={linkClass} href="/contact">Send a message</Link></li>
              <li><a className={linkClass} href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
