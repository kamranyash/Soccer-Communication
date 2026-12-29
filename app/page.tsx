import type { Metadata } from 'next';
import Link from 'next/link';
import BallField from '@/components/BallField';
import JsonLd from '@/components/JsonLd';
import KeepFresh from '@/components/KeepFresh';
import Lineup from '@/components/Lineup';
import Shootout from '@/components/Shootout';
import FamilyCard from '@/components/front/FamilyCard';
import PickupField from '@/components/front/PickupField';
import RegionStrips from '@/components/front/RegionStrips';
import WhatsOn from '@/components/front/WhatsOn';
import { founderRef } from '@/lib/founder';
import { openGraph } from '@/lib/metadata';
import { PHOTOS, photoSrc } from '@/lib/photos';
import { INSTAGRAM_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/site';
import { whatsOn } from '@/lib/whats-on';

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: `SoCal Soccer Tryouts and Pickup Games | ${SITE_NAME}` },
  alternates: { canonical: '/' },
  openGraph: openGraph({ title: 'Find your next game in SoCal', description: SITE_DESCRIPTION, url: '/' }),
};

const ANSWERS: { q: string; short: string; a: string; more: { href: string; label: string } }[] = [
  {
    q: 'Do I have to play club?',
    short: 'No.',
    a: 'Pickup is for any age and level, adults too. The host says who a game is for.',
    more: { href: '/pickup', label: 'See pickup games' },
  },
  {
    q: 'Can I sign up my kids?',
    short: 'Yes, all of them.',
    a: 'Choose “Parent” and add each child. If a player is under 13, a parent has to be the one who signs up.',
    more: { href: '/auth/signup?role=parent', label: 'Sign up as a parent' },
  },
  {
    q: 'Who sees my full name?',
    short: 'Members only.',
    a: 'Everyone else sees a first name, last initial, position, age group, level and region. You can hide your profile whenever you want.',
    more: { href: '/privacy', label: 'What we keep private' },
  },
  {
    q: 'When are club tryouts?',
    short: 'From December.',
    a: 'For 2027/28, SOCAL Soccer League clubs can start U6 to U9 on December 7, U10 to U15 on March 1 and U16 to U19 on April 26.',
    more: { href: '/guides/club-soccer-tryout-dates', label: 'Dates for every age group' },
  },
];

async function load() {
  try {
    return await whatsOn();
  } catch (error) {
    // The rest of the homepage doesn't need the database.
    console.error('Homepage could not load what’s on:', error);
    return null;
  }
}

