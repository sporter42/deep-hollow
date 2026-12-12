import { coordinatesOf, type Cave, type CellId, type Direction } from '../game';

export const CELL = 100;
export const HALF = CELL / 2;
export const PASSAGE_WIDTH = 14;
export const CHAMBER_RADIUS = 35;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Where each side's midpoint lies, relative to a cell's top-left corner. */
const EDGE_MIDPOINTS: Readonly<Record<Direction, Point>> = {
  north: { x: HALF, y: 0 },
  east: { x: CELL, y: HALF },
  south: { x: HALF, y: CELL },
  west: { x: 0, y: HALF },
};

export function cellOrigin(cave: Cave, cell: CellId): Point {
  const { column, row } = coordinatesOf(cave, cell);
  return { x: column * CELL, y: row * CELL };
}

export function cellCenter(cave: Cave, cell: CellId): Point {
  const origin = cellOrigin(cave, cell);
  return { x: origin.x + HALF, y: origin.y + HALF };
}

export function edgeMidpoint(cave: Cave, cell: CellId, side: Direction): Point {
  const origin = cellOrigin(cave, cell);
  const midpoint = EDGE_MIDPOINTS[side];
  return { x: origin.x + midpoint.x, y: origin.y + midpoint.y };
}

/**
 * A quarter-circle arc through a passage cell, from the midpoint of one side to the
 * midpoint of the adjacent side, curving around the corner they share.
 */
export function bendArc(cave: Cave, cell: CellId, from: Direction, to: Direction): string {
  const origin = cellOrigin(cave, cell);
  const corner = {
    x: origin.x + (from === 'east' || to === 'east' ? CELL : 0),
    y: origin.y + (from === 'south' || to === 'south' ? CELL : 0),
  };
  const start = edgeMidpoint(cave, cell, from);
  const end = edgeMidpoint(cave, cell, to);
  const cross = (start.x - corner.x) * (end.y - corner.y) - (start.y - corner.y) * (end.x - corner.x);
  const sweep = cross > 0 ? 1 : 0;
  return `M${start.x} ${start.y}A${HALF} ${HALF} 0 0 ${sweep} ${end.x} ${end.y}`;
}
