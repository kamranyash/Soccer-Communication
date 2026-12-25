import { handleSchedule } from '@vercel/schedules';
import { sendAlerts } from '@/lib/alerts';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/** Runs every afternoon, after the morning's tryout search. vercel.json has the time and keeps this off the internet. */
export const POST = handleSchedule(async () => {
  console.log('[alerts]', JSON.stringify(await sendAlerts()));
});
