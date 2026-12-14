import { generateCave, roomIds } from './cave';
import { DEFAULT_CONFIG, type GameConfig } from './config';
import { shuffle, type Rng } from './random';
import type { Cave, GameState, RoomId } from './types';
import { enterRoom } from './rules';
import { senseSurroundings } from './senses';
import { canWinWithoutGuessing } from './solver';

/**
 * How many caves to build, at most, looking for a game that meets the difficulty's promises.
 * Each cave gets several tries at placing the hazards first, so this is never reached in practice.
 */
const MAX_CAVES = 50;
/**
 * How many ways to place the hazards in one cave before building another. Placing them is
 * far cheaper than building a cave, and it is usually where the hazards land, not the cave's
 * shape, that decides whether a game can be won without guessing.
 */
const DEALS_PER_CAVE = 20;

export function createGame(rng: Rng, config: GameConfig = DEFAULT_CONFIG): GameState {
  for (let attempt = 0; attempt < MAX_CAVES; attempt++) {
    const cave = generateCave(config, config, rng);
    for (let deal = 0; deal < DEALS_PER_CAVE; deal++) {
      const game = dealGame(cave, rng, config);
      if (game && (!config.isWinnableWithoutGuessing || canWinWithoutGuessing(game))) return game;
    }
  }
  return dealGame(generateCave(config, config, rng), rng, { ...config, startsQuiet: false }) as GameState;
}

/** Places the hazards and the player in `cave`, or returns null if no chamber suits the player's start. */
function dealGame(cave: Cave, rng: Rng, config: GameConfig): GameState | null {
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
