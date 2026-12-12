import { passageFrom, roomIds } from './cave';
import { pick, type Rng } from './random';
import { senseSurroundings } from './senses';
import type { Direction, GameEvent, GameState, Hazards, RoomId } from './types';

/** Walks through the passage leaving the player's chamber in `direction`, remembering the way. */
export function travel(state: GameState, direction: Direction, rng: Rng): GameState {
  assertPlaying(state);
  const route = passageFrom(state.cave, state.player, direction);
  if (!route) {
    throw new Error(`There is no passage ${direction} of room ${state.player}`);
  }
  const { traversedPassages } = state;
  const walked = traversedPassages.includes(route.passage.id)
    ? state
    : { ...state, traversedPassages: [...traversedPassages, route.passage.id] };
  return enterRoom(walked, route.destination, rng);
}

/** Moves the player into `room` and resolves whatever is waiting there. */
export function enterRoom(state: GameState, room: RoomId, rng: Rng): GameState {
  const arrived = withEvents({ ...state, player: room }, { type: 'entered', room });
  const { hazards } = arrived;
  const swarm = hazards.swarms.find((candidate) => candidate.room === room);

  if (hazards.lurker === room) {
    return lose(arrived, { type: 'caughtByLurker' });
  }
  if (hazards.chasms.includes(room)) {
    return lose(arrived, { type: 'fellIntoChasm' });
  }
  if (swarm?.disturbed) {
    return carryOffBySwarm(arrived, room, rng);
  }
  const settled = swarm ? disturbSwarm(arrived, room) : arrived;
  return recordSenses(settled);
}

/**
 * Looses an arrow down the passage leaving the player's chamber in `direction`. It cannot
 * be steered: it follows the passage into the next chamber and stops there. A hit wins;
 * a miss wakes the Lurker, which hunts the player down and ends the game.
 */
export function shoot(state: GameState, direction: Direction): GameState {
  assertPlaying(state);
  if (state.arrows <= 0) {
    throw new Error('There are no arrows left to shoot');
  }
  const route = passageFrom(state.cave, state.player, direction);
  if (!route) {
    throw new Error(`There is no passage ${direction} of room ${state.player} to shoot down`);
  }

  const flown = withEvents({ ...state, arrows: state.arrows - 1 }, { type: 'arrowFlew', room: route.destination });
  if (route.destination === state.hazards.lurker) {
    return { ...withEvents(flown, { type: 'arrowHitLurker' }), status: 'won' };
  }

  // The Lurker's chamber is left as it was, so the revealed map shows where it lay in wait.
  const woken = withEvents(flown, { type: 'arrowMissed' }, { type: 'lurkerWoke' });
  return lose(woken, { type: 'caughtByLurker' });
}

function disturbSwarm(state: GameState, swarmRoom: RoomId): GameState {
  const swarms = state.hazards.swarms.map((swarm) => (swarm.room === swarmRoom ? { ...swarm, disturbed: true } : swarm));
  return withEvents(withHazards(state, { ...state.hazards, swarms }), { type: 'swarmDisturbed' });
}

/** The swarm drops the player somewhere random, then settles, dormant again, in a new vacant chamber. */
function carryOffBySwarm(state: GameState, swarmRoom: RoomId, rng: Rng): GameState {
  const { hazards, cave } = state;
  const otherRooms = roomIds(cave).filter((room) => room !== swarmRoom);
  const dropOff = pick(rng, otherRooms);

  const vacantRooms = otherRooms.filter((room) => room !== dropOff && !isOccupiedByHazard(hazards, room));
  const newHome = vacantRooms.length > 0 ? pick(rng, vacantRooms) : swarmRoom;
  const swarms = hazards.swarms.map((swarm) =>
    swarm.room === swarmRoom ? { room: newHome, disturbed: false } : swarm,
  );

  const carried = withEvents(withHazards(state, { ...hazards, swarms }), { type: 'carriedBySwarm', to: dropOff });
  return enterRoom(carried, dropOff, rng);
}

function recordSenses(state: GameState): GameState {
  const senses = senseSurroundings(state.cave, state.hazards, state.player, state.config.stenchRange);
  const withDiscovery: GameState = {
    ...state,
    discoveries: { ...state.discoveries, [state.player]: senses },
  };
  return withEvents(withDiscovery, ...senses.map((sense): GameEvent => ({ type: 'sensed', sense })));
}

function isOccupiedByHazard(hazards: Hazards, room: RoomId): boolean {
  return (
    hazards.lurker === room || hazards.chasms.includes(room) || hazards.swarms.some((swarm) => swarm.room === room)
  );
}

function lose(state: GameState, cause: GameEvent): GameState {
  return { ...withEvents(state, cause), status: 'lost' };
}

function withEvents(state: GameState, ...events: GameEvent[]): GameState {
  return events.length === 0 ? state : { ...state, log: [...state.log, ...events] };
}

function withHazards(state: GameState, hazards: Hazards): GameState {
  return { ...state, hazards };
}

function assertPlaying(state: GameState): void {
  if (state.status !== 'playing') {
    throw new Error('The game is over');
  }
}
