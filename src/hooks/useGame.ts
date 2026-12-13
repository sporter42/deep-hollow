import { useEffect, useState } from 'react';
import {
  configFor,
  createGame,
  defaultRng,
  DIFFICULTIES,
  shoot,
  travel,
  type Difficulty,
  type Direction,
  type GameConfig,
  type GameState,
  type Rng,
} from '../game';

/** A portrait cave is taller than it is wide, for phones held upright. */
export type Orientation = 'landscape' | 'portrait';

interface Session {
  readonly game: GameState;
  readonly difficulty: Difficulty;
  /** Increments with every new game, so views can reset their own transient state. */
  readonly number: number;
}

export interface GameControls {
  /** Null until the player has chosen a difficulty for their first game. */
  readonly session: Session | null;
  readonly travel: (direction: Direction) => void;
  readonly shoot: (direction: Direction) => void;
  readonly startNewGame: (difficulty: Difficulty, orientation?: Orientation) => void;
}

/**
 * Holds the current game. Randomness is consumed outside of state updaters so
 * React's double-invoked updaters (StrictMode) never produce divergent outcomes.
 */
export function useGame(rng: Rng = defaultRng): GameControls {
  const [session, setSession] = useState<Session | null>(loadSession);

  useEffect(() => saveSession(session), [session]);

  const update = (advance: (game: GameState) => GameState) => {
    if (session) setSession({ ...session, game: advance(session.game) });
  };

  return {
    session,
    travel: (direction) => update((game) => travel(game, direction, rng)),
    shoot: (direction) => update((game) => shoot(game, direction)),
    startNewGame: (difficulty, orientation = 'landscape') =>
      setSession({
        game: createGame(rng, oriented(configFor(difficulty), orientation)),
        difficulty,
        number: (session?.number ?? 0) + 1,
      }),
  };
}

/** The base cave is wider than tall; a portrait one swaps its dimensions. */
function oriented(config: GameConfig, orientation: Orientation): GameConfig {
  const isPortrait = config.rows > config.columns;
  return (orientation === 'portrait') === isPortrait ? config : { ...config, columns: config.rows, rows: config.columns };
}

/**
 * The game is saved in this browser after every move, so it survives a reload. Phones
 * reload background tabs often. Bump the version when GameState changes shape, so an old save is dropped.
 */
const STORAGE_KEY = 'deep-hollow:session:v1';

function loadSession(): Session | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isSession(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveSession(session: Session | null): void {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be full or disabled (some private modes); the game still plays without saving.
  }
}

/** A light check that a save looks like a session, so corrupt or foreign data is ignored. */
function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) return false;
  const { game, difficulty, number } = value as Record<string, unknown>;
  if (typeof difficulty !== 'string' || !Object.hasOwn(DIFFICULTIES, difficulty) || typeof number !== 'number') {
    return false;
  }
  if (typeof game !== 'object' || game === null) return false;
  const { cave, hazards, log, status } = game as Record<string, unknown>;
  return typeof cave === 'object' && typeof hazards === 'object' && Array.isArray(log) && typeof status === 'string';
}
