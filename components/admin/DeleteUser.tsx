'use client';

import { useRouter } from 'next/navigation';
import ConfirmDelete from '@/components/ConfirmDelete';
import { sendJson } from '@/lib/submit';

export default function DeleteUser({ id, email }: { id: string; email: string }) {
  const router = useRouter();
  return (
    <ConfirmDelete
      text={`Removes the profile, photo, posts, games and messages of ${email} for good, and signs them out everywhere. People they wrote to lose those messages too. They could still sign up again with the same email.`}
      remove={async () => {
        await sendJson(`/api/admin/users/${id}`, 'DELETE');
        router.replace('/admin/users?deleted=1');
        router.refresh();
      }}
    />
  );
}
