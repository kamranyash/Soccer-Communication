'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { childShown } from '@/lib/submit';
import { DAY_GOAL, type Play } from '@/lib/play-rules';

type Shot = { goal: boolean; run: number };
type Live = Play & {
  /** Everything they've ever scored. */
  career: number;
  /** Today counts as soon as it's finished. */
  streakNow: number;
  doneToday: boolean;
  /** Writes down a shot. `run` is how many went in since the last save. */
  record: (shot: Shot) => void;
};

const PlayContext = createContext<Live | null>(null);
export const usePlay = () => useContext(PlayContext)!;

const NONE = { goals: 0, saves: 0, best: 0 };

/** Keeps today's score for the whole page, and saves it a moment after each shot. */
export default function PlayProvider({ start, children }: { start: Play; children: React.ReactNode }) {
  const [scored, setScored] = useState(NONE);
  const unsaved = useRef(NONE);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = useCallback(function send(leaving = false) {
    clearTimeout(timer.current);
    const shots = unsaved.current;
    if (!shots.goals && !shots.saves) return;
    unsaved.current = NONE;
    fetch('/api/play', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...childShown() },
      body: JSON.stringify(shots),
      keepalive: true,
    })
      .then((res) => {
        // A server error might pass. Being signed out won't.
        if (res.status >= 500) throw new Error();
      })
      .catch(() => {
        const since = unsaved.current;
        unsaved.current = {
          goals: Math.min(50, since.goals + shots.goals),
          saves: Math.min(50, since.saves + shots.saves),
          best: Math.max(since.best, shots.best),
        };
        if (!leaving) timer.current = setTimeout(send, 8000);
      });
  }, []);

  useEffect(() => {
    const leave = () => document.visibilityState === 'hidden' && save(true);
    document.addEventListener('visibilitychange', leave);
    return () => {
      document.removeEventListener('visibilitychange', leave);
      save(true);
    };
  }, [save]);

  const record = useCallback(
    ({ goal, run }: Shot) => {
      const add = (s: typeof NONE) => ({ goals: s.goals + Number(goal), saves: s.saves + Number(!goal), best: Math.max(s.best, run) });
      setScored(add);
      unsaved.current = add(unsaved.current);
      clearTimeout(timer.current);
      timer.current = setTimeout(save, unsaved.current.goals + unsaved.current.saves >= 20 ? 0 : 900);
    },
    [save]
  );

  const live = useMemo<Live>(() => {
    const goals = start.goals + scored.goals;
    const doneToday = goals >= DAY_GOAL;
    const streakNow = start.streak + Number(doneToday);
    return {
      ...start,
      goals,
      saves: start.saves + scored.saves,
      best: Math.max(start.best, scored.best),
      career: start.before + goals,
      doneToday,
      streakNow,
      longest: Math.max(start.longest, streakNow),
      week: start.week.map((d) => (d.day === start.day ? { ...d, done: doneToday } : d)),
      record,
    };
  }, [start, scored, record]);

  return <PlayContext.Provider value={live}>{children}</PlayContext.Provider>;
}
