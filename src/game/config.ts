export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameConfig {
  readonly columns: number;
  readonly rows: number;
  /** Chance that any given cell holds passages rather than a chamber. */
  readonly passageCellRatio: number;
  /**
   * Target ratio of connections (doors and bends) to chambers. A bare spanning tree
   * has just under 1; higher values add loops and alternative routes.
   */
  readonly passagesPerRoom: number;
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
}

export interface DifficultyPreset {
  readonly label: string;
  readonly description: string;
  readonly passagesPerRoom: number;
  readonly swarmCount: number;
}

export const DIFFICULTY_LEVELS: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTIES: Readonly<Record<Difficulty, DifficultyPreset>> = {
  easy: {
    label: 'Easy',
    description: 'An open warren with many loops, so there is usually a way around danger.',
    passagesPerRoom: 1.4,
    swarmCount: 1,
  },
  medium: {
    label: 'Medium',
    description: 'Winding tunnels with a few shortcuts.',
    passagesPerRoom: 1.2,
    swarmCount: 3,
  },
  hard: {
    label: 'Hard',
    description: 'A tight labyrinth of dead ends, swarming with moths.',
    passagesPerRoom: 1.05,
    swarmCount: 5,
  },
};

const BASE_CONFIG: Omit<GameConfig, 'passagesPerRoom' | 'swarmCount'> = {
  columns: 10,
  rows: 8,
  passageCellRatio: 0.35,
  bendChainChance: 0.3,
  chasmCount: 3,
  startingArrows: 1,
  stenchRange: 2,
};

export function configFor(difficulty: Difficulty): GameConfig {
  const { passagesPerRoom, swarmCount } = DIFFICULTIES[difficulty];
  return { ...BASE_CONFIG, passagesPerRoom, swarmCount };
}

export const DEFAULT_CONFIG: GameConfig = configFor('medium');
