/**
 * A coach's record is kept as text, one season to a line: "2026/27: 12-3-2, 2nd in ECNL Southwest".
 * Older profiles hold a bare "12-3-2" or a few words, and both still read correctly.
 */
export type Season = { season: string; won: string; lost: string; tied: string; note: string };

export const MAX_SEASONS = 10;
export const blankSeason = (season = ''): Season => ({ season, won: '', lost: '', tied: '', note: '' });

const LINE = /^(?:(\d{4}\/\d{2}):\s*)?(?:(\d{1,3})\s*-\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?(?:,\s*|\s+|$))?(.*)$/;

export function parseRecord(text?: string | null): Season[] {
  return (text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_SEASONS)
    .map((line) => {
      const [, season = '', won = '', lost = '', tied = '', note = ''] = line.match(LINE) ?? [];
      return { season, won, lost, tied: won && !tied ? '0' : tied, note: note.trim().slice(0, 80) };
    });
}

export const score = ({ won, lost, tied }: Season) =>
  won || lost || tied ? [won, lost, tied].map((n) => Number(n) || 0).join('-') : '';

export function formatRecord(seasons: Season[]): string {
  return seasons
    .map((s) => {
      const result = [score(s), s.note.replace(/\s+/g, ' ').trim()].filter(Boolean).join(', ');
      return result && s.season ? `${s.season}: ${result}` : result;
    })
    .filter(Boolean)
    .join('\n');
}

/** The newest result with numbers in it, for places with room for a few words. */
export function latestRecord(text?: string | null): string | null {
  const latest = parseRecord(text).find((s) => score(s));
  return latest ? `${score(latest)}${latest.season ? ` in ${latest.season}` : ''}` : null;
}

/** "2026/27", newest first. A season turns over in August. */
export function seasonNames(now = new Date(), count = 12): string[] {
  const first = now.getFullYear() - (now.getMonth() < 7 ? 1 : 0);
  return Array.from({ length: count }, (_, i) => `${first - i}/${String((first - i + 1) % 100).padStart(2, '0')}`);
}
