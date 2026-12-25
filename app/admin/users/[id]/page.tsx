import Link from 'next/link';
import { notFound } from 'next/navigation';
import ActionButton from '@/components/ActionButton';
import AdminPage from '@/components/admin/AdminPage';
import AdminSwitch from '@/components/admin/AdminSwitch';
import DeleteUser from '@/components/admin/DeleteUser';
import { daysAgo, isWaiting, lastHere, Panel, PostedRows, reach, ReportRows, RoleChip, UserFace, userName, whenText } from '@/components/admin/parts';
import { adminMetadata, requireAdmin } from '@/lib/admin';
import { getMember, KINDS, listReports, postCount } from '@/lib/admin-data';
import { wantedText } from '@/lib/alert-email';
import { formatStamp, fullName } from '@/lib/format';
import { siteName } from '@/lib/links';
import { positionText } from '@/lib/options';
import { parseRecord, score } from '@/lib/record';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export const generateMetadata = adminMetadata('User');

/** Everything one person gave us and did here, apart from what their messages say. */
export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const member = await getMember((await params).id);
  if (!member) notFound();
  const { user, posted, joined } = member;
  const reports = await listReports({ about: user.id });
  const isMe = user.id === (await getSession())?.user?.accountId;
  const { coachProfile: coach, playerProfile: player } = user;
  const profile = coach ?? player;
  const seasons = parseRecord(coach?.record);
  const isListed = !!profile?.isPublic && !!user.emailVerified;

  const mail = (address: string) => (
    <a href={`mailto:${address}`} className="link">
      {address}
    </a>
  );
  // Only the parent signs in, so that's who was here.
  const { parent } = user;
  const visitor = parent ?? user;
  const email = reach(user);
  const stats = [
    { label: parent ? 'Parent last here' : 'Last here', value: lastHere(visitor), hint: visitor.lastSeenAt ? formatStamp(visitor.lastSeenAt) : 'We started keeping this on Dec 25' },
    { label: parent ? 'Added' : 'Joined', value: daysAgo(user.createdAt), hint: formatStamp(user.createdAt) },
    { label: 'Posts', value: postCount(user), hint: 'Tryouts, games and tournaments' },
    { label: 'Messages sent', value: user._count.sentMessages, hint: `In ${user._count.conversations} ${user._count.conversations === 1 ? 'conversation' : 'conversations'}` },
  ];
  // Gaps are shown too, so it's clear what they never filled in.
  const facts: [string, React.ReactNode][] = [
    [parent ? 'Parent’s email' : 'Sign-in email', mail(email)],
    ['Email verified', user.emailVerified ? formatStamp(user.emailVerified) : null],
    [parent ? 'Parent signs in with' : 'Signs in with', visitor.accounts.length ? 'Google' : 'Email and password'],
    ...(player
      ? ([
          ['Age group', player.ageGroup],
          ['Looking for', player.gender && `${player.gender} teams`],
          ['Position', positionText(player.position)],
          ['Team', player.team],
          ['Tryout emails', user.tryoutAlert ? wantedText(user.tryoutAlert) : 'Off'],
        ] as [string, React.ReactNode][])
      : []),
    ...(coach
      ? ([
          ['Club', coach.club],
          ['Team', coach.teamName],
        ] as [string, React.ReactNode][])
      : []),
    ...(profile
      ? ([
          ['Level', profile.level],
          ['Region', profile.region],
          ['Contact email', profile.contactEmail && mail(profile.contactEmail)],
          ['Contact phone', profile.contactPhone && <a href={`tel:${profile.contactPhone.replace(/[^+\d]/g, '')}`} className="link">{profile.contactPhone}</a>],
          ['Profile last changed', formatStamp(profile.updatedAt)],
        ] as [string, React.ReactNode][])
      : []),
  ];

  return (
    <AdminPage tab="/admin/users">
      <Link href="/admin/users" prefetch={false} className="link">
        All users
      </Link>
      <div className="mb-6 mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
        <UserFace user={user} className="h-16 w-16 sm:h-20 sm:w-20" />
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-heading [overflow-wrap:anywhere]">{userName(user)}</h2>
          <p className="leading-snug text-socal-slate [overflow-wrap:anywhere]">
            {parent ? (
              <>
                Added by a parent,{' '}
                <Link href={`/admin/users/${parent.id}`} prefetch={false} className="link">
                  {email}
                </Link>
              </>
            ) : (
              email
            )}
          </p>
          <p className="mt-2 flex flex-wrap gap-2">
            <RoleChip role={user.role} />
            {user.admin && <span className="chip bg-socal-night text-white">Admin</span>}
            {user.emailVerified ? (
              <span className="chip bg-[#E0F2E8] text-socal-turfdeep">Email verified</span>
            ) : (
              <span className="chip bg-[#FCE4E8] text-[#A3142D]">Email not verified</span>
            )}
            {isWaiting(user) && <span className="chip bg-[#FFF3C4] text-[#6B4C00]">Waiting for approval</span>}
            {profile && !profile.isPublic && <span className="chip bg-[#E3E7F0] text-socal-ink">Profile hidden</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${email}`} className="btn-primary">
            Email {parent ? 'their parent' : 'them'}
          </a>
          {isListed && (
            <Link href={`/${coach ? 'coaches' : 'players'}/${user.id}`} prefetch={false} className="btn-outline">
              Open profile
            </Link>
          )}
        </div>
      </div>

      <div className="space-y-4 sm:space-y-5">
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card flex flex-col p-4 sm:p-5">
              <dt className="text-[0.9375rem] font-semibold text-socal-slate">{s.label}</dt>
              <dd className="mt-1 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{s.value}</dd>
              <dd className="mt-1 text-sm leading-snug text-socal-slate">{s.hint}</dd>
            </div>
          ))}
        </dl>

        {coach && !user.admin && (
          <Panel title="Seeing and messaging players">
            <p className="mt-2 max-w-[60ch] text-socal-slate">
              {coach.approvedAt
                ? `Approved ${formatStamp(coach.approvedAt)}. This coach can see players’ last names, photos and contact details, and write to them.`
                : 'Waiting for you. Until you approve this coach, players’ last names, photos, contact details and messages stay hidden from them. Check with the club first if you don’t know them.'}
            </p>
            <div className="mt-4">
              <ActionButton
                url={`/api/admin/users/${user.id}/approval`}
                method={coach.approvedAt ? 'DELETE' : 'POST'}
                label={coach.approvedAt ? 'Take approval away' : 'Approve this coach'}
                busyLabel="Saving"
                className={coach.approvedAt ? 'btn-outline' : 'btn-primary'}
              />
            </div>
          </Panel>
        )}

        {reports.length > 0 && (
          <Panel title="Reports about them" flush>
            <ReportRows reports={reports} />
          </Panel>
        )}

        <Panel title="Details">
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
            {facts.map(([label, value], i) => (
              <div key={label + i} className={`min-w-0 ${/email$/.test(label) ? 'col-span-2 sm:col-span-1' : ''}`}>
                <dt className="text-sm text-socal-slate">{label}</dt>
                <dd className="leading-snug [overflow-wrap:anywhere]">{value || <span className="text-[#66738F]">Not filled in</span>}</dd>
              </div>
            ))}
          </dl>
          {user.role === 'VISITOR' && <p className="mt-4 border-t border-socal-line pt-4 text-socal-slate">They signed in with Google but never chose player, parent or coach, so there’s no profile.</p>}
          {profile?.bio && (
            <div className="mt-5 border-t border-socal-line pt-4">
              <h3 className="text-sm font-normal text-socal-slate">About</h3>
              <p className="max-w-[65ch] whitespace-pre-line [overflow-wrap:anywhere]">{profile.bio}</p>
            </div>
          )}
          {coach?.record && (
            <div className="mt-5 border-t border-socal-line pt-4">
              <h3 className="text-sm font-normal text-socal-slate">Record</h3>
              {seasons.length > 0 ? (
                <ul>
                  {seasons.map((s, i) => (
                    <li key={i}>{[s.season, score(s), s.note].filter(Boolean).join(', ')}</li>
                  ))}
                </ul>
              ) : (
                <p className="whitespace-pre-line [overflow-wrap:anywhere]">{coach.record}</p>
              )}
            </div>
          )}
          {!!profile?.media.length && (
            <div className="mt-5 border-t border-socal-line pt-4">
              <h3 className="text-sm font-normal text-socal-slate">Clips and links</h3>
              <ul className="mt-1 space-y-1">
                {profile.media.map((m) => (
                  <li key={m.id} className="[overflow-wrap:anywhere]">
                    <a href={m.url} target="_blank" rel="noreferrer" className="link">
                      {m.caption || (m.type === 'LINK' ? siteName(m.url) : 'Uploaded clip')}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>

        {user.role === 'PARENT' && (
          <Panel title="Their children">
            {user.children.length === 0 && <p className="mt-2 text-socal-slate">None right now.</p>}
            <ul className="mt-2 divide-y divide-socal-line">
              {user.children.map((c) => (
                <li key={c.id} className="py-3">
                  <Link href={`/admin/users/${c.id}`} prefetch={false} className="link font-bold [overflow-wrap:anywhere]">
                    {fullName(c.playerProfile, 'No name yet')}
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <Panel title="What they posted" flush={posted.length > 0}>
          {posted.length > 0 ? <PostedRows items={posted} kinds={KINDS} withPoster={false} /> : <p className="mt-2 text-socal-slate">Nothing yet.</p>}
        </Panel>

        <Panel title="What they joined">
          {joined.length === 0 && <p className="mt-2 text-socal-slate">Nothing yet.</p>}
          <ul className="mt-2 divide-y divide-socal-line">
            {joined.map((j) => (
              <li key={j.href} className="py-3 leading-snug sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-socal-slate">{j.kind}</span>
                  <Link href={j.href} prefetch={false} className="font-bold [overflow-wrap:anywhere] hover:text-socal-blue hover:underline">
                    {j.title}
                  </Link>
                </span>
                <span className="text-[0.9375rem] text-socal-slate">{whenText(j.when)}</span>
              </li>
            ))}
          </ul>
        </Panel>

        {!parent && !isMe && (
          <Panel title="Admin access">
            <div className="mt-2">
              <AdminSwitch id={user.id} email={email} isAdmin={!!user.admin} isVerified={!!user.emailVerified} />
            </div>
          </Panel>
        )}

        {!user.admin && (
          <Panel title={parent ? 'Delete this child’s profile' : 'Delete this account'}>
            <div className="mt-2">
              <DeleteUser
                id={user.id}
                text={
                  parent
                    ? `Removes ${userName(user)}’s profile, photo, games and messages for good. The parent keeps their account and can add this child again.`
                    : `Removes the profile, photo, posts, games and messages of ${email} for good, and signs them out everywhere.${user.children.length ? ' Their children’s profiles go too.' : ''} People they wrote to lose those messages too. They could still sign up again with the same email.`
                }
              />
            </div>
          </Panel>
        )}
      </div>
    </AdminPage>
  );
}
