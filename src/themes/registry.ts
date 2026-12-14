import { wumpus } from './wumpus';
import { creepyTown } from './creepyTown';
import { deepHollow } from './deepHollow';
import type { Theme } from './types';

/** Every theme, in the order Shift-T cycles through them. The first is the default. */
export const THEMES: readonly Theme[] = [deepHollow, creepyTown, wumpus];

export const DEFAULT_THEME: Theme = deepHollow;
