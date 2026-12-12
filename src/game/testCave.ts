import { buildCave } from './cave';
import type { Cave, CaveLayout } from './types';

/** Reads a layout drawn as text: `C` for a chamber, `.` for a passage cell. */
export function parseLayout(rows: readonly string[]): CaveLayout {
  return {
    columns: rows[0]?.length ?? 0,
    rows: rows.length,
    cells: rows.flatMap((row) => [...row].map((symbol) => (symbol === 'C' ? 'chamber' : 'passage'))),
  };
}

/**
 * A hand-built 4×4 cave for tests (cell numbers shown, `·` marks a passage cell):
 *
 *    0  ·  2  3        Connections (cell: sides → chambers joined)
 *    ·  5  ·  7          bend 1:  west–south  →  0 ↔ 5
 *    8  ·  10 ·          bend 6:  west–south  →  5 ↔ 10
 *    · 13  · 15          bend 9:  north–west  →  5 ↔ 8
 *                        bend 11: west–north  → 10 ↔ 7
 *                        bend 6:  north–east  →  2 ↔ 7   (the inverse of the other bend in cell 6)
 *                        door:    2 east      →  2 ↔ 3
 *
 * Chambers 13 and 15 are unreachable. From chamber 0: 5 is 1 passage away, 8 and 10 are 2,
 * 7 is 3, 2 is 4 and 3 is 5.
 */
export const TEST_CAVE: Cave = buildCave(
  parseLayout(['C.CC', '.C.C', 'C.C.', '.C.C']),
  [
    [{ cell: 1, sides: ['west', 'south'] }],
    [{ cell: 6, sides: ['west', 'south'] }],
    [{ cell: 9, sides: ['north', 'west'] }],
    [{ cell: 11, sides: ['west', 'north'] }],
    [{ cell: 6, sides: ['north', 'east'] }],
  ],
  [{ room: 2, direction: 'east' }],
);
