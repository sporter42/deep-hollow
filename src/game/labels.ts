import { coordinatesOf } from './grid';
import type { GridSize, RoomId } from './types';

/** Chess-style label: a column letter followed by a one-based row number, e.g. "C4". */
export function roomLabel(grid: GridSize, room: RoomId): string {
  const { column, row } = coordinatesOf(grid, room);
  return `${columnLabel(column)}${row + 1}`;
}

export function columnLabel(column: number): string {
  return String.fromCharCode('A'.charCodeAt(0) + column);
}
