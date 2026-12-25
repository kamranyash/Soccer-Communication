import type { Metadata } from 'next';
import Link from 'next/link';
import { DateTile, POST_LIST, PostType } from '@/components/cards';
import { GameRow, OwnScrimmageRow } from '@/components/game-cards';
import { TournamentRow } from '@/components/lists/TournamentsList';
import { isPast } from '@/lib/format';
import { listOwnGames, listOwnScrimmages } from '@/lib/games';
import { listMyPosts } from '@/lib/queries';
import { requireUser } from '@/lib/session';
import { listOwnTournaments } from '@/lib/tournaments';
import DeletePostButton from './DeletePostButton';

export const metadata: Metadata = { title: 'Your posts and games', robots: { index: false } };

function Group({
  title,
  empty,
  href,
  action,
  children,
}: {
  title: string;
  empty: string;
  href: string;
  action: string;
  children: React.ReactNode[];
}) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4">
        <h2 className="text-heading">{title}</h2>
        <Link href={href} className="link">
          {action}
        </Link>
      </div>
      {children.length > 0 ? (
        <ul className={POST_LIST}>{children}</ul>
      ) : (
        <p className="border-t border-socal-line pt-4 text-socal-slate">{empty}</p>
      )}
    </section>
  );
}

export default async function MyPostsPage() {
  const user = await requireUser('/profile/posts');
  const isCoach = user.role === 'COACH';
  const whom = user.children?.find((c) => c.id === user.id)?.name;
  const [posts, scrimmages, games, tournaments] = await Promise.all([
    isCoach ? listMyPosts(user.id) : [],
    isCoach ? listOwnScrimmages(user.id) : [],
    listOwnGames(user.id),
    listOwnTournaments(user.id),
  ]);

  return (
    <div className="space-y-12">
      {isCoach && (
        <Group
          title="Tryouts and guest spots"
          href="/posts/create"
          action="Post an open spot"
          empty="Nothing posted yet. Add a tryout date or a guest spot you need filled and it goes live right away."
        >
          {posts.map((post) => {
            const state = post.status !== 'active' ? 'Hidden' : isPast(post.date) ? 'Date passed' : 'Live';
            return (
              <li key={post.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
                  <DateTile date={post.date} />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-3">
                      <PostType type={post.type} />
                      <span className="font-semibold text-socal-slate">{state}</span>
                    </p>
                    <h3 className="mt-2 text-subheading [overflow-wrap:anywhere]">
                      <Link href={`/posts/${post.id}`} className="hover:text-socal-blue">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-socal-slate">{post.region}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link href={`/posts/${post.id}/edit`} className="btn-outline" aria-label={`Edit ${post.title}`}>
                    Edit
                  </Link>
                  <DeletePostButton id={post.id} title={post.title} />
                </div>
              </li>
            );
          })}
        </Group>
      )}
      {isCoach && (
        <Group
          title="Scrimmages"
          href="/scrimmages/create"
          action="Post a scrimmage"
          empty="None yet. Ones you post, ask to play or confirm show up here."
        >
          {scrimmages.map((s) => (
            <li key={s.id}>
              <OwnScrimmageRow scrimmage={s} coachId={user.id} />
            </li>
          ))}
        </Group>
      )}
      <Group
        title="Tournaments"
        href="/tournaments"
        action="See tournaments"
        empty={
          isCoach
            ? 'None yet. Open a tournament and press “My team is going”, and players who can guest will find you.'
            : `None yet. Open a tournament and press “${whom ? `${whom} can guest play` : 'I can guest play'}”, and coaches going will see ${whom ? 'the profile' : 'you'}.`
        }
      >
        {tournaments.map((t) => (
          <li key={t.id}>
            <TournamentRow tournament={t} as="h3" />
          </li>
        ))}
      </Group>
      <Group title="Pickup games" href="/pickup" action="See pickup games" empty="None yet. Games you post or join show up here.">
        {games.map((game) => (
          <li key={game.id}>
            <GameRow game={game} viewerId={user.id} as="h3" />
          </li>
        ))}
      </Group>
    </div>
  );
}
