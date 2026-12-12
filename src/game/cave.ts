import { DisjointSet } from './disjointSet';
import { adjacentRoom, cellIds, DIRECTIONS, MIN_GRID_DIMENSION, OPPOSITE } from './grid';
import { chance, shuffle, type Rng } from './random';
import type { Cave, CaveLayout, CellId, Direction, GridSize, Passage, PassageEnd, RoomId, Turn } from './types';

/** A bend to build: its turns in order, from the chamber at one end to the chamber at the other. */
export type Bend = readonly Turn[];

/** A door to build: leaving `room` in `direction` leads straight into the neighbouring chamber. */
export interface Door {
  readonly room: RoomId;
  readonly direction: Direction;
}

type Connection = { readonly kind: 'bend'; readonly bend: Bend } | { readonly kind: 'door'; readonly door: Door };

/** The two sides a passage entering a cell through `side` can turn to leave by. */
const TURNS_FROM: Readonly<Record<Direction, readonly [Direction, Direction]>> = {
  north: ['east', 'west'],
  east: ['north', 'south'],
  south: ['east', 'west'],
  west: ['north', 'south'],
};

const MAX_GENERATION_ATTEMPTS = 200;
/** The most passage cells one bend may wind through. */
export const MAX_BEND_TURNS = 4;

export interface CaveShape {
  readonly passageCellRatio: number;
  /** Target ratio of connections (doors and bends) to chambers. */
  readonly passagesPerRoom: number;
  /** How readily a bend chains on through another passage cell; see `GameConfig`. */
  readonly bendChainChance: number;
}

/**
 * Builds a random cave: scatters passage cells among the chambers, joins every chamber
 * with a spanning tree of doors and bends (some winding through several passage cells),
 * then adds connections until there are roughly `passagesPerRoom` per chamber.
 */
export function generateCave(size: GridSize, shape: CaveShape, rng: Rng): Cave {
  assertValidSize(size);
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    const layout = randomLayout(size, shape.passageCellRatio, rng);
    const connections = chooseConnections(layout, shape, rng);
    if (connections) {
      return buildCave(
        layout,
        connections.flatMap((connection) => (connection.kind === 'bend' ? [connection.bend] : [])),
        connections.flatMap((connection) => (connection.kind === 'door' ? [connection.door] : [])),
      );
    }
  }
  throw new Error('Failed to generate a connected cave');
}

/** Assembles a cave from an explicit layout, bends and doors, rejecting any that do not fit. */
export function buildCave(layout: CaveLayout, bends: readonly Bend[], doors: readonly Door[]): Cave {
  const usedSides = new Set<string>();
  const claim = (cell: CellId, side: Direction) => {
    const key = sideKey(cell, side);
    if (usedSides.has(key)) throw new Error(`Two passages cannot share side ${side} of cell ${cell}`);
    usedSides.add(key);
  };

  const builtBends = bends.map((turns): Omit<Extract<Passage, { kind: 'bend' }>, 'id'> => {
    assertValidBend(layout, turns);
    for (const { cell, sides } of turns) sides.forEach((side) => claim(cell, side));
    const ends = bendEnds(layout, turns);
    ends.forEach((end) => claim(end.room, end.exit));
    return { kind: 'bend', turns, ends };
  });

  const builtDoors = doors.map(({ room, direction }): Omit<Extract<Passage, { kind: 'door' }>, 'id'> => {
    const other = adjacentRoom(layout, room, direction);
    if (!isChamber(layout, room) || !isChamber(layout, other)) {
      throw new Error(`A door from cell ${room} heading ${direction} must join two chambers`);
    }
    claim(room, direction);
    claim(other, OPPOSITE[direction]);
    return { kind: 'door', ends: [{ room, exit: direction }, { room: other, exit: OPPOSITE[direction] }] };
  });

  const passages = [...builtBends, ...builtDoors].map((passage, id) => ({ ...passage, id }) as Passage);

  const neighbors: Set<RoomId>[] = cellIds(layout).map(() => new Set());
  for (const { ends } of passages) {
    neighbors[ends[0].room]?.add(ends[1].room);
    neighbors[ends[1].room]?.add(ends[0].room);
  }

  return { ...layout, passages, neighbors: neighbors.map((set) => [...set].sort((a, b) => a - b)) };
}

export function isChamber(layout: CaveLayout, cell: CellId): boolean {
  return layout.cells[cell] === 'chamber';
}