export default async function Home() {
  const on = await load();

  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${SITE_URL}/#organization`,
              name: SITE_NAME,
              alternateName: 'SoCal OpenRoster',
              url: SITE_URL,
              logo: `${SITE_URL}/icon-512.png`,
              description: SITE_DESCRIPTION,
              email: SUPPORT_EMAIL,
              sameAs: [INSTAGRAM_URL],
              founder: founderRef,
              areaServed: { '@type': 'Place', name: 'Southern California' },
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              name: SITE_NAME,
              url: SITE_URL,
              inLanguage: 'en-US',
              publisher: { '@id': `${SITE_URL}/#organization` },
            },
          ],
        }}
      />

      <BallField>
        <section className="on-dark relative flex min-h-[31rem] items-start pb-40 overflow-hidden bg-[#04141c] text-white sm:min-h-[min(46rem,calc(100svh-var(--header)))]">
          <picture className="absolute inset-0">
            <source media="(max-width: 639px)" srcSet="/photos/hero-phone-720.webp 720w, /photos/hero-phone-800.webp 800w, /photos/hero-phone-1080.webp 1080w" sizes="100vw" />
            <img
              src={photoSrc('hero', 1400)}
              srcSet={PHOTOS.hero.widths.map((w) => `${photoSrc('hero', w)} ${w}w`).join(', ')}
              sizes="100vw"
              alt={PHOTOS.hero.alt}
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_82%]"
            />
          </picture>
          {/* Keeps the words readable where the floodlight haze is brightest. */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#04141c]/70 from-40% to-transparent to-75% lg:bg-gradient-to-r lg:from-[#04141c]/65 lg:from-20% lg:to-transparent lg:to-65%" />
          <div className="page relative z-20 pt-16 sm:pt-20">
            <h1 className="max-w-[9ch] text-[clamp(3.25rem,8.4vw,7.5rem)] leading-[0.93] tracking-[-0.05em]">Find your next game</h1>
            <p className="mt-5 max-w-[31rem] text-lg leading-snug sm:mt-6 sm:text-[1.375rem]">
              Pickup games, tryouts, tournaments, players and coaches, all over Southern California. All free.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
              <Link href={on ? '#on' : '/posts'} className="btn-bib sm:px-7 sm:text-lg">
                See what’s on
              </Link>
              <Link href="/auth/signup" className="btn-ghost sm:px-7 sm:text-lg">
                Sign up free
              </Link>
            </div>
          </div>
          {/* Where the ball waits. */}
          <span
            data-roll="start"
            className="absolute bottom-[7%] left-[64%] aspect-square w-[clamp(2.5rem,4.2vw,3.75rem)] sm:left-[46%]"
            aria-hidden="true"
          />
        </section>

        {on && (
          <section id="on" data-roll="section" className="page relative z-20 scroll-mt-8 pt-10 sm:pt-20">
            <WhatsOn items={on.items} totals={on.totals} />
          </section>
        )}

        <section data-roll="section" className="relative pt-10 sm:pt-28">
          <div className="on-dark overflow-hidden bg-socal-night text-white lg:grid lg:grid-cols-[1.45fr_1fr]">
            <PickupField />
            <div className="relative z-20 flex flex-col justify-center px-5 py-9 sm:px-8 sm:py-16 lg:min-h-[38rem] lg:max-w-[33rem] lg:pl-14">
              <h2 className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[0.98] tracking-[-0.045em]">Need a game tonight?</h2>
              <p className="mt-4 text-lg leading-snug text-white/85 sm:text-xl sm:leading-snug">
                Post a pickup game: where, when, and how many you still need. People nearby press “I’m in”. Any age, any level, no club
                needed.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/pickup/create" prefetch={false} className="btn-bib">
                  Post a pickup game
                </Link>
                <Link href="/pickup" className="btn-ghost">
                  Find one
                </Link>
              </div>
            </div>
          </div>
        </section>

        <Lineup />

        <section data-roll="section" className="page relative z-20 grid items-center gap-x-14 gap-y-6 pt-12 sm:pt-32 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-title">One sign-in, all your kids</h2>
            <p className="mt-4 text-lg leading-snug">
              Parents, this one’s for you. Each child gets their own profile, games and messages, and you run them all. Coaches write to
              you, not to your child.
            </p>
            <Link href="/auth/signup?role=parent" className="btn-primary mt-6">
              Sign up your child
            </Link>
          </div>
          <FamilyCard />
        </section>

        <section data-roll="section" className="page relative z-20 pt-12 sm:pt-32">
          <h2 className="text-title">Tryouts from Santa Barbara to San Diego</h2>
          <RegionStrips tryoutsIn={on?.tryoutsIn ?? {}} />
        </section>

        <section data-roll="section" className="relative pt-10 sm:pt-28">
          <div className="bg-socal-bib">
            <div className="page relative z-20 grid gap-x-16 gap-y-8 py-10 sm:py-20 lg:grid-cols-[1.02fr_1fr]">
              <div>
                <h2 className="text-heading font-bold sm:text-[1.75rem]">What does it cost?</h2>
                <p className="-ml-[0.04em] mt-1 font-display text-[clamp(5.25rem,10.4vw,9.25rem)] font-extrabold leading-[0.9] tracking-[-0.06em]">Nothing.</p>
                <p className="mt-4 max-w-[26rem] text-lg font-medium leading-snug sm:mt-6 sm:text-xl sm:leading-snug">
                  Profiles, posts, games and messages are free for players, parents and coaches.
                </p>
                <Link href="/auth/signup" className="btn mt-7 hidden bg-socal-night px-7 text-lg text-white hover:bg-socal-blue sm:inline-flex">
                  Sign up free
                </Link>
              </div>
              <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-7 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-11 sm:overflow-visible sm:px-0">
                {ANSWERS.map(({ q, short, a, more }) => (
                  <li key={q} className="w-[76%] shrink-0 snap-start sm:w-auto">
                    <h3 className="text-[1.0625rem] font-semibold leading-snug tracking-tight">{q}</h3>
                    <p className="mt-1 font-display text-[1.875rem] font-extrabold leading-none tracking-[-0.04em] sm:text-[1.9375rem]">{short}</p>
                    <p className="mt-3 leading-snug">{a}</p>
                    <Link href={more.href} className="mt-2 inline-block font-semibold underline decoration-2 underline-offset-4 hover:decoration-[3px]">
                      {more.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Shootout />
      </BallField>
    </>
  );
}
