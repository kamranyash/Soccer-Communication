'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';
import ChildFields, { type ChildAnswers } from '@/components/ChildFields';
import Face from '@/components/Face';
import Notice from '@/components/Notice';
import SubmitButton from '@/components/SubmitButton';
import VerifyNotice from '@/components/VerifyNotice';
import { formValues, sendJson } from '@/lib/submit';

export default function AddChildForm({ next, verified, region, first }: { next: string; verified: boolean; region: string; first: boolean }) {
  const [answers, setAnswers] = useState<ChildAnswers>({ child: '', ageGroup: '', gender: '', position: '', region });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/children', 'POST', formValues(e.currentTarget));
      // A full load, so everything on the page is about the new child.
      window.location.assign(next);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title={first ? 'Add your child' : 'Add a child'}
      intro="They get their own profile, games and messages. You keep one sign-in."
      line="One sign-in for all your players."
      face={<Face isCoach={false} region={answers.region} position={answers.position} className="h-full w-full" />}
    >
      {verified ? (
        <form method="post" onSubmit={submit} className="space-y-5">
          {error && <Notice tone="error">{error}</Notice>}
          <ChildFields value={answers} onChange={(changes) => setAnswers({ ...answers, ...changes })} />
          <SubmitButton busy={busy} busyLabel="Adding">
            {answers.child.trim() ? `Add ${answers.child.trim()}` : 'Add child'}
          </SubmitButton>
          <p className="text-center">
            <Link href={first ? '/' : '/profile'} className="link">
              Not now
            </Link>
          </p>
        </form>
      ) : (
        <VerifyNotice>Verify your email first, then you can add a child.</VerifyNotice>
      )}
    </AuthCard>
  );
}
