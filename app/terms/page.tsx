import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { openGraph } from '@/lib/metadata';
import { SUPPORT_EMAIL } from '@/lib/site';

const description = 'The rules for using SoCal Open Roster, and what we are and aren’t responsible for.';

export const metadata: Metadata = {
  title: 'Terms and conditions',
  description,
  alternates: { canonical: '/terms' },
  openGraph: openGraph({ title: 'Terms and conditions', description, url: '/terms' }),
};

const UPDATED = 'December 25, 2026';

export default function TermsPage() {
  const email = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  return (
    <>
      <PageHeader title="Terms and conditions" photo="corner" flat>
        <p>{description} Last updated {UPDATED}.</p>
      </PageHeader>
      <div className="page pt-9 sm:pt-14">
        <article className="guide min-w-0">
          <h2 className="!mt-0">Agreeing to these terms</h2>
          <p>
            When you use SoCal Open Roster, you agree to these terms. If you don’t agree, please don’t use the site. Our{' '}
            <Link href="/privacy">privacy policy</Link> explains what we collect and who can see it.
          </p>

          <h2>Your account</h2>
          <ul>
            <li>If you’re under 18, a parent or guardian has to agree to these terms for you.</li>
            <li>If a player is under 13, a parent or guardian has to sign up and run the profile for them.</li>
            <li>Parents, only add your own children, or children you’re the guardian of. You’re responsible for their profiles.</li>
            <li>Give a player’s real birth date when you sign up.</li>
            <li>Use your real name and true details. Coaches, only list a club or team you work with.</li>
            <li>Keep your password to yourself. You’re responsible for what happens on your account.</li>
          </ul>

          <h2>What we do, and what we don’t</h2>
          <p>
            We give players, parents and coaches a place to find each other. We don’t run the tryouts, teams, games or fields
            you find here, and the coaches don’t work for us.
          </p>
          <p>
            <strong>We can’t promise that members are who they say they are.</strong> We look at each new coach’s profile
            before they can see or message players, but we don’t run background checks or confirm a coach’s license, club or record.
            A verified email only means that person can open that inbox.
          </p>
          <p>
            Some tryouts come from clubs’ own websites. Dates, fields and fees change, so check with the club before you go.
          </p>

          <h2>Staying safe</h2>
          <ul>
            <li>Parents, read your child’s messages and go with them to a first tryout, practice or game.</li>
            <li>Meet at a public field with other people around.</li>
            <li>Before you join a team, check the coach with the club or league.</li>
            <li>Don’t send money to someone you’ve only met here.</li>
            <li>
              If someone makes you uncomfortable, block and report them from their profile or your conversation, or write to{' '}
              {email}. If anyone is in danger, call 911 first.
            </li>
          </ul>

          <h2>What isn’t allowed</h2>
          <ul>
            <li>Bullying, threats, hate or sexual content, or any sexual or secret contact with a minor.</li>
            <li>Pretending to be someone else, or posting a tryout, game or field that isn’t real.</li>
            <li>Posting a child’s photo, video or details without a parent’s or guardian’s permission.</li>
            <li>Spam, ads, or collecting members’ information.</li>
            <li>Breaking into accounts, getting around our limits or using the site for anything illegal.</li>
          </ul>
          <p>
            We can remove a post or close an account that breaks these rules or puts someone at risk. We don’t review posts
            and messages before they go up, so please <Link href="/contact">tell us</Link> when something is wrong.
          </p>

          <h2>What you post</h2>
          <p>
            Your photos, videos and words stay yours. By posting them, you let us store them and show them on the site and
            where people share or find our pages, such as search results. That ends when you remove them, apart from copies
            other people or sites already made. Only post things you have the right to share.
          </p>
          <p>If someone posted your work without asking, write to {email} with a link to it and we’ll look into it.</p>

          <h2>Tryouts, tournaments, pickup games and scrimmages</h2>
          <p>
            Soccer has a risk of injury, sometimes a serious one. You decide whether you or your child is fit to play, and
            you take on the normal risks of playing. We don’t provide insurance, medical help, referees or field permits.
          </p>
          <p>
            If you post a game, you’re its host. Make sure you’re allowed to use the field, and tell people if the plan changes.
          </p>

          <h2>Our responsibility</h2>
          <p>
            The site is free and comes as it is. We can’t promise that it will always work or that what members and clubs post
            is right.
          </p>
          <p>
            As far as the law allows, we aren’t responsible for injuries, losses or disputes that come from using the site or
            from a tryout, tournament, game, scrimmage, message or meeting with someone you found here. Some laws don’t let us limit
            certain responsibilities, and these terms don’t change those.
          </p>

          <h2>Leaving</h2>
          <p>
            You can delete your account at any time from <Link href="/profile">your profile</Link>.
          </p>

          <h2>Changes, law and questions</h2>
          <p>
            If we change these terms, we’ll change the date at the top. If you keep using the site after that, you agree to the
            new version. California law applies to these terms. For anything else, write to {email}.
          </p>
        </article>
      </div>
    </>
  );
}
