import type { SVGProps } from 'react';

type KreherProps = SVGProps<SVGSVGElement> & {
  /** Width in SVG units (height scales to match). It is drawn centred on the origin. */
  size?: number;
  /** Body colour; the theme's creature colour unless given. */
  color?: string;
  /** Colour of the eyes, beak, feathers and gaps. */
  accent?: string;
};

/** The drawing's own bounds, so it sits centred with no empty margin around it. */
const VIEW = { x: 13, y: 3, width: 108, height: 124 };

/**
 * The Kreher: a hulking, front-facing chicken in the same blocky, two-colour style as the
 * Wumpus, with a spiky comb, glaring eyes, an open beak, folded wings and clawed feet.
 */
export function Kreher({
  size = 35,
  color = 'var(--color-creature)',
  accent = '#fff',
  ...props
}: KreherProps): React.JSX.Element {
  const height = (size * VIEW.height) / VIEW.width;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      x={-size / 2}
      y={-height / 2}
      width={size}
      height={height}
      role="img"
      aria-label="Creature"
      {...props}
    >
      <g fill={color}>
        {/* comb */}
        <path d="M50,24 V11 L55,6 L60,11 L64,4 H70 L74,11 L79,6 L84,11 V24 Z" />
        {/* head, wings and body */}
        <path d="M51,20 H83 L93,30 V52 L120,72 V100 L108,112 H26 L14,100 V72 L41,52 V30 Z" />
        {/* legs and clawed feet */}
        <rect x={50} y={110} width={6} height={8} />
        <rect x={78} y={110} width={6} height={8} />
        <path d="M50,117 H56 L64,126 H59 L55,122 V126 H51 V122 L47,126 H42 Z" />
        <path d="M84,117 H78 L70,126 H75 L79,122 V126 H83 V122 L87,126 H92 Z" />
      </g>

      {/* gap between the folded wings and the breast */}
      <path fill={accent} d="M42,60 L27,78 V100 L38,111 H96 L107,100 V78 L92,60 Z" />

      {/* breast */}
      <path fill={color} d="M42,60 H92 V98 L80,110 H54 L42,98 Z" />

      {/* eyes */}
      <g fill={accent}>
        <rect x={52} y={28} width={11} height={13} />
        <rect x={71} y={28} width={11} height={13} />
      </g>
      <g fill={color}>
        <rect x={56} y={33} width={5} height={9} />
        <rect x={73} y={33} width={5} height={9} />
      </g>

      {/* open beak */}
      <g fill={accent}>
        <path d="M57,44 H77 L67,51 Z" />
        <path d="M60,53 H74 L67,60 Z" />
      </g>

      {/* breast feathers */}
      <g fill={accent}>
        <path d="M52,72 L67,82 L82,72 V78 L67,88 L52,78 Z" />
        <path d="M56,91 L67,98 L78,91 V96 L67,103 L56,96 Z" />
      </g>
    </svg>
  );
}

export default Kreher;
