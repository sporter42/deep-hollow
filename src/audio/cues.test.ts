import { describe, expect, it } from 'vitest';
import { soundCues } from './cues';

describe('soundCues', () => {
  it('beeps on a move', () => {
    expect(soundCues([{ type: 'entered', room: 3 }, { type: 'sensed', sense: 'draft' }])).toEqual([
      { sound: 'beep', delay: 0 },
    ]);
  });

  it('plays the fanfare once the arrow has flown into the Lurker', () => {
    expect(soundCues([{ type: 'arrowFlew', room: 5 }, { type: 'arrowHitLurker' }])).toEqual([
      { sound: 'arrow', delay: 0 },
      { sound: 'trumpet', delay: 0.45 },
    ]);
  });

  it('screams deeply after a miss wakes the Lurker', () => {
    const cues = soundCues([
      { type: 'arrowFlew', room: 5 },
      { type: 'arrowMissed' },
      { type: 'lurkerWoke' },
      { type: 'caughtByLurker' },
    ]);
    expect(cues).toEqual([
      { sound: 'arrow', delay: 0 },
      { sound: 'deepScream', delay: 0.45 },
    ]);
  });

  it('screams deeply when the player walks into the Lurker', () => {
    expect(soundCues([{ type: 'entered', room: 2 }, { type: 'caughtByLurker' }]).map((cue) => cue.sound)).toEqual([
      'beep',
      'deepScream',
    ]);
  });

  it('screams fading away down a chasm', () => {
    expect(soundCues([{ type: 'entered', room: 2 }, { type: 'fellIntoChasm' }]).at(-1)?.sound).toBe('fadingScream');
  });

  it('beeps only once when moths carry the player to another chamber', () => {
    const cues = soundCues([
      { type: 'entered', room: 2 },
      { type: 'carriedBySwarm', to: 9 },
      { type: 'entered', room: 9 },
    ]);
    expect(cues).toEqual([{ sound: 'beep', delay: 0 }]);
  });
});
