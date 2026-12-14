export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameConfig {
  readonly columns: number;
  readonly rows: number;
  /** Chance that any given cell holds passages rather than a chamber. */
  readonly passageCellRatio: number;
  /**
   * How readily a bend carries on through another passage cell instead of ending in a
   * chamber. Each extra turn is this much rarer again, so long passages stay occasional.
   */
  readonly bendChainChance: number;
  readonly chasmCount: number;
  readonly swarmCount: number;
  readonly startingArrows: number;
  /** How many passages away the Lurker's stench can be smelled. */
  readonly stenchRange: number;
  /** Only deal games that can be won without guessing (see `canWinWithoutGuessing`). */
  readonly isWinnableWithoutGuessing?: boolean;
}

export interface DifficultyPreset {
  readonly label: string;
  readonly swarmCount: number;
  readonly isWinnableWithoutGuessing: boolean;
}

export const DIFFICULTY_LEVELS: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTIES: Readonly<Record<Difficulty, DifficultyPreset>> = {
  easy: {
    label: 'Easy',
    swarmCount: 1,
    isWinnableWithoutGuessing: true,
  },
  medium: {
    label: 'Medium',
    swarmCount: 3,
    isWinnableWithoutGuessing: false,
  },
  hard: {
    label: 'Hard',
    swarmCount: 5,
    isWinnableWithoutGuessing: false,
  },
};

const BASE_CONFIG: Omit<GameConfig, 'swarmCount' | 'isWinnableWithoutGuessing'> = {
  columns: 10,
  rows: 8,
  passageCellRatio: 0.55,
  bendChainChance: 0.3,
  chasmCount: 3,
  startingArrows: 1,
  stenchRange: 2,
};

export function configFor(difficulty: Difficulty): GameConfig {
  const { swarmCount, isWinnableWithoutGuessing } = DIFFICULTIES[difficulty];
  return { ...BASE_CONFIG, swarmCount, isWinnableWithoutGuessing };
}

export const DEFAULT_CONFIG: GameConfig = configFor('medium');
