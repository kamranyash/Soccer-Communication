import type { Metadata } from 'next';
import Link from 'next/link';
import BallField from '@/components/BallField';
import JsonLd from '@/components/JsonLd';
import KeepFresh from '@/components/KeepFresh';
import Lineup from '@/components/Lineup';
import Photo from '@/components/Photo';
import Shootout from '@/components/Shootout';
import { POST_LIST, SpotCard } from '@/components/cards';
import { REGIONS } from '@/lib/options';
import { openGraph } from '@/lib/metadata';
import { PHOTOS, photoSrc, type PhotoId } from '@/lib/photos';
import { listSpots } from '@/lib/queries';
import { INSTAGRAM_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/site';

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: `SoCal Club Soccer Tryouts and Players | ${SITE_NAME}` },
  alternates: { canonical: '/' },
  openGraph: openGraph({ title: 'Find your spot in SoCal club soccer', description: SITE_DESCRIPTION, url: '/' }),
};

const FAQ: { q: string; a: string; more?: { href: string; label: string } }[] = [
  {
    q: 'What is a guest player?',
    a: 'A player who joins another team for one tournament or a few games, usually because that team is short. The league or tournament decides how many guests a team can carry and what player card or paperwork they need, so ask the coach before you commit.',
    more: { href: '/guides/guest-player', label: 'How guest playing works' },
  },
  {
    q: 'When are club soccer tryouts in Southern California?',
    a: 'For the 2027/28 season, clubs in the SOCAL Soccer League can start U6 to U9 tryouts on December 7, 2026, U10 to U15 on March 1, 2027 and U16 to U19 on April 26, 2027. Each club then picks its own days. Many also look at players all year when a team has room.',
    more: { href: '/guides/club-soccer-tryout-dates', label: 'Dates for every age group' },
  },
  {
    q: 'Where do the tryouts come from?',
    a: 'Some are posted here by the coach, and you can message them. Others we find on clubs’ own websites. Those say which site they came from and link to it, so check the club’s page before you go.',
  },
  {
    q: 'Which levels are listed?',
    a: 'MLS NEXT, ECNL, ECNL Regional League, Girls Academy, Elite Academy, National 1 League, SOCAL, Coast Soccer League and more. You can filter players, coaches and tryouts by any of them.',
    more: { href: '/guides/southern-california-soccer-leagues', label: 'What each league is' },
  },
  {
    q: 'Who can see a player’s profile?',
    a: 'Without signing in, people see a first name, last initial, position, age group, level and region. Full name, photo, team, video and contact details are only shown to signed-in members with a verified email. You can hide your profile from the directory whenever you want.',
  },
  {
    q: 'Can I find a pickup game here?',
    a: 'Yes. Anyone with a verified account can post one, for right now or later in the month, and say how many players they still need. You see the city and time without signing in. The field and who’s playing are only shown to signed-in members.',
    more: { href: '/pickup', label: 'See pickup games' },
  },
  {
    q: 'What does it cost?',
    a: 'Nothing. Profiles, posts, games and messages are free for players and coaches.',
  },
];

async function nextSpots() {
  try {
    return (await listSpots({}, 500)).items;
  } catch (error) {
    // The rest of the homepage doesn't need the database.
    console.error('Homepage could not load posts:', error);
    return [];
  }
}

function Steps({ items }: { items: readonly string[] }) {
  return (
    <ol className="mt-3 list-decimal space-y-2 pl-5 leading-snug marker:font-bold marker:text-socal-slate sm:mt-4">
      {items.map((item) => (
        <li key={item} className="pl-1.5">
          {item}
        </li>
      ))}
    </ol>
  );
}

const SIDES = [
  {
    title: 'If you play',
    photo: 'sit',
    steps: [
      'Sign up with your position and region.',
      'Verify your email. That puts you in the player directory.',
      'Add game footage from YouTube, Hudl or Veo, then message coaches.',
    ],
    href: '/auth/signup',
    action: 'Create a player profile',
  },
  {
    title: 'If you coach',
    photo: 'field',
    steps: [
      'Sign up and add your club, level and season record.',
      'Verify your email, then post a tryout or the guest spot you need filled.',
      'Players message you. Or search by position and message them first.',
      'Need a game? Post a scrimmage or ask to play a team that has a field.',
    ],
    href: '/auth/signup?role=coach',
    action: 'Create a coach profile',
  },
] as const;

