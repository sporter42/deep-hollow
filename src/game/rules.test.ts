import { describe, expect, it } from 'vitest';
import { PASSAGES_PER_CHAMBER, roomIds } from './cave';
import { configFor, DEFAULT_CONFIG, DIFFICULTIES, DIFFICULTY_LEVELS } from './config';
import { createSeededRng, type Rng } from './random';
import { shoot, travel } from './rules';
import { createGame } from './setup';
import { TEST_CAVE } from './testCave';
import type { GameState, Hazards } from './types';

const alwaysFirst: Rng = () => 0;

/** Starts in chamber 0 of the test cave, with the Lurker far off in chamber 2. */
function stateWith(overrides: Partial<Omit<GameState, 'hazards'>> & { hazards?: Partial<Hazards> }): GameState {
  const { hazards, ...rest } = overrides;
  return {
    config: DEFAULT_CONFIG,
    cave: TEST_CAVE,
    player: 0,
    arrows: 1,
    status: 'playing',
    discoveries: {},
    traversedPassages: [],
    log: [],
    ...rest,
    hazards: { lurker: 2, chasms: [], swarms: [], ...hazards },
  };
}

describe('createGame', () => {
  it('applies the chosen difficulty, with three passages from every chamber', () => {
    for (const difficulty of DIFFICULTY_LEVELS) {
      const config = configFor(difficulty);
      const game = createGame(createSeededRng(3), config);

      expect(game.config).toBe(config);
      expect(game.hazards.swarms).toHaveLength(DIFFICULTIES[difficulty].swarmCount);
      expect(game.cave.passages).toHaveLength((roomIds(game.cave).length * PASSAGES_PER_CHAMBER) / 2);
    }
  });

  it.each(['easy', 'medium'] as const)('starts %s games in an ordinary chamber, with nothing to sense', (difficulty) => {
    const rng = createSeededRng(21);
    for (let game = 0; game < 25; game++) {
      const { player, discoveries } = createGame(rng, configFor(difficulty));
      expect(discoveries[player]).toEqual([]);
    }
  }, 30_000);

  it('may start hard games next to danger', () => {
    const rng = createSeededRng(21);
    const starts = Array.from({ length: 40 }, () => createGame(rng, configFor('hard')));
    expect(starts.some(({ player, discoveries }) => (discoveries[player]?.length ?? 0) > 0)).toBe(true);
  }, 30_000);

  it('starts the player alive in a hazard-free chamber with one arrow and nothing traversed', () => {
    for (let seed = 0; seed < 20; seed++) {
      const game = createGame(createSeededRng(seed));
      const { lurker, chasms } = game.hazards;
      const swarms = game.hazards.swarms.map((swarm) => swarm.room);
      const hazardRooms = [lurker, ...chasms, ...swarms];

      expect(game.status).toBe('playing');
      expect(game.arrows).toBe(1);
      expect(game.traversedPassages).toEqual([]);
      expect(hazardRooms).not.toContain(game.player);
      expect(new Set(hazardRooms).size).toBe(hazardRooms.length);
      expect([game.player, ...hazardRooms].every((room) => roomIds(game.cave).includes(room))).toBe(true);
      expect(game.hazards.swarms.every((swarm) => !swarm.disturbed)).toBe(true);
    }
  }, 30_000);
});

describe('travel', () => {
  it('follows the passage around its bend and records the senses there', () => {
    const next = travel(stateWith({ hazards: { chasms: [8] } }), 'east', alwaysFirst);

    expect(next.player).toBe(5);
    expect(next.discoveries[5]).toEqual(['draft']);
  });

  it('remembers each passage walked, once', () => {
    const there = travel(stateWith({}), 'east', alwaysFirst);
    const back = travel(there, 'north', alwaysFirst);

    expect(there.traversedPassages).toEqual([0]);
    expect(back.player).toBe(0);
    expect(back.traversedPassages).toEqual([0]);
  });

  it('steps straight through a door into the neighbouring chamber', () => {
    const next = travel(stateWith({ player: 2, hazards: { lurker: 13 } }), 'east', alwaysFirst);

    expect(next.player).toBe(3);
    expect(next.traversedPassages).toEqual([5]);
  });

  it('only reveals the passage taken when a cell holds two', () => {
    const next = travel(stateWith({ player: 2 }), 'south', alwaysFirst);

    expect(next.player).toBe(7);
    expect(next.traversedPassages).toEqual([4]);
  });

  it('refuses to travel where no passage leads', () => {
    expect(() => travel(stateWith({}), 'north', alwaysFirst)).toThrow();
  });

  it('ends the game when walking into the Lurker', () => {
    const next = travel(stateWith({ hazards: { lurker: 5 } }), 'east', alwaysFirst);

    expect(next.status).toBe('lost');
    expect(next.log.at(-1)).toEqual({ type: 'caughtByLurker' });
  });

  it('ends the game when walking into a chasm', () => {
    const next = travel(stateWith({ hazards: { chasms: [5] } }), 'east', alwaysFirst);

    expect(next.status).toBe('lost');
    expect(next.log.at(-1)).toEqual({ type: 'fellIntoChasm' });
  });
});

