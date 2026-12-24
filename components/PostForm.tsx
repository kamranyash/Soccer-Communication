'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SelectField, TextArea, TextField } from './Field';
import Notice from './Notice';
import { POST_TYPES, REGION_NAMES } from '@/lib/options';
import { formValues, sendJson } from '@/lib/submit';

export type PostFormValues = {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;
  location: string | null;
  region: string | null;
  needs: string | null;
  status: string;
};

export default function PostForm({ post, defaultRegion }: { post?: PostFormValues; defaultRegion?: string | null }) {
  const router = useRouter();
  const [type, setType] = useState(post?.type ?? 'TRYOUT');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const guest = type === 'GUEST_PLAYER';

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const values = formValues(e.currentTarget);
      if (post) {
        await sendJson(`/api/posts/${post.id}`, 'PUT', values);
        router.push('/posts/my-posts');
      } else {
        const { id } = await sendJson<{ id: string }>('/api/posts', 'POST', values);
        router.push(`/posts/${id}`);
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Type"
          name="type"
          options={POST_TYPES}
          value={type}
          onChange={(e) => setType(e.target.value)}
          wrapperClassName={post ? undefined : 'sm:col-span-2'}
        />
        {post && (
          <SelectField
            label="Status"
            name="status"
            options={[
              { value: 'active', label: 'Active, everyone can see it' },
              { value: 'inactive', label: 'Hidden, only you can see it' },
            ]}
            defaultValue={post.status}
          />
        )}
      </div>
      <TextField
        label="Title"
        name="title"
        required
        maxLength={140}
        defaultValue={post?.title}
        hint={
          guest
            ? 'Say the position and event, like "Left back for a U15 tournament"'
            : 'Say the age group and team, like "U14 girls ECRL tryout"'
        }
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Date and time"
          name="date"
          type="datetime-local"
          defaultValue={post?.date}
          hint="Pacific time. The post comes off the list after this passes."
        />
        <SelectField
          label="Region"
          name="region"
          required
          options={REGION_NAMES}
          placeholder="Choose a region"
          defaultValue={post?.region ?? defaultRegion ?? ''}
        />
      </div>
      <TextField
        label="Field and city"
        name="location"
        maxLength={200}
        defaultValue={post?.location ?? ''}
        hint="Players use this to judge the drive"
      />
      <TextArea label="Description" name="description" rows={6} maxLength={5000} required defaultValue={post?.description} />
      <TextArea
        label="What you need"
        name="needs"
        rows={3}
        maxLength={2000}
        defaultValue={post?.needs ?? ''}
        hint="Positions, birth years, player card, what to bring"
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {post ? (busy ? 'Saving' : 'Save changes') : busy ? 'Publishing' : 'Publish post'}
        </button>
        <Link href={post ? '/posts/my-posts' : '/posts'} className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
