'use client';

import { useState } from 'react';
import { TextArea, TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import SubmitButton from '@/components/SubmitButton';
import { formValues, sendJson } from '@/lib/submit';

export default function ContactForm() {
  const [status, setStatus] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus(null);
    setBusy(true);
    try {
      await sendJson('/api/contact', 'POST', formValues(form));
      form.reset();
      setStatus({ tone: 'success', text: 'Message sent. We’ll reply by email.' });
    } catch (err) {
      setStatus({ tone: 'error', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form method="post" onSubmit={submit} className=" space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Your name" name="name" autoComplete="name" maxLength={100} required />
        <TextField label="Your email" name="email" type="email" autoComplete="email" maxLength={200} required />
      </div>
      <TextField label="Subject" name="subject" maxLength={150} required />
      <TextArea label="Message" name="message" rows={7} maxLength={5000} required />
      {status && <Notice tone={status.tone}>{status.text}</Notice>}
      <SubmitButton busy={busy} busyLabel="Sending" className="btn-primary">Send message</SubmitButton>
    </form>
  );
}