export function roomIds(layout: CaveLayout): RoomId[] {
  return cellIds(layout).filter((cell) => isChamber(layout, cell));
}

export function neighborsOf(cave: Cave, room: RoomId): readonly RoomId[] {
  return cave.neighbors[room] ?? [];
}

export interface Route {
  readonly passage: Passage;
  readonly destination: RoomId;
}

/** The passage leaving `room` in `direction` and the chamber it leads to, or null if there is none. */
export function passageFrom(cave: Cave, room: RoomId, direction: Direction): Route | null {
  for (const passage of cave.passages) {
    const [first, second] = passage.ends;
    if (first.room === room && first.exit === direction) return { passage, destination: second.room };
    if (second.room === room && second.exit === direction) return { passage, destination: first.room };
  }
  return null;
}

export function passageTo(cave: Cave, room: RoomId, direction: Direction): RoomId | null {
  return passageFrom(cave, room, direction)?.destination ?? null;
}

export function exitsOf(cave: Cave, room: RoomId): Direction[] {
  return DIRECTIONS.filter((direction) => passageFrom(cave, room, direction) !== null);
}

/** Every chamber reachable from `room` in at most `distance` passages, excluding `room` itself. */
export function roomsWithin(cave: Cave, room: RoomId, distance: number): Set<RoomId> {
  const reached = new Set<RoomId>([room]);
  let frontier: RoomId[] = [room];
  for (let step = 0; step < distance && frontier.length > 0; step++) {
    frontier = frontier.flatMap((current) => neighborsOf(cave, current)).filter((next) => {
      if (reached.has(next)) return false;
      reached.add(next);
      return true;
    });
  }
  reached.delete(room);
  return reached;
}

/** The chambers at either end of a bend, and the way each one leaves to take it. */
function bendEnds(layout: CaveLayout, turns: Bend): [PassageEnd, PassageEnd] {
  const first = turns[0];
  const last = turns.at(-1);
  if (!first || !last) throw new Error('A bend needs at least one turn');
  const entry = first.sides[0];
  const exit = last.sides[1];
  return [
    { room: adjacentRoom(layout, first.cell, entry), exit: OPPOSITE[entry] },
    { room: adjacentRoom(layout, last.cell, exit), exit: OPPOSITE[exit] },
  ];
}

function randomLayout(size: GridSize, passageCellRatio: number, rng: Rng): CaveLayout {
  return { ...size, cells: cellIds(size).map(() => (chance(rng, passageCellRatio) ? 'passage' : 'chamber')) };
}

/**
 * Randomised Kruskal for a spanning tree over every chamber, then extra connections
 * wherever sides are still free. Returns null if the layout cannot join every chamber.
 */
function chooseConnections(layout: CaveLayout, shape: CaveShape, rng: Rng): Connection[] | null {
  const chambers = roomIds(layout);
  const candidates = allConnections(layout, shape.bendChainChance, rng);
  const chosen: Connection[] = [];
  const usedSides = new Set<string>();
  const sidesOf = (connection: Connection) => connectionSides(layout, connection);
  const fits = (connection: Connection) => sidesOf(connection).every((key) => !usedSides.has(key));
  const add = (connection: Connection) => {
    chosen.push(connection);
    sidesOf(connection).forEach((key) => usedSides.add(key));
  };

  const joined = new DisjointSet(cellIds(layout).length);
  for (const connection of shuffle(rng, candidates)) {
    const [a, b] = connectionRooms(layout, connection);
    if (!joined.connected(a, b) && fits(connection)) {
      add(connection);
      joined.union(a, b);
    }
  }
  const [first] = chambers;
  const minimumChambers = 2;
  if (first === undefined || chambers.length < minimumChambers || !chambers.every((room) => joined.connected(room, first))) {
    return null;
  }

  const target = Math.round(chambers.length * shape.passagesPerRoom);
  for (const connection of shuffle(rng, candidates)) {
    if (chosen.length >= target) break;
    if (fits(connection)) add(connection);
  }
  return chosen;
}

