import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { openGraph } from '@/lib/metadata';
import { SUPPORT_EMAIL } from '@/lib/site';

const INTRO = 'What SoCal Open Roster collects, who can see it and how to delete it.';
const description = `${INTRO} Includes players under 18, Google sign-in and how we count visits without cookies.`;

export const metadata: Metadata = {
  title: 'Privacy policy',
  description,
  alternates: { canonical: '/privacy' },
  openGraph: openGraph({ title: 'Privacy policy', description, url: '/privacy' }),
};

/** Keep this true: change it in the same commit as anything that changes what we collect or show. */
const UPDATED = 'December 26, 2026';

const VISIBLE = [
  {
    what: 'Players',
    anyone: 'First name, last initial, position, level, age group and region',
    members: 'Last name, photo, team, about, contact details and game footage. New coaches wait until we approve them.',
  },
  {
    what: 'Coaches',
    anyone: 'Name, photo, club, team, level, region, record, about and links',
    members: 'Contact details',
  },
  { what: 'Tryouts and guest spots', anyone: 'The whole post', members: 'The same' },
  {
    what: 'Pickup games',
    anyone: 'City, region, time, ages, level and how many are in',
    members: 'The field, the note, the host and who’s in. New coaches wait until we approve them.',
  },
  {
    what: 'Tournaments',
    anyone: 'The whole post and how many are going',
    members: 'Which teams are going. Approved coaches also see players who can guest.',
  },
  {
    what: 'Scrimmages',
    anyone: 'Nothing',
    members: 'The whole post, for coaches only',
  },
];

