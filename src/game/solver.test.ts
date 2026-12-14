import { describe, expect, it } from 'vitest';
import { configFor, DEFAULT_CONFIG, DIFFICULTY_LEVELS } from './config';
import { createSeededRng } from './random';
import { enterRoom } from './rules';
import { createGame } from './setup';
import { canWinWithoutGuessing } from './solver';
import { TEST_CAVE } from './testCave';
import type { GameState, Hazards } from './types';

/** A fresh game in the test cave, starting in chamber 0. */
function startIn(hazards: Partial<Hazards>): GameState {
  const initial: GameState = {
    config: DEFAULT_CONFIG,
    cave: TEST_CAVE,
    hazards: { lurker: 3, chasms: [], swarms: [], ...hazards },
    player: 0,
    arrows: 1,
    status: 'playing',
    discoveries: {},
    traversedPassages: [],
    log: [],
  };
  return enterRoom(initial, 0, () => 0);
}

describe('canWinWithoutGuessing', () => {
  it('finds a win when safe passages lead to a chamber that pins down the Lurker', () => {
    // 0 → 5 → 10 smell nothing, so 7 and then 2 are safe. 7 smells the Lurker and every
    // passage from it is known, so the Lurker must lie down the one unknown passage from 2.
    expect(canWinWithoutGuessing(startIn({ lurker: 3 }))).toBe(true);
  });

  it('refuses a start where the only way on might lead to the Lurker', () => {
    // The Lurker in 8 can be smelled from 0, whose one passage leads to 5: maybe the Lurker.
    expect(canWinWithoutGuessing(startIn({ lurker: 8 }))).toBe(false);
  });

  it('refuses a start where the only way on might be a chasm', () => {
    expect(canWinWithoutGuessing(startIn({ chasms: [5] }))).toBe(false);
  });

  it('never steps into a hazard or names the wrong chamber for the Lurker', () => {
    // The solver throws if its reasoning is ever unsound, so this checks it across many caves.
    for (const difficulty of DIFFICULTY_LEVELS) {
      const rng = createSeededRng(11);
      for (let game = 0; game < 150; game++) {
        expect(() => canWinWithoutGuessing(createGame(rng, configFor(difficulty)))).not.toThrow();
      }
    }
  }, 30_000);
});

describe('createGame on easy', () => {
  it('only deals games that can be won without guessing', () => {
    const rng = createSeededRng(5);
    for (let game = 0; game < 50; game++) {
      expect(canWinWithoutGuessing(createGame(rng, configFor('easy')))).toBe(true);
    }
  }, 30_000);
});
