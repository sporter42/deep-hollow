import { PixelArt } from './PixelArt';

/** A swallow in flight, in chunky pixels: swept wings and a forked tail, within ±20 × ±10. */
const ROWS = [
  '##................##',
  '.###............###.',
  '..####........####..',
  '...#####....#####...',
  '....#####..#####....',
  '.....##########.....',
  '......########......',
  '........####........',
  '.......##..##.......',
  '......##....##......',
];

export function SwallowIcon() {
  return <PixelArt rows={ROWS} palette={{ '#': 'var(--color-swarm)' }} />;
}
