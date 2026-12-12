import type { GameEvent } from '../game';

export type SoundName = 'beep' | 'arrow' | 'trumpet' | 'deepScream' | 'fadingScream';

export interface SoundCue {
  readonly sound: SoundName;
  /** Seconds after the action at which to play it. */
  readonly delay: number;
}

/** How long each sound holds the stage before the next cue in the same action may start. */
const LEAD_TIME: Readonly<Record<SoundName, number>> = {
  beep: 0.1,
  arrow: 0.45,
  trumpet: 0,
  deepScream: 0,
  fadingScream: 0,
};

const SOUND_FOR: Partial<Record<GameEvent['type'], SoundName>> = {
  entered: 'beep',
  arrowFlew: 'arrow',
  arrowHitLurker: 'trumpet',
  caughtByLurker: 'deepScream',
  fellIntoChasm: 'fadingScream',
};

/**
 * The sounds for the events one action produced, in order. A sound that tells what
 * happened next waits for the one before it, so a hit's fanfare follows the arrow's flight.
 * Being carried off by moths enters two chambers, but only beeps once.
 */
export function soundCues(events: readonly GameEvent[]): SoundCue[] {
  const cues: SoundCue[] = [];
  let delay = 0;
  for (const event of events) {
    const sound = SOUND_FOR[event.type];
    if (!sound || (sound === 'beep' && cues.some((cue) => cue.sound === 'beep'))) continue;
    cues.push({ sound, delay });
    delay += LEAD_TIME[sound];
  }
  return cues;
}
