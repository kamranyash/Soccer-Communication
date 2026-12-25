import type { Metadata } from 'next';
import Link from 'next/link';
import ActionButton from '@/components/ActionButton';
import AuthCard from '@/components/AuthCard';
import { countAlerts, readStop, stopQuery } from '@/lib/alerts';

export const metadata: Metadata = { title: 'Tryout emails', robots: { index: false }, referrer: 'no-referrer' };

/** Where the link at the bottom of a tryout email goes. */
export default async function StopPage({ searchParams }: { searchParams: Promise<{ who?: string; key?: string }> }) {
  const asked = await searchParams;
  const accountId = readStop(asked.who, asked.key);
  const home = (label: string) => (
    <Link href="/home" className="btn-outline w-full">
      {label}
    </Link>
  );
  if (!accountId) {
    return (
      <AuthCard title="This link doesn’t work" intro="Part of it may be missing. You can also turn the emails off on your home page." line="Tryouts, as clubs post them.">
        {home('Go to my home page')}
      </AuthCard>
    );
  }
  if (!(await countAlerts(accountId))) {
    return (
      <AuthCard title="Tryout emails are off" intro="We won’t send you any more. Your account and profile stay as they are." line="Tryouts, as clubs post them.">
        {home('Go to my home page')}
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Stop tryout emails?" intro="This stops them for every player on your account." line="Tryouts, as clubs post them.">
      <div className="space-y-3">
        <ActionButton url={`/api/alerts/stop?${stopQuery(accountId)}`} label="Stop the emails" busyLabel="Stopping" />
        {home('Keep them')}
      </div>
    </AuthCard>
  );
}
