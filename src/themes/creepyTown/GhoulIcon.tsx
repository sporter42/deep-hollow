/**
 * The Ghoul: a gaunt, bald head with wisps of hair, sunken eye sockets with glowing pupils,
 * a scowling brow, a jagged grin, and hooked claws raised at either side, drawn around the origin within roughly ±20 × ±20.
 */
const HEAD = 'M-10 6C-13 -4 -10 -15 0 -16C10 -15 13 -4 10 6C8 10 4 12 0 12C-4 12 -8 10 -10 6Z';
/** A darker crescent down one side, so the head reads as rounded. */
const SHADING = 'M4 -15C10 -11 13 -3 10 6C8 10 5 11 2 12C7 6 9 -5 4 -15Z';
const HAIR = 'M-5 -15L-8 -21M-1 -16L-2 -22M3 -16L5 -21';
const SOCKETS = [
  { cx: -4.5, cy: -4 },
  { cx: 4.5, cy: -4 },
];
const GRIN = 'M-6 4L-4 7L-2 4.5L0 7.5L2 4.5L4 7L6 4';
/** A bony hand low at each side, three long claws hooking up and inward. */
const CLAWS =
  'M-16 12Q-23 7 -21 -1Q-20 -3 -18 -2M-16 12Q-20 3 -16 -4Q-15 -6 -13 -5M-16 12Q-25 12 -24 5Q-24 3 -22 3' +
  'M16 12Q23 7 21 -1Q20 -3 18 -2M16 12Q20 3 16 -4Q15 -6 13 -5M16 12Q25 12 24 5Q24 3 22 3';
const PALMS = [-16, 16];
/** Heavy brows slanting down to the nose give the face its scowl. */
const BROW = 'M-9 -10L-1 -6.5L-1 -5L-9 -8Z M9 -10L1 -6.5L1 -5L9 -8Z';

export function GhoulIcon() {
  return (
    <g pointerEvents="none">
      <path
        d={CLAWS}
        fill="none"
        stroke="var(--color-creature)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {PALMS.map((cx) => (
        <circle key={cx} cx={cx} cy={12.5} r={3} fill="var(--color-creature)" />
      ))}
      <path d={HAIR} fill="none" stroke="#6f8f3c" strokeWidth={1.6} strokeLinecap="round" />
      <path d={HEAD} fill="var(--color-creature)" />
      <path d={SHADING} fill="#000" opacity={0.25} />
      {SOCKETS.map(({ cx, cy }) => (
        <g key={cx}>
          <ellipse cx={cx} cy={cy} rx={3.4} ry={4.4} fill="#16131c" />
          <circle cx={cx} cy={cy + 0.8} r={1.2} fill="#f4ee8a" />
        </g>
      ))}
      <path d={BROW} fill="#000" opacity={0.35} />
      <path d={GRIN} fill="none" stroke="#16131c" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}
