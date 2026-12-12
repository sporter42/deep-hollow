import { neighborsOf, roomsWithin } from './cave';
import type { Cave, Hazards, RoomId, Sense } from './types';

/**
 * The warnings a player perceives from `room`: the Lurker's stench carries up to
 * `stenchRange` passages, a chasm's draft only from the next chamber. Moth swarms give no warning.
 */
export function senseSurroundings(cave: Cave, hazards: Hazards, room: RoomId, stenchRange: number): Sense[] {
  const adjacent = neighborsOf(cave, room);

  const senses: Sense[] = [];
  if (roomsWithin(cave, room, stenchRange).has(hazards.lurker)) senses.push('stench');
  if (hazards.chasms.some((chasm) => adjacent.includes(chasm))) senses.push('draft');
  return senses;
}
