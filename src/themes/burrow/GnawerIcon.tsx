import { PixelArt } from './PixelArt';

/**
 * The Gnawer, in chunky pixels: a burrowing beast with round ears, beady eyes, a pink
 * snout, buck teeth and big digging claws, within roughly ±20 × ±18.
 */
const ROWS = [
  '....##........##....',
  '...####......####...',
  '..################..',
  '.##################.',
  '.##wk##########kw##.',
  '.##ww##########ww##.',
  '.##################.',
  '.######dddddd######.',
  '..#####dppppd#####..',
  '..######dddd######..',
  '...######ww######...',
  '#..######ww######..#',
  '##.##############.##',
  '###.############.###',
  '.####.########.####.',
  '..####.######.####..',
  '.#.#.#..####..#.#.#.',
  '......##....##......',
];

const PALETTE = {
  '#': 'var(--color-creature)',
  d: '#8a3a0a',
  p: '#f29bb0',
  w: '#ffffff',
  k: '#1b1b1b',
};

export function GnawerIcon() {
  return <PixelArt rows={ROWS} palette={PALETTE} />;
}