function allConnections(layout: CaveLayout, bendChainChance: number, rng: Rng): Connection[] {
  const bends = allBends(layout)
    .filter((turns) => chance(rng, bendChainChance ** (turns.length - 1)))
    .map((turns): Connection => ({ kind: 'bend', bend: turns }));

  const doors = roomIds(layout)
    .flatMap((room) => (['east', 'south'] as const).map((direction): Door => ({ room, direction })))
    .filter(({ room, direction }) => isChamber(layout, adjacentRoom(layout, room, direction)))
    .map((door): Connection => ({ kind: 'door', door }));

  return [...bends, ...doors];
}

/**
 * Every bend that could be dug: from each chamber side that faces a passage cell, every
 * chain of up to `MAX_BEND_TURNS` turns that comes out at a different chamber without
 * reusing a side. Each bend is listed once, from the end with the lower side key.
 */
function allBends(layout: CaveLayout): Bend[] {
  const bends: Bend[] = [];
  const endKey = (end: PassageEnd) => end.room * DIRECTIONS.length + DIRECTIONS.indexOf(end.exit);

  const extend = (turns: readonly Turn[], cell: CellId, entry: Direction, used: ReadonlySet<string>) => {
    for (const out of TURNS_FROM[entry]) {
      const sides = [sideKey(cell, entry), sideKey(cell, out)];
      if (sides.some((key) => used.has(key))) continue;
      const chain = [...turns, { cell, sides: [entry, out] as const }];
      const next = adjacentRoom(layout, cell, out);
      if (isChamber(layout, next)) {
        const [start, finish] = bendEnds(layout, chain);
        if (start.room !== finish.room && endKey(start) < endKey(finish)) bends.push(chain);
      } else if (chain.length < MAX_BEND_TURNS) {
        extend(chain, next, OPPOSITE[out], new Set([...used, ...sides]));
      }
    }
  };

  for (const room of roomIds(layout)) {
    for (const exit of DIRECTIONS) {
      const cell = adjacentRoom(layout, room, exit);
      if (!isChamber(layout, cell)) extend([], cell, OPPOSITE[exit], new Set());
    }
  }
  return bends;
}

function connectionRooms(layout: CaveLayout, connection: Connection): [RoomId, RoomId] {
  if (connection.kind === 'door') {
    const { room, direction } = connection.door;
    return [room, adjacentRoom(layout, room, direction)];
  }
  const [start, finish] = bendEnds(layout, connection.bend);
  return [start.room, finish.room];
}

/** Every cell side a connection occupies; two connections may never occupy the same one. */
function connectionSides(layout: CaveLayout, connection: Connection): string[] {
  if (connection.kind === 'door') {
    const { room, direction } = connection.door;
    return [sideKey(room, direction), sideKey(adjacentRoom(layout, room, direction), OPPOSITE[direction])];
  }
  const turnSides = connection.bend.flatMap(({ cell, sides }) => sides.map((side) => sideKey(cell, side)));
  const chamberSides = bendEnds(layout, connection.bend).map((end) => sideKey(end.room, end.exit));
  return [...turnSides, ...chamberSides];
}

function sideKey(cell: CellId, side: Direction): string {
  return `${cell}:${side}`;
}

function assertValidBend(layout: CaveLayout, turns: Bend): void {
  turns.forEach(({ cell, sides: [entry, exit] }, index) => {
    if (isChamber(layout, cell)) {
      throw new Error(`Cell ${cell} holds a chamber, not passages`);
    }
    if (entry === exit || OPPOSITE[entry] === exit) {
      throw new Error(`A passage must turn: ${entry} and ${exit} are not adjacent sides`);
    }
    const next = turns[index + 1];
    if (next && (next.cell !== adjacentRoom(layout, cell, exit) || next.sides[0] !== OPPOSITE[exit])) {
      throw new Error(`The turn in cell ${cell} does not lead into the next turn of its passage`);
    }
  });
  const [start, finish] = bendEnds(layout, turns);
  if (!isChamber(layout, start.room) || !isChamber(layout, finish.room)) {
    throw new Error('A bend must lead to chambers at both ends');
  }
  if (start.room === finish.room) {
    throw new Error(`A bend must join two different chambers, not loop back to ${start.room}`);
  }
}

function assertValidSize({ columns, rows }: GridSize): void {
  const isValidDimension = (value: number) => Number.isInteger(value) && value >= MIN_GRID_DIMENSION;
  if (!isValidDimension(columns) || !isValidDimension(rows)) {
    throw new Error(`Cave must be at least ${MIN_GRID_DIMENSION}×${MIN_GRID_DIMENSION}, got ${columns}×${rows}`);
  }
}
