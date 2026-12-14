import { generateCave, roomIds } from './cave';
import { DEFAULT_CONFIG, type GameConfig } from './config';
import { shuffle, type Rng } from './random';
import type { GameState, RoomId } from './types';
import { enterRoom } from './rules';
import { canWinWithoutGuessing } from './solver';

/**
 * How many games to deal, at most, looking for one that can be won without guessing.
 * About a third of easy games qualify, so this is never reached in practice.
 */
const MAX_DEALS = 200;

export function createGame(rng: Rng, config: GameConfig = DEFAULT_CONFIG): GameState {
  let game = dealGame(rng, config);
  for (let deal = 1; config.isWinnableWithoutGuessing && deal < MAX_DEALS && !canWinWithoutGuessing(game); deal++) {
    game = dealGame(rng, config);
  }
  return game;
}

function dealGame(rng: Rng, config: GameConfig): GameState {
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
