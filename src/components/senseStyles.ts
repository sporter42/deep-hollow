import type { Sense } from '../game';

/** The colour that marks each sense on the map and in the help legend, set by the theme. */
export const SENSE_COLORS: Readonly<Record<Sense, string>> = {
  stench: 'var(--color-creature-sense)',
  draft: 'var(--color-pit-sense)',
};
