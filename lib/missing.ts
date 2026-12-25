import type { OwnCoach, OwnPlayer } from './queries';

/** What someone hasn't filled in yet, in words. */
export function missingFrom(coach: OwnCoach | null, player: OwnPlayer | null): string[] {
  const profile = coach ?? player;
  if (!profile) return [];
  return [
    !profile.photoUrl && 'photo',
    !profile.firstName && 'name',
    coach && !coach.club && 'club',
    player && !player.position && 'position',
    player && !player.ageGroup && 'age group',
    !profile.level && 'level',
    !profile.region && 'region',
    player && !player.media.length && 'game footage',
  ].filter((part): part is string => !!part);
}
