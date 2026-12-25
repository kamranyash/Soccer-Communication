import Link from 'next/link';
import GuidePage from '@/components/GuidePage';
import KeepFresh from '@/components/KeepFresh';
import TryoutLinks from '@/components/TryoutLinks';
import { POST_LIST, SpotCard } from '@/components/cards';
import { guideMetadata } from '@/lib/guides';
import { TRYOUT_AGES } from '@/lib/options';
import { listSpots } from '@/lib/queries';
import { FIRST_TRYOUTS, birthRange, firstTryout, seasonName } from '@/lib/seasons';

export const revalidate = 300;
export const metadata = guideMetadata('club-soccer-tryout-dates');

export default async function TryoutDatesPage() {
  const season = seasonName(FIRST_TRYOUTS.season);
  const { items } = await listSpots({ type: 'TRYOUT' }, 6);
  return (
    <GuidePage
      slug="club-soccer-tryout-dates"
      answer="For 2027/28, SOCAL Soccer League clubs can start on December 7 for U6 to U9, March 1 for U10 to U15 and April 26 for U16 to U19."
      sources={[
        { name: 'SOCAL Soccer League tryout policy, 2027/28', url: 'https://docs.google.com/document/d/1Qob4L71r4y374xvwS-zGsGoYe_NvEy0hA_CeaclAzC8/edit' },
        { name: 'SOCAL Soccer League', url: 'https://socalsoccerleague.org/' },
      ]}
      after={
        <>
          {items.length > 0 && (
            <section>
              <h2 className="text-heading">Tryouts coming up</h2>
              <ul className={`mt-4 ${POST_LIST}`}>
                {items.map((spot) => (
                  <li key={spot.id}>
                    <SpotCard spot={spot} as="h3" />
                  </li>
                ))}
              </ul>
              <Link href="/posts" className="link mt-5 inline-block">See all tryouts</Link>
            </section>
          )}
          <TryoutLinks />
          <KeepFresh madeAt={Date.now()} />
        </>
      }
    >
      <h2 className="!mt-0">First tryout dates for {season}</h2>
      <p>
        These are the earliest days clubs in the SOCAL Soccer League can hold tryouts. Each club then picks its own days,
        so yours may be a week or a month later.
      </p>
      <table className="dates">
        <thead>
          <tr>
            <th>Age</th>
            <th>Born</th>
            <th>No sooner than</th>
          </tr>
        </thead>
        <tbody>
          {TRYOUT_AGES.map((age) => (
            <tr key={age}>
              <th scope="row">
                <Link href={`/tryouts/${age.toLowerCase()}`}>{age}</Link>
              </th>
              <td>{birthRange(age, FIRST_TRYOUTS.season)}</td>
              <td>{firstTryout(age).replace(/^(\w{3})\w+/, '$1')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Go by next season’s age group, not this season’s. A player who is U12 now is trying out for U13.{' '}
        <Link href="/guides/youth-soccer-age-groups">Find an age group by birth date</Link>.
      </p>

      <h2>When tryouts end</h2>
      <p>
        The SOCAL window closes on {FIRST_TRYOUTS.closes}. After that, clubs can’t advertise tryouts, but they can still say
        a team has a spot open. The league’s transfer policy also starts then: a player leaving one SOCAL club for another
        has to be paid up, and the old club’s director has to agree.
      </p>

      <h2>Do all clubs follow these dates?</h2>
      <p>
        SOCAL’s member clubs have agreed not to hold tryouts for their teams in other leagues any earlier either. Clubs that
        play only in other leagues can use a different calendar, so check the club’s own page.
      </p>

      <h2>Joining outside tryout season</h2>
      <p>
        It happens all year. Players get hurt, move away or change teams, and coaches need someone quickly. A{' '}
        <Link href="/auth/signup">free player profile</Link> lets coaches find you by position and region, and{' '}
        <Link href="/guides/guest-player">guest playing</Link> is a good way to meet a team first.
      </p>
    </GuidePage>
  );
}
