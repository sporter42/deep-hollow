import { describe, expect, it } from 'vitest';
import { senseSurroundings } from './senses';
import { TEST_CAVE } from './testCave';
import type { Hazards } from './types';

const hazards = (overrides: Partial<Hazards>): Hazards => ({ lurker: 2, chasms: [], swarms: [], ...overrides });

describe('senseSurroundings', () => {
  it.each([
    [5, 1, true],
    [10, 2, true],
    [7, 3, false],
  ])('from chamber 0, smells the Lurker in chamber %i (%i passages away): %s', (lurker, _distance, smelled) => {
    const senses = senseSurroundings(TEST_CAVE, hazards({ lurker }), 0, 2);
    expect(senses.includes('stench')).toBe(smelled);
  });

  it('respects a configured stench range', () => {
    expect(senseSurroundings(TEST_CAVE, hazards({ lurker: 7 }), 0, 3)).toContain('stench');
    expect(senseSurroundings(TEST_CAVE, hazards({ lurker: 10 }), 0, 1)).not.toContain('stench');
  });

  it('measures stench distance along passages, not across the grid', () => {
    // Chamber 2 is two cells from chamber 0 on the grid but four passages away.
    expect(senseSurroundings(TEST_CAVE, hazards({ lurker: 2 }), 0, 2)).not.toContain('stench');
  });

  it('feels a draft only from a chasm one passage away', () => {
    expect(senseSurroundings(TEST_CAVE, hazards({ chasms: [5] }), 0, 2)).toContain('draft');
    expect(senseSurroundings(TEST_CAVE, hazards({ chasms: [10] }), 0, 2)).not.toContain('draft');
  });

  it('never warns of moth swarms', () => {
    const senses = senseSurroundings(TEST_CAVE, hazards({ swarms: [{ room: 5, disturbed: true }] }), 0, 2);
    expect(senses).toEqual([]);
  });
});
