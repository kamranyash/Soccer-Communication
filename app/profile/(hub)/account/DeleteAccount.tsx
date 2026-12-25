'use client';

import ConfirmDelete from '@/components/ConfirmDelete';
import { leave } from '@/hooks/useMe';
import { sendJson } from '@/lib/submit';

export default function DeleteAccount() {
  return (
    <ConfirmDelete
      text="Removes your profile, photo, posts, games and messages for good. To take a break instead, edit your profile and hide it from the directory."
      remove={async () => {
        await sendJson('/api/profile/delete', 'DELETE');
        await leave();
      }}
    />
  );
}
