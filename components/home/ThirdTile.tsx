'use client';

import Link from 'next/link';
import type { Done } from '@/lib/stickers';
import { useStickers } from './Album';

const TILE =
  'group flex h-full min-h-[11.5rem] flex-col justify-between gap-4 rounded-2xl bg-white p-5 text-socal-ink shadow-[0_0_0_1px_#DCE4F1,0_14px_30px_-18px_rgb(11_22_54/0.5)] transition-transform duration-200 hover:-translate-y-1';
const BIG = 'font-display text-[4.5rem] font-extrabold leading-[0.78] tracking-[-0.06em]';

function Bars({ done, of }: { done: number; of: number }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={`h-3 flex-1 rounded-sm ${i < done ? 'bg-socal-blue' : 'bg-socal-line'}`} />
      ))}
    </span>
  );
}

export function UnreadTile({ count, from }: { count: number; from: string }) {
  return (
    <Link href="/profile/messages" className={TILE}>
      <span className="flex items-end gap-3">
        <span className={`${BIG} text-socal-red`}>{count > 9 ? '9+' : count}</span>
        <span className="text-lg font-bold leading-tight">
          new {count === 1 ? 'message' : 'messages'}
        </span>
      </span>
      <span className="leading-snug">
        <span className="block font-medium">{from} wrote to you.</span>
        <span className="mt-1 block font-bold text-socal-blue group-hover:underline group-hover:underline-offset-4">Read it</span>
      </span>
    </Link>
  );
}

export function ProfileTile({ done, of, line, action }: { done: number; of: number; line: string; action: string }) {
  return (
    <Link href="/profile" className={TILE}>
      <span className="flex items-end gap-3">
        <span className={BIG}>{done}</span>
        <span className="text-lg font-bold leading-tight">
          of {of} on
          <br />
          your profile
        </span>
      </span>
      <Bars done={done} of={of} />
      <span className="leading-snug">
        <span className="font-medium">{line}</span>{' '}
        <span className="font-bold text-socal-blue group-hover:underline group-hover:underline-offset-4">{action}</span>
      </span>
    </Link>
  );
}

export function StickerTile({ done, isCoach }: { done: Done; isCoach: boolean }) {
  const all = useStickers(done, isCoach);
  const got = all.filter((s) => s.got).length;
  const next = all.find((s) => !s.got);
  return (
    <a href="#album" className={TILE}>
      <span className="flex items-end gap-3">
        <span key={got} className={`${BIG} pop`}>
          {got}
        </span>
        <span className="text-lg font-bold leading-tight">
          of {all.length}
          <br />
          stickers
        </span>
      </span>
      <Bars done={got} of={all.length} />
      <span className="font-medium leading-snug">{next ? `Next one: ${next.how.replace(/^./, (c) => c.toLowerCase())}.` : 'Your album is full.'}</span>
    </a>
  );
}
