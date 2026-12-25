import Link from 'next/link';
import Face from '@/components/Face';
import type { Signup } from '@/lib/admin';
import { formatDay, formatStamp, formatTime, fullName, joinParts } from '@/lib/format';
import { positionText } from '@/lib/options';
import { plural } from './DayChart';

const ROLES = { PLAYER: 'Player', COACH: 'Coach', VISITOR: 'Hasn’t picked player or coach' };

function did({ coachProfile: coach, _count: n }: Signup) {
  const list = [
    [coach?._count.posts, 'tryout or guest spot', 'tryouts and guest spots'],
    [coach?._count.scrimmages, 'scrimmage', 'scrimmages'],
    [n.tournaments, 'tournament', 'tournaments'],
    [n.hostedGames, 'pickup game', 'pickup games'],
  ] as const;
  const posted = list.filter(([count]) => count).map(([count, one, many]) => `${count} ${count === 1 ? one : many}`);
  const joined = [n.joinedGames && plural(n.joinedGames, 'pickup game'), n.tournamentEntries && plural(n.tournamentEntries, 'tournament')];
  return { posted: posted.join(', '), joined: joined.filter(Boolean).join(', '), sent: n.sentMessages };
}

/** One account. Folded, it says who they are; opened, everything they gave us. */
export default function SignupRow({ user }: { user: Signup }) {
  const { coachProfile: coach, playerProfile: player } = user;
  const profile = coach ?? player;
  const position = positionText(player?.position);
  const about = coach
    ? joinParts(coach.club, coach.teamName, coach.region)
    : joinParts(player?.ageGroup, position?.split(',')[0], player?.region);
  const { posted, joined, sent } = did(user);
  const mail = (address: string) => (
    <a href={`mailto:${address}`} className="link [overflow-wrap:anywhere]">
      {address}
    </a>
  );

  const facts: [string, React.ReactNode][] = [
    ['Sign-in email', mail(user.email)],
    ['Email verified', user.emailVerified ? formatStamp(user.emailVerified) : 'No'],
    ['Signed up', formatStamp(user.createdAt)],
    ['Signs in with', user.accounts.length ? 'Google' : 'Email and password'],
    ['Region', profile?.region],
    ['Age group', player?.ageGroup],
    ['Position', position],
    ['Club', coach?.club],
    ['Team', coach?.teamName ?? player?.team],
    ['Level', profile?.level],
    ['Record', coach?.record],
    ['Contact email', profile?.contactEmail && mail(profile.contactEmail)],
    ['Contact phone', profile?.contactPhone],
    ['In the directory', profile && (!profile.isPublic ? 'No, they hid it' : user.emailVerified ? 'Yes' : 'Not until they verify their email')],
    ['Posted', posted],
    ['Joined', joined],
    ['Messages sent', sent ? sent.toLocaleString('en-US') : null],
  ];

  return (
    <li>
      <details className="group">
        <summary className="-mx-3 flex cursor-pointer list-none items-start gap-4 rounded-lg px-3 py-4 hover:bg-socal-mist [&::-webkit-details-marker]:hidden">
          <Face
            photoUrl={profile?.photoUrl}
            isCoach={user.role === 'COACH'}
            name={coach?.club}
            region={profile?.region}
            position={player?.position}
            className="h-12 w-12"
          />
          <span className="grid min-w-0 flex-1 gap-x-6 gap-y-0.5 leading-snug lg:grid-cols-[1.2fr_1.2fr_auto]">
            <span className="min-w-0">
              <span className="block text-lg font-bold leading-snug [overflow-wrap:anywhere]">{fullName(profile, 'No name yet')}</span>
              <span className="block text-socal-slate [overflow-wrap:anywhere]">{user.email}</span>
            </span>
            <span className="min-w-0">
              <span className="font-semibold lg:block">{ROLES[user.role]}</span>
              {about.length > 0 && (
                <span className="text-socal-slate lg:block">
                  <span className="lg:hidden">, </span>
                  {about.join(', ')}
                </span>
              )}
            </span>
            <span className="text-socal-slate lg:w-52 lg:text-right">
              {formatDay(user.createdAt)}, {formatTime(user.createdAt)}
              {!user.emailVerified && <span className="block font-semibold text-socal-red">Email not verified</span>}
            </span>
          </span>
          <svg viewBox="0 0 20 20" className="mt-1.5 h-5 w-5 shrink-0 text-socal-slate group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </summary>
        <div className="pb-7 pt-3 sm:pl-16">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:gap-x-10 lg:grid-cols-3">
            {facts.map(
              ([label, value]) =>
                value && (
                  <div key={label} className={`min-w-0 ${/email$/.test(label) ? 'col-span-2 sm:col-span-1' : ''}`}>
                    <dt className="text-sm text-socal-slate">{label}</dt>
                    <dd className="leading-snug [overflow-wrap:anywhere]">{value}</dd>
                  </div>
                )
            )}
          </dl>
          {profile?.bio && (
            <>
              <h3 className="mt-5 text-sm text-socal-slate">About</h3>
              <p className="max-w-[65ch] whitespace-pre-line [overflow-wrap:anywhere]">{profile.bio}</p>
            </>
          )}
          {profile?.isPublic && user.emailVerified && (
            <Link href={`/${coach ? 'coaches' : 'players'}/${user.id}`} prefetch={false} className="btn-outline mt-6">
              Open their profile
            </Link>
          )}
        </div>
      </details>
    </li>
  );
}
