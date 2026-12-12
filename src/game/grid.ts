import type { CellId, Direction, GridSize, RoomId } from './types';

export interface Coordinates {
  readonly column: number;
  readonly row: number;
}

/** A wrapping grid needs at least three cells per axis so each direction reaches a distinct neighbour. */
export const MIN_GRID_DIMENSION = 3;

export const DIRECTIONS: readonly Direction[] = ['north', 'east', 'south', 'west'];

export const OPPOSITE: Readonly<Record<Direction, Direction>> = {
  north: 'south',
  east: 'west',
  south: 'north',
  west: 'east',
};

export const OFFSETS: Readonly<Record<Direction, Coordinates>> = {
  north: { column: 0, row: -1 },
  east: { column: 1, row: 0 },
  south: { column: 0, row: 1 },
  west: { column: -1, row: 0 },
};

export function roomCount(grid: GridSize): number {
  return grid.columns * grid.rows;
}

export function cellIds(grid: GridSize): CellId[] {
  return Array.from({ length: roomCount(grid) }, (_, cell) => cell);
}

export function coordinatesOf(grid: GridSize, room: RoomId): Coordinates {
  return { column: room % grid.columns, row: Math.floor(room / grid.columns) };
}

/** The room at the given coordinates; coordinates beyond an edge wrap around to the opposite side. */
export function roomAt(grid: GridSize, { column, row }: Coordinates): RoomId {
  return wrap(row, grid.rows) * grid.columns + wrap(column, grid.columns);
}

/** The chamber next door in `direction`, ignoring walls. The grid wraps, so there always is one. */
export function adjacentRoom(grid: GridSize, room: RoomId, direction: Direction): RoomId {
  const { column, row } = coordinatesOf(grid, room);
  const offset = OFFSETS[direction];
  return roomAt(grid, { column: column + offset.column, row: row + offset.row });
}

/** True when the step from `room` in `direction` leaves one edge of the grid and re-enters at the opposite one. */
export function crossesEdge(grid: GridSize, room: RoomId, direction: Direction): boolean {
  const { column, row } = coordinatesOf(grid, room);
  const offset = OFFSETS[direction];
  const target = { column: column + offset.column, row: row + offset.row };
  return target.column < 0 || target.column >= grid.columns || target.row < 0 || target.row >= grid.rows;
}

export function directionBetween(grid: GridSize, from: RoomId, to: RoomId): Direction | null {
  return DIRECTIONS.find((direction) => adjacentRoom(grid, from, direction) === to) ?? null;
}

function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}
