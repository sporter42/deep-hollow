import type { GameConfig, Sense } from '../game';

export const SENSE_COLORS: Readonly<Record<Sense, string>> = {
  stench: 'var(--color-stench)',
  draft: 'var(--color-draft)',
};

export function senseLabel(sense: Sense, config: GameConfig): string {
  switch (sense) {
    case 'stench':
      return `Red dot (stench): the Lurker is within ${config.stenchRange} passage${config.stenchRange === 1 ? '' : 's'}`;
    case 'draft':
      return 'Green chamber (draft): a chasm is one passage away';
  }
}
