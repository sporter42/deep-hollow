import { useState } from 'react';
import {
  configFor,
  createGame,
  defaultRng,
  shoot,
  travel,
  type Difficulty,
  type Direction,
  type GameState,
  type Rng,
} from '../game';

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
  readonly startNewGame: (difficulty: Difficulty) => void;
}

/**
 * Holds the current game. Randomness is consumed outside of state updaters so
 * React's double-invoked updaters (StrictMode) never produce divergent outcomes.
 */
export function useGame(rng: Rng = defaultRng): GameControls {
  const [session, setSession] = useState<Session | null>(null);

  const update = (advance: (game: GameState) => GameState) => {
    if (session) setSession({ ...session, game: advance(session.game) });
  };

  return {
    session,
    travel: (direction) => update((game) => travel(game, direction, rng)),
    shoot: (direction) => update((game) => shoot(game, direction)),
    startNewGame: (difficulty) =>
      setSession({
        game: createGame(rng, configFor(difficulty)),
        difficulty,
        number: (session?.number ?? 0) + 1,
      }),
  };
}
