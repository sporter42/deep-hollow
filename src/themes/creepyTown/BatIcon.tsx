/**
 * A bat in flight, drawn around the origin within roughly ±21 × ±14: scalloped wings
 * spread wide from a small body with pointed ears.
 */
const WINGS =
  'M0 -3C-4 -8 -11 -10 -20 -6C-16 -3 -15 1 -16 6C-13 3 -10 3 -8 7C-6 4 -3 3 0 6' +
  'C3 3 6 4 8 7C10 3 13 3 16 6C15 1 16 -3 20 -6C11 -10 4 -8 0 -3Z';
const HEAD = 'M-2.5 -3L-3.5 -9L-1 -6L1 -6L3.5 -9L2.5 -3C2 0 -2 0 -2.5 -3Z';

export function BatIcon() {
  return (
    <g fill="var(--color-swarm)" pointerEvents="none">
      <path d={WINGS} />
      <path d={HEAD} />
      <ellipse cy={1} rx={2.8} ry={5} />
    </g>
  );
}
