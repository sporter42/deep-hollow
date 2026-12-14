import type { GameEvent } from '../game';

export type Tone = 'neutral' | 'warning' | 'danger' | 'triumph';

/** How each kind of journal entry is coloured; the same in every theme. */
export const EVENT_TONES: Readonly<Record<GameEvent['type'], Tone>> = {
  entered: 'neutral',
  sensed: 'warning',
  swarmDisturbed: 'warning',
  carriedBySwarm: 'warning',
  fellIntoChasm: 'danger',
  caughtByLurker: 'danger',
  arrowFlew: 'neutral',
  arrowHitLurker: 'triumph',
  arrowMissed: 'neutral',
  lurkerWoke: 'warning',
};
