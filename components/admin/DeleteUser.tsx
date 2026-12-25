'use client';

import { useRouter } from 'next/navigation';
import ConfirmDelete from '@/components/ConfirmDelete';
import { sendJson } from '@/lib/submit';

export default function DeleteUser({ id, text }: { id: string; text: string }) {
  const router = useRouter();
  return (
    <ConfirmDelete
      text={text}
      remove={async () => {
        await sendJson(`/api/admin/users/${id}`, 'DELETE');
        router.replace('/admin/users?deleted=1');
        router.refresh();
      }}
    />
  );
}