export default async function Home() {
  const spots = await nextSpots();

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
        <section className="on-dark relative flex min-h-[33rem] items-start pb-44 overflow-hidden bg-[#04141c] text-white sm:min-h-[min(46rem,calc(100svh-var(--header)))]">
          <picture className="absolute inset-0">
            <source media="(max-width: 639px)" srcSet="/photos/hero-phone-720.webp 720w, /photos/hero-phone-1080.webp 1080w" sizes="100vw" />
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
            <h1 className="max-w-[11ch] text-hero">Find your spot in SoCal club soccer</h1>
            <p className="mt-5 max-w-[30rem] text-lg leading-snug sm:text-xl">
              Tryouts and guest player spots from Santa Barbara to San Diego. Free for players and coaches.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
              <Link href="/posts" className="btn-bib sm:text-lg">
                Find a tryout
              </Link>
              <Link href="/auth/signup" className="btn-ghost sm:text-lg">
                Make a free profile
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

        <Lineup />

        {spots.length > 0 && (
          <section data-roll="section" className="page relative z-20 pt-14 sm:pt-28">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <h2 className="text-title">Coming up</h2>
              <Link href="/posts" className="link">
                All {spots.length} tryouts and guest spots
              </Link>
            </div>
            <ul className={`mt-5 sm:mt-7 ${POST_LIST}`}>
              {spots.slice(0, 6).map((spot, i) => (
                <li key={spot.id} className={i > 3 ? 'hidden sm:block' : ''}>
                  <SpotCard spot={spot} as="h3" />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section data-roll="section" className="page relative z-20 pt-16 sm:pt-32">
          <h2 className="text-title">Tryouts by region</h2>
          <ul className="mt-4 divide-y divide-socal-line border-y border-socal-line sm:mt-7 sm:grid sm:grid-cols-2 sm:gap-x-5 sm:gap-y-9 sm:divide-y-0 sm:border-0 lg:grid-cols-6">
            {REGIONS.map((region, i) => {
              const count = spots.filter((s) => s.region === region.name).length;
              return (
                <li key={region.slug} className={i < 2 ? 'lg:col-span-3' : `lg:col-span-2 ${i === 4 ? 'sm:col-span-2' : ''}`}>
                  <Link href={`/tryouts/${region.slug}`} className="group flex items-baseline justify-between gap-4 py-3.5 sm:block sm:py-0">
                    <span className={`hidden overflow-hidden rounded-lg bg-socal-mist sm:block ${i < 2 ? 'sm:h-64 lg:h-80' : 'sm:h-64 lg:h-56'}`}>
                      <Photo
                        id={region.slug as PhotoId}
                        sizes={i < 2 ? '(min-width: 1024px) 38rem, 50vw' : '(min-width: 1024px) 25rem, 50vw'}
                      />
                    </span>
                    <h3 className="text-subheading group-hover:text-socal-blue group-hover:underline group-hover:underline-offset-4 sm:mt-3.5 sm:text-heading">
                      {region.name}
                    </h3>
                    <p className="shrink-0 text-socal-slate sm:mt-1 sm:text-socal-ink">
                      {count > 0 ? `${count} coming up` : 'None posted yet'}
                    </p>
                    <p className="mt-1 hidden leading-snug text-socal-slate sm:block">{region.cities.join(', ')}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section data-roll="section" className="page relative z-20 grid gap-x-5 gap-y-10 pt-16 sm:pt-32 lg:grid-cols-2">
          {SIDES.map((side) => (
            <div key={side.title}>
              <div className="mb-6 hidden h-72 overflow-hidden rounded-lg sm:block">
                <Photo id={side.photo} sizes="(min-width: 1024px) 38rem, 100vw" described />
              </div>
              <h2 className="text-title">{side.title}</h2>
              <Steps items={side.steps} />
              <Link href={side.href} className="btn-primary mt-5">
                {side.action}
              </Link>
            </div>
          ))}
        </section>

        <section data-roll="section" className="page relative z-20 grid gap-x-16 gap-y-5 pb-14 pt-16 sm:pb-24 sm:pt-32 lg:grid-cols-[1fr_1.8fr]">
          <h2 className="text-title">Common questions</h2>
          <div className="divide-y divide-socal-line border-y border-socal-line bg-white">
            {FAQ.map(({ q, a, more }) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-lg font-semibold leading-snug hover:text-socal-blue [&::-webkit-details-marker]:hidden">
                  {q}
                  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M10 2v16M2 10h16" />
                  </svg>
                </summary>
                <p className="max-w-[65ch] pb-5 text-socal-slate">
                  {a}
                  {more && (
                    <>
                      {' '}
                      <Link href={more.href} className="link">
                        {more.label}
                      </Link>
                    </>
                  )}
                </p>
              </details>
            ))}
          </div>
        </section>

        <Shootout />
      </BallField>
    </>
  );
}
