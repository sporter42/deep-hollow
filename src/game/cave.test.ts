import { describe, expect, it } from 'vitest';
import { buildCave, exitsOf, generateCave, isChamber, MAX_BEND_TURNS, PASSAGES_PER_CHAMBER, passageFrom, roomIds } from './cave';
import { adjacentRoom, cellIds, coordinatesOf, directionBetween } from './grid';
import { createSeededRng } from './random';
import { parseLayout, TEST_CAVE } from './testCave';
import type { Cave, Passage } from './types';

const SIZE = { columns: 10, rows: 8 };
const shape = (bendChainChance = 0.3) => ({ passageCellRatio: 0.35, bendChainChance });

function allChambersConnected(cave: Cave): boolean {
  const [start] = roomIds(cave);
  const seen = new Set([start]);
  const queue = [start as number];
  while (queue.length > 0) {
    for (const next of cave.neighbors[queue.shift() as number] ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen.size === roomIds(cave).length;
}

function wrappedDistance(a: number, b: number, size: number): number {
  const difference = Math.abs(a - b);
  return Math.min(difference, size - difference);
}

/** Doors join side-by-side chambers; a bend with a single turn joins diagonal ones. Longer bends may end anywhere. */
function joinsTheRightChambers(cave: Cave, passage: Passage): boolean {
  if (passage.kind === 'bend' && passage.turns.length > 1) return passage.ends[0].room !== passage.ends[1].room;
  const [a, b] = passage.ends.map((end) => coordinatesOf(cave, end.room));
  if (!a || !b) return false;
  const columns = wrappedDistance(a.column, b.column, cave.columns);
  const rows = wrappedDistance(a.row, b.row, cave.rows);
  return passage.kind === 'door' ? columns + rows === 1 : columns === 1 && rows === 1;
}

describe('generateCave', () => {
  it.each([1, 2, 3, 42, 1337])('builds a connected cave of chambers, doors and bends (seed %i)', (seed) => {
    const cave = generateCave(SIZE, shape(), createSeededRng(seed));

    expect(allChambersConnected(cave)).toBe(true);
    for (const passage of cave.passages) {
      expect(passage.ends.every((end) => isChamber(cave, end.room))).toBe(true);
      expect(joinsTheRightChambers(cave, passage)).toBe(true);
      if (passage.kind === 'bend') expect(passage.turns.every(({ cell }) => !isChamber(cave, cell))).toBe(true);
    }
    for (const cell of cellIds(cave).filter((id) => !isChamber(cave, id))) {
      expect(cave.neighbors[cell]).toEqual([]);
    }
  });

  it('uses both doors and bends', () => {
    const kinds = new Set(generateCave(SIZE, shape(), createSeededRng(4)).passages.map((passage) => passage.kind));
    expect(kinds).toEqual(new Set(['door', 'bend']));
  });

  it('never lets two passages leave a chamber the same way or share a side of a passage cell', () => {
    const cave = generateCave(SIZE, shape(), createSeededRng(9));
    const chamberExits = cave.passages.flatMap((passage) => passage.ends.map((end) => `${end.room}:${end.exit}`));
    const bendSides = cave.passages.flatMap((passage) =>
      passage.kind === 'bend' ? passage.turns.flatMap(({ cell, sides }) => sides.map((side) => `${cell}:${side}`)) : [],
    );
    expect(new Set(chamberExits).size).toBe(chamberExits.length);
    expect(new Set(bendSides).size).toBe(bendSides.length);
  });

  it('sometimes chains bends through several passage cells, up to the limit', () => {
    const lengths = [1, 2, 3].flatMap((seed) =>
      generateCave(SIZE, shape(0.5), createSeededRng(seed)).passages.flatMap((passage) =>
        passage.kind === 'bend' ? [passage.turns.length] : [],
      ),
    );
    expect(lengths.some((length) => length > 1)).toBe(true);
    expect(Math.max(...lengths)).toBeLessThanOrEqual(MAX_BEND_TURNS);
    expect(lengths.filter((length) => length === 1).length).toBeGreaterThan(lengths.filter((length) => length > 1).length);
  });

  it('digs only single-turn bends when chaining is turned off', () => {
    const cave = generateCave(SIZE, shape(0), createSeededRng(5));
    expect(cave.passages.every((passage) => passage.kind === 'door' || passage.turns.length === 1)).toBe(true);
  });

  it.each([1, 2, 3, 42, 1337])('gives every chamber exactly three passages, to three different chambers (seed %i)', (seed) => {
    const cave = generateCave(SIZE, shape(), createSeededRng(seed));
    for (const room of roomIds(cave)) {
      expect(exitsOf(cave, room)).toHaveLength(PASSAGES_PER_CHAMBER);
      expect(cave.neighbors[room]).toHaveLength(PASSAGES_PER_CHAMBER);
    }
  });

  it('still manages when most cells are passage cells', () => {
    const cave = generateCave(SIZE, { passageCellRatio: 0.55, bendChainChance: 0.3 }, createSeededRng(8));
    expect(roomIds(cave).every((room) => exitsOf(cave, room).length === PASSAGES_PER_CHAMBER)).toBe(true);
    expect(allChambersConnected(cave)).toBe(true);
  });

  it('works in portrait too', () => {
    const cave = generateCave({ columns: 8, rows: 10 }, shape(), createSeededRng(6));
    expect(roomIds(cave).every((room) => exitsOf(cave, room).length === PASSAGES_PER_CHAMBER)).toBe(true);
  });

  it('is reproducible for the same seed', () => {
    const generate = () => generateCave(SIZE, shape(), createSeededRng(7));
    expect(generate()).toEqual(generate());
  });

  it.each([
    { columns: 2, rows: 4 },
    { columns: 10, rows: 0 },
    { columns: 4.5, rows: 4 },
  ])('rejects an invalid size %o', (size) => {
    expect(() => generateCave(size, shape(), createSeededRng(1))).toThrow();
  });
});

describe('buildCave', () => {
  const layout = parseLayout(['C.CC', '.C.C', 'C.C.', '.C.C']);

  it('accepts a pair of inverse bends in one passage cell', () => {
    expect(TEST_CAVE.passages.filter((passage) => passage.kind === 'bend' && passage.turns[0]?.cell === 6)).toHaveLength(2);
  });

  it('rejects a bend through a chamber', () => {
    expect(() => buildCave(layout, [[{ cell: 0, sides: ['east', 'south'] }]], [])).toThrow();
  });

  it('rejects a bend that runs straight instead of turning', () => {
    expect(() => buildCave(layout, [[{ cell: 1, sides: ['west', 'east'] }]], [])).toThrow();
  });

  it('rejects a bend that leads into another passage cell', () => {
    const sparse = parseLayout(['C..', '...', '...']);
    expect(() => buildCave(sparse, [[{ cell: 1, sides: ['west', 'south'] }]], [])).toThrow();
  });

  it('rejects bends that share a side of their cell', () => {
    const overlapping = [[{ cell: 1, sides: ['west', 'south'] }], [{ cell: 1, sides: ['south', 'east'] }]] as const;
    expect(() => buildCave(layout, overlapping, [])).toThrow();
  });

  it('rejects a chain whose turns do not lead into one another', () => {
    const open = parseLayout(['C..C', '..C.', 'C...', '...C']);
    const broken = [
      { cell: 1, sides: ['west', 'south'] },
      { cell: 6, sides: ['north', 'east'] },
    ] as const;
    expect(() => buildCave(open, [broken], [])).toThrow();
  });

  it('rejects a chain that loops back to the chamber it started from', () => {
    const lonely = parseLayout(['C...', '....', '....', '....']);
    const loop = [
      { cell: 1, sides: ['west', 'south'] },
      { cell: 5, sides: ['north', 'west'] },
      { cell: 4, sides: ['east', 'north'] },
    ] as const;
    expect(() => buildCave(lonely, [loop], [])).toThrow();
  });

  it('rejects a door that does not lead into a chamber', () => {
    expect(() => buildCave(layout, [], [{ room: 0, direction: 'east' }])).toThrow();
  });
});

describe('passageFrom and exitsOf', () => {
  it('follows a bend around to the diagonal chamber and back', () => {
    expect(passageFrom(TEST_CAVE, 0, 'east')?.destination).toBe(5);
    expect(passageFrom(TEST_CAVE, 5, 'north')?.destination).toBe(0);
  });

  it('keeps inverse bends in the same cell separate', () => {
    expect(passageFrom(TEST_CAVE, 5, 'east')?.destination).toBe(10);
    expect(passageFrom(TEST_CAVE, 2, 'south')?.destination).toBe(7);
    expect(passageFrom(TEST_CAVE, 7, 'west')?.destination).toBe(2);
  });

  it('follows a chained bend through every turn to the chamber at its far end, in one step', () => {
    const open = parseLayout(['C..C', '..C.', 'C...', '...C']);
    const chain = [
      { cell: 1, sides: ['west', 'south'] },
      { cell: 5, sides: ['north', 'east'] },
    ] as const;
    const cave = buildCave(open, [chain], []);
    expect(passageFrom(cave, 0, 'east')?.destination).toBe(6);
    expect(passageFrom(cave, 6, 'west')?.destination).toBe(0);
    expect(cave.neighbors[0]).toEqual([6]);
  });

  it('goes straight through a door into the neighbouring chamber', () => {
    expect(passageFrom(TEST_CAVE, 2, 'east')?.destination).toBe(3);
    expect(passageFrom(TEST_CAVE, 3, 'west')?.destination).toBe(2);
  });

  it('returns null where no passage leaves', () => {
    expect(passageFrom(TEST_CAVE, 0, 'north')).toBeNull();
    expect(passageFrom(TEST_CAVE, 0, 'west')).toBeNull();
  });

  it('lists exits in compass order', () => {
    expect(exitsOf(TEST_CAVE, 5)).toEqual(['north', 'east', 'south']);
    expect(exitsOf(TEST_CAVE, 2)).toEqual(['east', 'south']);
  });

  it('follows bends and doors across the wrapped edges', () => {
    const layout = parseLayout(['C.CC', '.C.C', 'C.C.', '.C.C']);
    const cave = buildCave(layout, [[{ cell: 4, sides: ['north', 'west'] }]], [{ room: 3, direction: 'east' }]);
    expect(passageFrom(cave, 7, 'east')?.destination).toBe(0);
    expect(passageFrom(cave, 0, 'south')?.destination).toBe(7);
    expect(passageFrom(cave, 3, 'east')?.destination).toBe(0);
    expect(passageFrom(cave, 0, 'west')?.destination).toBe(3);
  });
});

describe('wrapping grid', () => {
  const grid = { columns: 4, rows: 4 };

  it('joins the left edge to the right and the top edge to the bottom', () => {
    expect(adjacentRoom(grid, 0, 'west')).toBe(3);
    expect(adjacentRoom(grid, 3, 'east')).toBe(0);
    expect(adjacentRoom(grid, 0, 'north')).toBe(12);
    expect(adjacentRoom(grid, 12, 'south')).toBe(0);
  });

  it('finds the direction across a wrapped edge', () => {
    expect(directionBetween(grid, 0, 3)).toBe('west');
    expect(directionBetween(grid, 0, 12)).toBe('north');
  });
});
