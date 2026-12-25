import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { safePath } from '@/lib/format';
import { getSession } from '@/lib/session';
import AddChildForm from './AddChildForm';

export const metadata: Metadata = { title: 'Add a child', robots: { index: false } };

/** For parents. Also where one with no children left ends up, since there's nobody to show. */
export default async function AddChildPage({ searchParams }: { searchParams: { next?: string } }) {
  const user = (await getSession())?.user;
  if (!user) redirect('/auth/signin?next=/profile/add-child');
  if (user.role === 'VISITOR') redirect('/auth/welcome?role=parent&next=/profile');
  if (!user.children) redirect('/profile');
  return (
    <AddChildForm
      next={safePath(typeof searchParams.next === 'string' ? searchParams.next : null, '/profile')}
      verified={!!user.emailVerified}
      // Most brothers and sisters play in the same area.
      region={user.children.find((c) => c.id === user.id)?.region ?? ''}
      first={user.children.length === 0}
    />
  );
}
