import { generateCave, roomIds } from './cave';
import { DEFAULT_CONFIG, type GameConfig } from './config';
import { shuffle, type Rng } from './random';
import type { GameState, RoomId } from './types';
import { enterRoom } from './rules';
import { senseSurroundings } from './senses';
import { canWinWithoutGuessing } from './solver';

/**
 * How many games to deal, at most, looking for one that meets the difficulty's promises.
 * About a third of easy games can be won without guessing, so this is never reached in practice.
 */
const MAX_DEALS = 200;

export function createGame(rng: Rng, config: GameConfig = DEFAULT_CONFIG): GameState {
  for (let deal = 0; deal < MAX_DEALS; deal++) {
    const game = dealGame(rng, config);
    if (game && (!config.isWinnableWithoutGuessing || canWinWithoutGuessing(game))) return game;
  }
  return dealGame(rng, { ...config, startsQuiet: false }) as GameState;
}

/** A new game, or null if the cave has no chamber to start in that suits `config`. */
function dealGame(rng: Rng, config: GameConfig): GameState | null {
  const cave = generateCave(config, config, rng);
  const [lurker, ...rest] = shuffle(rng, roomIds(cave)) as [RoomId, ...RoomId[]];
  const hazardCount = config.chasmCount + config.swarmCount;
  const chasms = rest.slice(0, config.chasmCount);
  const swarms = rest.slice(config.chasmCount, hazardCount).map((room) => ({ room, disturbed: false }));
  const hazards = { lurker, chasms, swarms };
  const player = rest
    .slice(hazardCount)
    .find((room) => !config.startsQuiet || senseSurroundings(cave, hazards, room, config.stenchRange).length === 0);
  if (player === undefined) return null;

  const initial: GameState = {
    config,
    cave,
    hazards,
    player,
    arrows: config.startingArrows,
    status: 'playing',
    discoveries: {},
    traversedPassages: [],
    log: [],
  };

  return enterRoom(initial, player, rng);
}
