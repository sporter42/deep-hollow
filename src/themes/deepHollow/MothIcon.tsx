/**
 * A moth in flight, drawn as strokes around the origin within roughly ±21 × ±14:
 * angled upper wings, a V of antennae, a slim body and lower wings flaring below.
 */
const STROKES = [
  'M-3 -2L-13 -10L-20 -2', // left upper wing
  'M3 -2L13 -10L20 -2', // right upper wing
  'M-1.5 -5L-6 -13', // left antenna
  'M1.5 -5L6 -13', // right antenna
  'M-1.5 1L-10 11', // left lower wing
  'M1.5 1L10 11', // right lower wing
];

const BODY = { rx: 2.6, ry: 6 };

export function MothIcon() {
  return (
    <g
      stroke="var(--color-swarm)"
      fill="var(--color-swarm)"
      strokeWidth={3.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    >
      <path d={STROKES.join('')} fill="none" />
      <ellipse rx={BODY.rx} ry={BODY.ry} />
    </g>
  );
}
