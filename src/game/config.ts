export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameConfig {
  readonly columns: number;
  readonly rows: number;
  /** Chance that any given cell holds passages rather than a chamber. */
  readonly passageCellRatio: number;
  /**
   * How strongly the generator prefers short bends: each extra turn makes a bend this much
   * less likely to be tried early, so long passages stay occasional but are there when a
   * chamber needs one. 0 rules out bends of more than one turn.
   */
  readonly bendChainChance: number;
  readonly chasmCount: number;
  readonly swarmCount: number;
  readonly startingArrows: number;
  /** How many passages away the Lurker's stench can be smelled. */
  readonly stenchRange: number;
  /** Only deal games that can be won without guessing (see `canWinWithoutGuessing`). */
  readonly isWinnableWithoutGuessing?: boolean;
  /** Start the player in an ordinary chamber: no swarm, and nothing to smell or feel. */
  readonly startsQuiet?: boolean;
}

export interface DifficultyPreset {
  readonly label: string;
  readonly swarmCount: number;
  readonly isWinnableWithoutGuessing: boolean;
  readonly startsQuiet: boolean;
}

export const DIFFICULTY_LEVELS: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTIES: Readonly<Record<Difficulty, DifficultyPreset>> = {
  easy: {
    label: 'Easy',
    swarmCount: 1,
    isWinnableWithoutGuessing: true,
    startsQuiet: true,
  },
  medium: {
    label: 'Medium',
    swarmCount: 3,
    isWinnableWithoutGuessing: false,
    startsQuiet: true,
  },
  hard: {
    label: 'Hard',
    swarmCount: 5,
    isWinnableWithoutGuessing: false,
    startsQuiet: false,
  },
};

const BASE_CONFIG: Omit<GameConfig, 'swarmCount' | 'isWinnableWithoutGuessing' | 'startsQuiet'> = {
  columns: 10,
  rows: 8,
  passageCellRatio: 0.55,
  bendChainChance: 0.3,
  chasmCount: 3,
  startingArrows: 1,
  stenchRange: 2,
};

export function configFor(difficulty: Difficulty): GameConfig {
  const { swarmCount, isWinnableWithoutGuessing, startsQuiet } = DIFFICULTIES[difficulty];
  return { ...BASE_CONFIG, swarmCount, isWinnableWithoutGuessing, startsQuiet };
}

export const DEFAULT_CONFIG: GameConfig = configFor('medium');
