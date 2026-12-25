import Link from 'next/link';
import Banner from './Banner';

/** What everyone but coaches sees in place of scrimmages. */
export default function CoachesOnly({ next, isPlayer }: { next: string; isPlayer: boolean }) {
  return (
    <>
      <Banner photo="drone" />
      <div className="page relative -mt-24 pb-12 sm:-mt-28 sm:pb-20">
        <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-card sm:p-10">
          <h1 className="text-title">Scrimmages are for coaches</h1>
          <p className="mt-4 text-lg text-socal-slate">
            {isPlayer
              ? 'Coaches set these up between their teams. Looking to play yourself? Try a pickup game.'
              : 'Club coaches in Southern California use this to find a team to play: post your age group, level and date, share an open field, or ask to play a team that already has one.'}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {isPlayer ? (
              <Link href="/pickup" className="btn-primary">
                Find a pickup game
              </Link>
            ) : (
              <>
                <Link href={`/auth/signin?next=${encodeURIComponent(next)}`} className="btn-primary">
                  Sign in as a coach
                </Link>
                <Link href="/auth/signup?role=coach" className="btn-outline">
                  Create a coach profile
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
