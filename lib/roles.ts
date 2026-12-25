/** What someone can sign up as. */
export type Role = 'PLAYER' | 'PARENT' | 'COACH';

/** Reads ?role= out of an address. */
export const roleFrom = (value: unknown): Role => (value === 'coach' ? 'COACH' : value === 'parent' ? 'PARENT' : 'PLAYER');
