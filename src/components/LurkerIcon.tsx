/**
 * The Lurker: a tentacled beast's head with a spiny crown, swept-back horns, a heavy brow
 * over slanted glowing eyes, and a beard of tentacles, drawn around the origin within roughly ±20 × ±20.
 */
/** Horns sweeping back from the temples, and short spines along the crown. */
const HORNS =
  'M-11 -8C-17 -10 -20 -15 -20 -21C-16 -17 -12 -15 -7 -13Z M11 -8C17 -10 20 -15 20 -21C16 -17 12 -15 7 -13Z';
const SPINES = 'M-5 -15L-6 -20L-2 -16Z M0 -16L0 -22L2.5 -16Z M5 -15L6 -20L2 -16Z';
const HEAD = 'M-13 3C-14 -8 -8 -16 0 -16C8 -16 14 -8 13 3C11 6 6 7 0 7C-6 7 -11 6 -13 3Z';
/** A darker crescent down one side, so the head reads as rounded. */
const SHADING = 'M5 -15C11 -11 14 -3 13 3C11 6 7 7 2 7C8 3 10 -6 5 -15Z';
/** Outer arms curl up at the tips; the beard of shorter tentacles hangs between them. */
const OUTER_TENTACLES =
  'M-11 4C-19 6 -22 13 -17 18C-14 20 -11 17 -13 15 M11 4C19 6 22 13 17 18C14 20 11 17 13 15';
const INNER_TENTACLES = 'M-7 6C-10 11 -6 15 -9 20M-2.5 7C-4 12 -1 15 -3 21M2.5 7C4 12 1 15 3 21M7 6C10 11 6 15 9 20';
const BROW = 'M-12 -6L-2 -3L-2 -1L-12 -4Z M12 -6L2 -3L2 -1L12 -4Z';
const EYES = 'M-10 -3L-3 -1L-4 1.5L-9 0Z M10 -3L3 -1L4 1.5L9 0Z';
const GLINTS = [
  { cx: -6, cy: 0 },
  { cx: 6, cy: 0 },
];

export function LurkerIcon({ className }: { readonly className?: string }) {
  return (
    <g className={className}>
      <path className="lurker-tentacles lurker-tentacles--back" d={INNER_TENTACLES} />
      <path className="lurker-tentacles" d={OUTER_TENTACLES} />
      <path className="lurker-body" d={HORNS} />
      <path className="lurker-body" d={SPINES} />
      <path className="lurker-body" d={HEAD} />
      <path className="lurker-shade" d={SHADING} />
      <path className="lurker-shade" d={BROW} />
      <path className="lurker-eyes" d={EYES} />
      {GLINTS.map((glint) => (
        <circle key={glint.cx} className="lurker-glint" cx={glint.cx} cy={glint.cy} r={1.1} />
      ))}
    </g>
  );
}
