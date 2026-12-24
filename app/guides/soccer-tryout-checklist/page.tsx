import Link from 'next/link';
import GuidePage from '@/components/GuidePage';
import { guideMetadata } from '@/lib/guides';

export const metadata = guideMetadata('soccer-tryout-checklist');

export default function ChecklistPage() {
  return (
    <GuidePage
      slug="soccer-tryout-checklist"
      answer="Sign up on the club’s site, go to every session you can, and get the full cost in writing before you accept a spot."
      sources={[
        { name: 'LAFC So Cal Youth tryout information', url: 'https://lafcsocalyouth.org/try-out-information' },
        { name: 'SOCAL Soccer League tryout policy, 2027/28', url: 'https://docs.google.com/document/d/1Qob4L71r4y374xvwS-zGsGoYe_NvEy0hA_CeaclAzC8/edit' },
      ]}
    >
      <h2 className="!mt-0">Before</h2>
      <ul>
        <li>
          Work out next season’s <Link href="/guides/youth-soccer-age-groups">age group</Link>. Tryouts go by that one.
        </li>
        <li>Pick two or three clubs within a drive you can live with on a weeknight.</li>
        <li>Sign up on each club’s own site. Many won’t let a player on the field without it, and some ask for a photo.</li>
        <li>Check the club’s page again the day before. Fields and times move.</li>
        <li>Message the coach to say who you are and which position you play.</li>
      </ul>

      <h2>What to bring</h2>
      <ul>
        <li>Cleats, shin guards and long socks. Goalkeepers, gloves.</li>
        <li>A ball in the right size, with a name on it.</li>
        <li>More water than you think, and a light and a dark shirt in case teams get split up.</li>
        <li>The confirmation email from signing up.</li>
      </ul>

      <h2>On the field</h2>
      <ul>
        <li>Get there early enough to warm up.</li>
        <li>Play your usual game. Coaches see more in simple, quick decisions than in tricks.</li>
        <li>Talk, get back after losing the ball, and help teammates. Those show up even on a bad touch day.</li>
        <li>If you’re put in a new position, try it.</li>
      </ul>

      <h2>Ask before you accept</h2>
      <ul>
        <li>What does the whole year cost, with uniforms, tournaments and travel? Is there financial aid?</li>
        <li>Which team is this offer for, and which <Link href="/guides/southern-california-soccer-leagues">league</Link> does it play in?</li>
        <li>Who will coach the team, and what license do they hold?</li>
        <li>Which nights and fields are practices, and how far are away games?</li>
        <li>How is playing time decided?</li>
        <li>What happens to the money if we leave midseason?</li>
      </ul>

      <h2>If it’s a no</h2>
      <p>
        Ask the coach for one thing to work on, and whether you can train with the team. Then keep looking. Teams lose
        players all year, and SOCAL clubs can still fill open spots after the tryout window closes. Put a{' '}
        <Link href="/auth/signup">free profile</Link> up with some game footage so coaches can find you.
      </p>
    </GuidePage>
  );
}
