import type { PhotoId } from './photos';

/** What a member has done around the site that stickers go by. The rest comes from the game. */
export type Done = {
  profile: boolean;
  region: { name: string; photo: PhotoId } | null;
  /** A pickup game they host or joined, or for a coach a spot or scrimmage they posted. */
  game: boolean;
  tournament: boolean;
};

type Score = { career: number; best: number; longest: number };

export type Sticker = {
  id: string;
  name: string;
  /** How to get it, shown in its empty place. */
  how: string;
  photo: PhotoId;
  /** Where to go for it. Without one it's won in the game at the top of the page. */
  href?: string;
  got: boolean;
};

/** The album, in order. Everyone gets the same ten places. */
export function stickers(done: Done, score: Score, isCoach: boolean): Sticker[] {
  return [
    { id: 'first', name: 'First goal', how: 'Score past the bear', photo: 'ball', got: score.career >= 1 },
    { id: 'hat', name: 'Hat trick', how: 'Score 3 in a row', photo: 'net', got: score.best >= 3 },
    { id: 'three', name: 'Three days running', how: 'Score your five 3 days in a row', photo: 'cleats', got: score.longest >= 3 },
    { id: 'ten', name: 'Unstoppable', how: 'Score 10 in a row', photo: 'hero', got: score.best >= 10 },
    { id: 'week', name: 'Full week', how: 'Score your five 7 days in a row', photo: 'drone', got: score.longest >= 7 },
    { id: 'hundred', name: 'One hundred', how: 'Score 100 goals in all', photo: 'lineup', got: score.career >= 100 },
    {
      id: 'home',
      name: done.region?.name ?? 'Home ground',
      how: 'Put your region on your profile',
      photo: done.region?.photo ?? 'field',
      href: '/profile',
      got: !!done.region,
    },
    { id: 'roster', name: 'On the roster', how: 'Fill in your whole profile', photo: 'sit', href: '/profile', got: done.profile },
    isCoach
      ? { id: 'game', name: 'Open spot', how: 'Post a tryout, guest spot or scrimmage', photo: 'corner', href: '/posts/create', got: done.game }
      : { id: 'game', name: 'Game on', how: 'Join or post a pickup game', photo: 'corner', href: '/pickup', got: done.game },
    { id: 'cup', name: 'Cup run', how: 'Say you’re going to a tournament', photo: 'field', href: '/tournaments', got: done.tournament },
  ];
}
