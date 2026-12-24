import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { Floodlight, Ridgeline } from '@/components/Evening';
import OpenSpot from '@/components/OpenSpot';
import { PlayerCard, PostType, SpotCard, POST_GRID } from '@/components/cards';
import { sceneUrl } from '@/lib/format';
import { LEVELS, REGIONS } from '@/lib/options';
import { openGraph } from '@/lib/metadata';
import { listSpots } from '@/lib/queries';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/site';

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: `SoCal Club Soccer Tryouts, Players and Coaches | ${SITE_NAME}` },
  alternates: { canonical: '/' },
  openGraph: openGraph({ title: 'Find your spot in SoCal club soccer', description: SITE_DESCRIPTION, url: '/' }),
};

const FAQ = [
  {
    q: 'What is a guest player?',
    a: 'A player who joins another team for one tournament or a few games, usually because that team is short. The league or tournament decides how many guests a team can carry and what player card or paperwork they need, so ask the coach before you commit.',
  },
  {
    q: 'When are club soccer tryouts in Southern California?',
    a: 'For the 2027/28 season, clubs in the SOCAL Soccer League can start U6 to U9 tryouts on December 7, 2026, U10 to U14 on March 1, 2027 and U15 to U19 on April 26, 2027. Each club then picks its own days, and other leagues keep their own calendars. Many clubs also look at players all year when a team has room.',
  },
  {
    q: 'Where do the tryouts come from?',
    a: 'Some are posted here by the coach, and you can message them. Others we find on clubs’ own websites. Those say which site they came from and link to it, so check the club’s page before you go.',
  },
  {
    q: 'Which levels are listed?',
    a: `${LEVELS.slice(0, -1).join(', ')} and ${LEVELS[LEVELS.length - 1]}. You can filter players, coaches and tryouts by any of them.`,
  },
  {
    q: 'Who can see a player’s profile?',
    a: 'Without signing in, people see a first name, last initial, position, age group, level and region. Full name, photo, team, video and contact details are only shown to signed-in members with a verified email. You can hide your profile from the directory whenever you want.',
  },
  {
    q: 'What does it cost?',
    a: 'Nothing. Profiles, posts and messages are free for players and coaches.',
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

/** Each region at its best hour. */
const REGION_ART: Record<string, string> = {
  'los-angeles': '/scenes/los-angeles-night.svg',
  'orange-county': '/scenes/orange-county-dusk.svg',
  'inland-empire': '/scenes/inland-empire-morning.svg',
  'san-diego': '/scenes/san-diego-day.svg',
  'ventura-central-coast': '/scenes/ventura-central-coast-dusk.svg',
};

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="mt-6 space-y-4 text-lg leading-snug">
      {items.map((item, i) => (
        <li key={item} className="flex gap-3.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white font-display text-xl font-extrabold leading-none text-socal-ink"
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export default async function Home() {
  const spots = await nextSpots();
  const saturday = new Date('2027-02-06T17:30:00Z');

  return (
    <>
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

      <section className="on-dark relative overflow-hidden text-white">
        <OpenSpot
          backdrop={
            <>
              <Ridgeline className="h-[15rem] sm:h-[19rem]" />
              <Floodlight left={3.5} className="w-14 sm:w-28" delay={150} />
              <Floodlight left={96.5} className="w-14 sm:w-28" delay={300} />
              <Floodlight left={34} className="w-7 sm:w-11" delay={480} />
              <Floodlight left={66} className="w-7 sm:w-11" delay={600} />
            </>
          }
        >
          <h1 className="max-w-[12ch] text-hero sm:max-w-none">
            Find your spot <br className="hidden sm:block" />
            in SoCal club soccer
          </h1>
          <p className="mt-5 max-w-[34rem] text-xl font-medium leading-snug [text-shadow:0_1px_12px_rgb(11_22_54/0.5)]">
            Tryouts and guest player spots from Santa Barbara to San Diego. Players post a profile, coaches post
            what they need, and you message each other for free.
          </p>
        </OpenSpot>
      </section>

      {spots.length > 0 && (
        <section className="page pt-16 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-title">Coming up</h2>
            <Link href="/posts" className="btn-outline">
              See all tryouts and guest spots
            </Link>
          </div>
          <ul className={`mt-8 ${POST_GRID}`}>
            {spots.slice(0, 6).map((spot) => (
              <li key={spot.id}>
                <SpotCard spot={spot} as="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="page pt-20 sm:pt-28">
        <h2 className="text-title">Pick a region you can reach on a weeknight</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
          {REGIONS.map((region, i) => {
            const count = spots.filter((s) => s.region === region.name).length;
            return (
              <li key={region.slug} className={i < 2 ? 'lg:col-span-3' : `lg:col-span-2 ${i === 4 ? 'sm:col-span-2' : ''}`}>
                <Link
                  href={`/tryouts/${region.slug}`}
                  className={`card group relative block text-white ${i < 2 ? 'h-64 sm:h-80' : 'h-64'}`}
                >
                  <img
                    src={REGION_ART[region.slug]}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-socal-night/95 via-socal-night/55 via-30% to-transparent to-60%" />
                  {count > 0 && <span className="chip absolute right-4 top-4 bg-socal-bib text-socal-ink">{count} coming up</span>}
                  <div className="absolute inset-x-5 bottom-4">
                    <h3 className={i < 2 ? 'text-title' : 'text-heading'}>{region.name}</h3>
                    <p className="mt-1.5 truncate font-medium text-white/90">{region.cities.join(', ')}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="page grid gap-6 pt-20 sm:pt-28 lg:grid-cols-2">
        <div className="turf on-dark relative overflow-hidden rounded-3xl text-white shadow-card">
          <div className="absolute inset-0 bg-gradient-to-b from-socal-night/10 to-socal-night/55" />
          <div className="relative flex h-full flex-col gap-10 p-6 sm:p-10">
            <div>
              <h2 className="text-title">If you play</h2>
              <Steps
                items={[
                  'Sign up with your position and region.',
                  'Verify your email. That puts you in the player directory.',
                  'Add your team, level and highlights, then message coaches.',
                ]}
              />
            </div>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-8">
              <Link href="/auth/signup" className="btn-bib text-lg">
                Create a player profile
              </Link>
              <figure className="w-56 rotate-3 text-socal-ink">
                <PlayerCard
                  as="p"
                  linked={false}
                  player={{ userId: '', firstName: 'Your', lastName: 'name', position: 'Left back', ageGroup: 'U16', level: 'ECRL', region: 'Orange County' }}
                />
                <figcaption className="sr-only">Example of a player card in the directory</figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className="sky on-dark relative overflow-hidden rounded-3xl text-white shadow-card">
          <Ridgeline className="h-56" />
          <div className="relative flex h-full flex-col gap-10 p-6 sm:p-10">
            <div>
              <h2 className="text-title">If you coach</h2>
              <Steps
                items={[
                  'Sign up and add your club, team and level.',
                  'Verify your email, then post a tryout or the guest spot you need filled.',
                  'Players message you. Or search by position and message them first.',
                ]}
              />
            </div>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-8">
              <Link href="/auth/signup?role=coach" className="btn-bib text-lg">
                Create a coach profile
              </Link>
              <figure className="card w-56 -rotate-3 text-socal-ink">
                <div className="relative">
                  <img src={sceneUrl('orange-county', saturday)!} alt="" loading="lazy" className="h-32 w-full object-cover object-bottom" />
                  <span className="absolute left-3 top-3"><PostType type="GUEST_PLAYER" /></span>
                </div>
                <div className="p-4">
                  <p className="font-display text-subheading font-extrabold">Left back for a weekend tournament</p>
                  <p className="mt-1.5 text-socal-slate">Your club, Irvine</p>
                </div>
                <figcaption className="sr-only">Example of a guest player post</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section className="page grid gap-x-16 gap-y-8 pb-6 pt-20 sm:pt-28 lg:grid-cols-[1fr_1.8fr]">
        <h2 className="text-title">Common questions</h2>
        <div className="space-y-3">
          {FAQ.map(({ q, a }, i) => (
            <details key={q} open={i === 0} className="card group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-xl font-semibold leading-snug hover:text-socal-blue [&::-webkit-details-marker]:hidden">
                {q}
                <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-socal-blue transition-transform group-open:rotate-45" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M10 3v14M3 10h14" />
                </svg>
              </summary>
              <p className="max-w-[65ch] px-5 pb-5 text-socal-slate">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
