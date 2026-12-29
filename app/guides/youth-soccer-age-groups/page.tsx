import Link from 'next/link';
import AgeFinder from '@/components/AgeFinder';
import GuidePage from '@/components/GuidePage';
import { guideMetadata } from '@/lib/guides';
import { TRYOUT_AGES } from '@/lib/options';
import { FORMATS, birthRange, currentSeason, seasonName } from '@/lib/seasons';

export const revalidate = 3600;
export const metadata = guideMetadata('youth-soccer-age-groups');

export default function AgeGroupsPage() {
  const season = currentSeason();
  return (
    <GuidePage
      slug="youth-soccer-age-groups"
      answer="Since the 2026/27 season, an age group runs from August 1 to July 31, close to a school year. It used to follow the calendar year."
      sources={[
        { name: 'US Club Soccer: age group cutoff for 2026-27', url: 'https://usclubsoccer.org/age-group-cut-off-update-for-2026-27-season/' },
        { name: 'Birth year and season chart, 2026/27 (PDF)', url: 'https://www.oksoccer.com/wp-content/uploads/sites/197/2026/01/Birth-Year-Season-Matrix-and-FAQs-26-27.pdf' },
        { name: 'MLS NEXT age group update', url: 'https://www.mlssoccer.com/mlsnext/news/mls-next-announces-age-group-update' },
        { name: 'U.S. Soccer player development standards (PDF)', url: 'https://www.azsoccerassociation.org/wp-content/uploads/sites/186/2024/08/US-Soccer-Player-Development-Initiatives-PDI.pdf' },
        { name: 'US Club Soccer: head injuries', url: 'https://usclubsoccer.org/headinjuries/' },
      ]}
    >
      <h2 className="!mt-0">Find an age group</h2>
      <div className="mt-4">
        <AgeFinder season={season} />
      </div>

      <h2>Age group chart</h2>
      <p>Each range runs from August 1 of the first year to July 31 of the second.</p>
      <table className="dates">
        <thead>
          <tr>
            <th>Age</th>
            <th>{seasonName(season)}</th>
            <th>{seasonName(season + 1)}</th>
          </tr>
        </thead>
        <tbody>
          {TRYOUT_AGES.map((age) => (
            <tr key={age}>
              <th scope="row">
                <Link href={`/tryouts/${age.toLowerCase()}`}>{age}</Link>
              </th>
              <td>{birthRange(age, season)}</td>
              <td>{birthRange(age, season + 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>What does U14 mean in soccer?</h2>
      <p>
        The U is for “under”. A U14 team is for players who turn 14 during the season, August 1 to July 31, and anyone
        younger who is ready to play up. Most U14 players are 13 when the season starts. Every other group works the same way:
      </p>
      <ul className="!grid !max-w-2xl !list-none grid-cols-2 gap-x-6 !space-y-0 !pl-0 sm:grid-cols-3">
        {TRYOUT_AGES.map((age) => {
          const turns = Number(age.slice(1));
          return (
            <li key={age} className="border-t border-socal-line py-2">
              <strong>{age}</strong>: {turns - 1}, turning {turns}
            </li>
          );
        })}
      </ul>

      <h2>What changed</h2>
      <p>
        US Youth Soccer, US Club Soccer and AYSO moved together from birth years to the August 1 cutoff, starting with
        2026/27. The aim was to let kids play with others in their school grade.
      </p>
      <p>
        One exception matters here. The Homegrown Division of MLS NEXT still uses calendar birth years, so a player with a
        birthday from August to December can be in one age group there and another in most other leagues.
      </p>

      <h2>Can you play in another age group?</h2>
      <p>
        “U” means that age and under, so a younger player can play up if the club agrees. Playing down is a different
        matter, and leagues generally don’t allow it.
      </p>

      <h2>Field, ball and game size</h2>
      <p>U.S. Soccer’s standards up to U12, then the full game. Some tournaments differ, and a few play 7v7 at U8.</p>
      <table>
        <thead>
          <tr>
            <th>Age</th>
            <th>Players</th>
            <th>Ball</th>
            <th>Game</th>
          </tr>
        </thead>
        <tbody>
          {FORMATS.map((f) => (
            <tr key={f.players}>
              <th scope="row">
                {f.ages[0]} to {f.ages[f.ages.length - 1]}
              </th>
              <td>{f.players}</td>
              <td>Size {f.ball}</td>
              <td>{f.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Offside starts at U9. In US Club Soccer, which SOCAL Soccer League belongs to, players on U11 and younger teams
        can’t head the ball in practice or in games.
      </p>
    </GuidePage>
  );
}
