import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, DIFFICULTIES, DIFFICULTY_LEVELS, type GameEvent } from '../game';
import { DEFAULT_THEME, THEMES } from './registry';

/** One of every kind of event, so each theme is checked for a line about it. */
const EVERY_EVENT: readonly GameEvent[] = [
  { type: 'entered', room: 0 },
  { type: 'sensed', sense: 'stench' },
  { type: 'sensed', sense: 'draft' },
  { type: 'swarmDisturbed' },
  { type: 'carriedBySwarm', to: 3 },
  { type: 'fellIntoChasm' },
  { type: 'caughtByLurker' },
  { type: 'arrowFlew', room: 5 },
  { type: 'arrowHitLurker' },
  { type: 'arrowMissed' },
  { type: 'lurkerWoke' },
];

describe('themes', () => {
  it('have unique ids, and the default is one of them', () => {
    const ids = THEMES.map((theme) => theme.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(THEMES).toContain(DEFAULT_THEME);
  });

  it('have unique secret hashes that do not clash with other pages', () => {
    const hashes = THEMES.map((theme) => theme.secretHash);
    expect(new Set(hashes).size).toBe(hashes.length);
    expect(hashes).not.toContain('sounds');
    expect(hashes.every((hash) => /^[a-z0-9-]+$/.test(hash))).toBe(true);
  });

  it('have unique names', () => {
    const names = THEMES.map((theme) => theme.text.name);
    expect(new Set(names).size).toBe(names.length);
  });

  describe.each(THEMES.map((theme) => [theme.text.name, theme] as const))('%s', (_, theme) => {
    it('narrates every event, naming rooms by their label', () => {
      for (const event of EVERY_EVENT) {
        const line = theme.text.narrate(event, (room) => `R${room}`);
        expect(line.trim()).not.toBe('');
        if ('room' in event) expect(line).toContain(`R${event.room}`);
        if ('to' in event) expect(line).toContain(`R${event.to}`);
      }
    });

    it('describes every number of exits', () => {
      const exits = ['north', 'east', 'south', 'west'] as const;
      for (let count = 0; count <= exits.length; count++) {
        expect(theme.text.room.exits(exits.slice(0, count)).trim()).not.toBe('');
      }
    });

    it('describes every difficulty', () => {
      for (const level of DIFFICULTY_LEVELS) {
        expect(theme.text.difficulty.descriptions[level].trim()).not.toBe('');
        expect(theme.text.difficulty.stats(DIFFICULTIES[level]).trim()).not.toBe('');
      }
    });

    it('marks pits on the map, with a drawing or a ring', () => {
      expect(Boolean(theme.graphics.Pit) || Boolean(theme.mapWalls?.pitRing)).toBe(true);
    });

    it('labels both senses in the legend', () => {
      expect(theme.text.help.senseLegend.stench(DEFAULT_CONFIG)).toContain(String(DEFAULT_CONFIG.stenchRange));
      expect(theme.text.help.senseLegend.draft(DEFAULT_CONFIG).trim()).not.toBe('');
    });
  });
});
