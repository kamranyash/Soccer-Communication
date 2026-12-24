import Link from 'next/link';
import GuidePage from '@/components/GuidePage';
import { guideMetadata } from '@/lib/guides';
import { LEAGUES } from '@/lib/leagues';

export const metadata = guideMetadata('southern-california-soccer-leagues');

export default function LeaguesPage() {
  return (
    <GuidePage
      slug="southern-california-soccer-leagues"
      answer="One club can have teams in several leagues at once, so ask which team and which league a tryout is for."
      sources={[
        ...LEAGUES.map((l) => l.source),
        {
          name: 'Slammers FC on the girls ECNL Regional League',
          url: 'https://slammersfc.org/ecnl-press-release-ecnl-girls-announce-formation-of-ecnl-regional-league-southern-cal/',
        },
        {
          name: 'US Club Soccer: National 1 League operators',
          url: 'https://usclubsoccer.org/first-round-of-league-operators-of-top-team-based-competition-announced/',
        },
      ]}
    >
      <h2 className="!mt-0">The leagues side by side</h2>
      <table>
        <thead>
          <tr>
            <th>League</th>
            <th>Who</th>
            <th>Ages</th>
          </tr>
        </thead>
        <tbody>
          {LEAGUES.map((l) => (
            <tr key={l.slug}>
              <th scope="row">
                <a href={`#${l.slug}`}>{l.name}</a>
              </th>
              <td>{l.who}</td>
              <td>{l.ages}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The first four are national, so expect more travel, which often means a higher bill. The last two are regional, with most
        games within Southern California.
      </p>

      {LEAGUES.map((l) => (
        <section key={l.slug} id={l.slug} className="scroll-mt-20">
          <h2>{l.name}</h2>
          <p>{l.about}</p>
          <p>
            <Link href={`/tryouts/${l.slug}`}>{l.name.split(' and ')[0]} tryouts in Southern California</Link>
          </p>
        </section>
      ))}

      <h2>Picking one</h2>
      <p>
        The league name tells you who a team plays and how far it travels. It doesn’t tell you who will coach your child or
        how much they’ll play. Watch a practice, and ask the coach about both before you decide. Our{' '}
        <Link href="/guides/soccer-tryout-checklist">tryout checklist</Link> has the questions.
      </p>
    </GuidePage>
  );
}
