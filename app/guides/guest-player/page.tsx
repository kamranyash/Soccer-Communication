import Link from 'next/link';
import GuidePage from '@/components/GuidePage';
import { guideMetadata } from '@/lib/guides';

export const metadata = guideMetadata('guest-player');

export default function GuestPlayerPage() {
  return (
    <GuidePage
      slug="guest-player"
      answer="A guest player joins another team for a tournament or a few games, then goes back to their own. Coaches also call it a loan player."
      sources={[
        { name: 'Cal South rules and regulations, section 1.7 (2022 edition)', url: 'https://calsouth.com/rules-reg' },
        { name: 'US Club Soccer forms', url: 'https://usclubsoccer.org/forms-documents/' },
        { name: 'US Club Soccer player registration', url: 'https://usclubsoccer.org/playerregistration/' },
        {
          name: 'AC Brea Kickoff Classic 2026 rules (PDF)',
          url: 'https://irp.cdn-website.com/50646322/files/uploaded/2026_AC_Brea_Kickoff_Classic_Tournament_Rules.pdf',
        },
      ]}
    >
      <h2 className="!mt-0">Why teams need guests</h2>
      <p>
        Somebody is hurt, away or at a school event, and the team is one or two short for the weekend. Some
        coaches also use a guest spot to see how a player fits before offering a place.
      </p>

      <h2>What you need</h2>
      <ul>
        <li>
          <strong>A current player card.</strong> US Club Soccer says anyone who isn’t registered can’t practice or play in
          its programs, and isn’t insured. A player on a recreational team may need a new card first.
        </li>
        <li>
          <strong>The right kind of card.</strong> Tournaments check that the card matches the team. The AC Brea Kickoff
          Classic, for one, asks AYSO players to have a Cal South card before they guest for a Cal South team.
        </li>
        <li>
          <strong>A loan form, if you’re from another club.</strong> US Club Soccer’s form lends a registered player to
          another club for one competition. Since 2026/27 it’s filled in on GotSport, usually by the team manager.
        </li>
        <li>
          <strong>A signed medical release.</strong> Bring a paper copy.
        </li>
      </ul>

      <h2>Do you need your club’s permission?</h2>
      <p>
        Tell your coach first, whatever the rule says. Cal South’s rules give every player the right to guest for other
        affiliated teams outside league play, such as at tournaments. Inside league play, each league sets its own rule.
        Your club may have a policy too, so read your contract.
      </p>

      <h2>How many guests can a team have?</h2>
      <p>
        The tournament decides. AC Brea’s 2026 tournament had no limit on guests, only on the roster: 12 players up to U10,
        14 at U11 and U12, and 18 from U13. Others set a number. It also kept players to one team for the whole event, so pick carefully if two coaches ask.
      </p>

      <h2>Ask the coach before you say yes</h2>
      <ul>
        <li>Which position, and about how many minutes?</li>
        <li>How many games, on which days and at which fields?</li>
        <li>Is there a guest fee, and who has a uniform for me?</li>
        <li>Who sends in the paperwork, and by what day?</li>
      </ul>

      <h2>Find a guest spot</h2>
      <p>
        Coaches post them here. See <Link href="/posts?type=GUEST_PLAYER">guest spots open now</Link>, or{' '}
        <Link href="/auth/signup">make a free profile</Link> with your position and game footage so a coach can find you.
      </p>
    </GuidePage>
  );
}
