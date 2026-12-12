import { generateCave, roomIds } from './cave';
import { DEFAULT_CONFIG, type GameConfig } from './config';
import { shuffle, type Rng } from './random';
import type { GameState, RoomId } from './types';
import { enterRoom } from './rules';

export function createGame(rng: Rng, config: GameConfig = DEFAULT_CONFIG): GameState {
  const cave = generateCave(config, config, rng);
  const [player, lurker, ...rest] = shuffle(rng, roomIds(cave)) as [RoomId, RoomId, ...RoomId[]];
  const chasms = rest.slice(0, config.chasmCount);
  const swarms = rest
    .slice(config.chasmCount, config.chasmCount + config.swarmCount)
    .map((room) => ({ room, disturbed: false }));

  const initial: GameState = {
    config,
    cave,
    hazards: { lurker, chasms, swarms },
    player,
    arrows: config.startingArrows,
    status: 'playing',
    discoveries: {},
    traversedPassages: [],
    log: [],
  };

  return enterRoom(initial, player, rng);
}
