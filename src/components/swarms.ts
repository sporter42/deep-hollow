import type { GameState, RoomId } from '../game';

/** Only the player can disturb a swarm, so a disturbed swarm's location is known to them. */
export function hasDisturbedSwarm(game: GameState, room: RoomId): boolean {
  return game.hazards.swarms.some((swarm) => swarm.room === room && swarm.disturbed);
}