export default function PrivacyPage() {
  const email = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  return (
    <>
      <PageHeader title="Privacy policy" photo="net" flat>
        <p>{INTRO} Last updated {UPDATED}.</p>
      </PageHeader>
      <div className="page pt-9 sm:pt-14">
        <article className="guide min-w-0">
          <h2 className="!mt-0">What we collect</h2>
          <ul>
            <li>
              <strong>Your account.</strong> Your email address, whether you’re a player, a parent or a coach, and a scrambled
              copy of your password that we can’t read.
            </li>
            <li>
              <strong>Your children, if you’re a parent.</strong> The first name you give for each one, and whatever else you add
              to their profile. Children have no email address or password here.
            </li>
            <li>
              <strong>Your profile.</strong> Only what you fill in, such as your name, photo, team, age group, position,
              whether you look for boys or girls teams, contact details and game footage.
            </li>
            <li>
              <strong>What you do here.</strong> Tryouts, guest spots, tournaments, pickup games and scrimmages you post or join, and
              messages you send to other members. If you’re signed in, we also save when you were last here.
              We keep each day’s score from the game on your home page too, and only you see it.
            </li>
            <li>
              <strong>Tryout emails, if you turn them on.</strong> The age group, region and boys or girls teams you ask about.
              They go to the address you sign in with, so a child’s go to their parent. Every one has a link that stops them.
            </li>
            <li>
              <strong>What you send us.</strong> Your name, email address and message when you use the contact form.
            </li>
            <li>
              <strong>Blocks and reports.</strong> Who you blocked, and who you reported and why. We don’t tell the other person.
            </li>
            <li>
              <strong>A player’s birth date, for a moment.</strong> We ask for it at sign-up to check they’re 13 or older. We don’t save it.
            </li>
            <li>
              <strong>Counts that stop spam and password guessing.</strong> How often someone tried to sign in, sign up or send
              something lately. Each count is filed under a scrambled code made from your account, email address or IP address,
              and stops counting within a day. We clear out old ones as we go.
            </li>
          </ul>
          <p>
            We use it to run your account, show your profile and posts, pass on messages, send the tryout emails you ask
            for and answer you. We don’t sell it, and we don’t show ads.
          </p>
          <p>
            We also count how many times each page is opened, which site or app visitors came from, and how many were on a
            phone. We keep daily totals only. Those totals hold no IP address, no ID and nothing else about you, so we can’t tell who
            visited or follow anyone from page to page.
          </p>

          <h2>If you sign in with Google</h2>
          <p>
            Google sends us your name, email address, profile picture and an ID number for your Google account. We keep the
            email address and the ID number so we know it’s you next time. We put your name in the sign-up form, where you can
            change it. We don’t save the picture.
          </p>
          <p>
            We use this only to sign you in and set up your profile. We never see your Google password, and we can’t open your
            Gmail, contacts, calendar or files. You can disconnect us in{' '}
            <a href="https://myaccount.google.com/connections">your Google account</a> at any time.
          </p>

          <h2>Who can see what</h2>
          <p>
            Members are people who have signed in and verified their email address. We also look at every new coach
            before they can see players’ details or message them. Coaches who joined before we started that, in December 2026,
            were let in without it.
          </p>
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Anyone</th>
                <th>Members also see</th>
              </tr>
            </thead>
            <tbody>
              {VISIBLE.map((row) => (
                <tr key={row.what}>
                  <th scope="row">{row.what}</th>
                  <td>{row.anyone}</td>
                  <td>{row.members}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            The email address you sign in with isn’t shown to other members, and neither is whether you look for boys or girls teams
            or what your tryout emails are about. Only the two people in a conversation can open its messages on the site. Search engines can show anything in the first column.
          </p>
          <p>
            The people who run the site can see every account: its email address, the children on it, when and how it was made, when it was last
            used, what’s on the profile, what its tryout emails are about, what it posted and joined, and how many messages it sent. They use it to help members
            and keep the site safe, and can delete an account. Those pages don’t show what messages say or who they went to. If someone reports you, we see who it was, what they wrote and whether it came from a conversation, but still not the conversation.
          </p>
          <p>
            To hide your profile, edit it and turn off “Show my profile in the directory”.
          </p>

          <h2>Players under 18</h2>
          <p>
            Many players here are kids, so visitors never see a player’s last name, photo, team or contact details. If you’re
            under 18, use a parent’s or guardian’s contact details on your profile.
          </p>
          <p>
            If a player is under 13, a parent or guardian has to sign them up, by choosing “Parent” on the{' '}
            <Link href="/auth/signup?role=parent">sign-up page</Link>. We ask players for their birth date, and if they’re
            under 13 we keep nothing they typed and ask for a parent instead. Only the parent signs in. They fill in the child’s profile,
            read and answer the child’s messages, and say which games the child is in. Members see that a parent runs the profile,
            but not who the parent is unless they add their contact details.
          </p>
          <p>
            Parents can see, change or remove a child’s information at any time in <Link href="/profile/account">their account</Link>.
            If your child made a profile without you, write to {email} and we’ll show it to you, change it or delete it.
          </p>

          <h2>Companies that help us</h2>
          <p>These companies handle information for us so the site can work:</p>
          <ul>
            <li>Vercel runs the website. Its records can include your IP address and browser.</li>
            <li>Our database provider stores accounts, profiles, posts and messages.</li>
            <li>Cloudinary stores the clips you upload.</li>
            <li>
              Resend delivers our emails, including what a tryout email is about, and what you write in the contact form. We also
              email ourselves when a new coach needs checking, with their name, club, region and email address, and when someone is
              reported, with who and why. What you wrote in a report isn’t in that email.
            </li>
          </ul>
          <p>
            Videos from sites like YouTube load only after you press play. That site’s own privacy policy covers what happens
            then. We may also share information if the law requires it or someone’s safety is at risk.
          </p>

          <h2>Cookies</h2>
          <p>
            We use cookies to keep you signed in and to protect the sign-in form. Your browser also remembers
            whether you’re a player or a coach, and your photo and initials, so the right menu shows at once. If you’re a parent,
            a cookie remembers which of your children you had open. If someone under 13 tries to sign up, a cookie remembers
            for a day that a parent has to do it. Counting visits uses no cookies. We don’t use
            advertising or tracking cookies.
          </p>

          <h2>Deleting your information</h2>
          <p>
            We keep your information for as long as you have an account. To delete it, open{' '}
            <Link href="/profile/account">your account</Link> and choose “Delete account”. Your profile, posts, games and messages are
            removed from the site right away and can’t be brought back. For a parent, that includes every child’s profile.
          </p>
          <p>
            Photo and video files you uploaded can stay in storage after that. Write to {email} and we’ll delete them too.
          </p>

          <h2>Changes and questions</h2>
          <p>
            If we change this page, we’ll change the date at the top. We’ll ask you before using your Google information in a
            new way. The rules for using the site are in our <Link href="/terms">terms and conditions</Link>. For anything else,
            write to {email}.
          </p>
        </article>
      </div>
    </>
  );
}