describe('moth swarms', () => {
  const dormantAt = (room: number) => ({ room, disturbed: false });
  const disturbedAt = (room: number) => ({ room, disturbed: true });

  it('only stir on the first visit, leaving the player in place', () => {
    const next = travel(stateWith({ hazards: { swarms: [dormantAt(5)] } }), 'east', alwaysFirst);

    expect(next.player).toBe(5);
    expect(next.status).toBe('playing');
    expect(next.hazards.swarms).toEqual([disturbedAt(5)]);
    expect(next.log).toContainEqual({ type: 'swarmDisturbed' });
  });

  it('carry the player off on the next visit, then settle dormant somewhere new', () => {
    const next = travel(stateWith({ hazards: { swarms: [disturbedAt(5)] } }), 'east', alwaysFirst);

    expect(next.log).toContainEqual({ type: 'carriedBySwarm', to: 0 });
    expect(next.player).toBe(0);
    expect(next.hazards.swarms).toEqual([dormantAt(3)]);
  });

  it('carry the player off after leaving and returning', () => {
    const firstVisit = travel(stateWith({ hazards: { swarms: [dormantAt(5)] } }), 'east', alwaysFirst);
    const leftAgain = travel(firstVisit, 'north', alwaysFirst);
    const returned = travel(leftAgain, 'east', alwaysFirst);

    expect(returned.log.filter((event) => event.type === 'carriedBySwarm')).toHaveLength(1);
    expect(returned.player).not.toBe(5);
  });

  it('are disturbed, not triggered, when the player is dropped among dormant moths', () => {
    const state = stateWith({ player: 10, hazards: { swarms: [disturbedAt(5), dormantAt(0)] } });

    const next = travel(state, 'north', alwaysFirst);

    expect(next.player).toBe(0);
    expect(next.hazards.swarms).toEqual([dormantAt(3), disturbedAt(0)]);
  });
});

describe('shoot', () => {
  it('wins when the arrow flies into the Lurker’s chamber', () => {
    const next = shoot(stateWith({ hazards: { lurker: 5 } }), 'east');

    expect(next.status).toBe('won');
    expect(next.log.slice(-2)).toEqual([{ type: 'arrowFlew', room: 5 }, { type: 'arrowHitLurker' }]);
  });

  it('follows the passage around its bend but stops in the next chamber', () => {
    const next = shoot(stateWith({ hazards: { lurker: 10 } }), 'east');

    expect(next.log).toContainEqual({ type: 'arrowFlew', room: 5 });
    expect(next.log).not.toContainEqual({ type: 'arrowHitLurker' });
    expect(next.status).toBe('lost');
  });

  it('flies straight through a door', () => {
    expect(shoot(stateWith({ player: 2, hazards: { lurker: 3 } }), 'east').status).toBe('won');
  });

  it('wakes the Lurker on a miss, which hunts the player down', () => {
    const next = shoot(stateWith({ arrows: 2, hazards: { lurker: 10 } }), 'east');

    expect(next.status).toBe('lost');
    expect(next.hazards.lurker).toBe(10);
    expect(next.log.slice(-3)).toEqual([{ type: 'arrowMissed' }, { type: 'lurkerWoke' }, { type: 'caughtByLurker' }]);
  });

  it('refuses to shoot where no passage leads', () => {
    expect(() => shoot(stateWith({}), 'north')).toThrow();
  });

  it('refuses to shoot with an empty quiver', () => {
    expect(() => shoot(stateWith({ arrows: 0 }), 'east')).toThrow();
  });
});
