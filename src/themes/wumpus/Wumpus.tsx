import type { SVGProps } from "react";

type WumpusProps = SVGProps<SVGSVGElement> & {
  /** Width in SVG units (height scales to match). It is drawn centred on the origin. */
  size?: number;
  /** Body color; the theme's creature colour unless given. */
  color?: string;
  /** Color of the eyes, mouth and gaps. */
  accent?: string;
};

/** The drawing's own bounds, so it sits centred with no empty margin around it. */
const VIEW = { x: 11, y: 13, width: 112, height: 113 };

export function Wumpus({
  size = 40,
  color = "var(--color-creature)",
  accent = "#fff",
  ...props
}: WumpusProps): React.JSX.Element {
  const teeth = [55, 61.5, 69, 75.5];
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
        {/* head, arms and shoulders */}
        <path d="M51,13 H83 L123,53 V99 L112,111 H22 L11,99 V53 Z" />
        {/* legs */}
        <path d="M22,110 H38 L51,126 H38 L31,118 L25,126 H11 Z" />
        <path d="M112,110 H96 L83,126 H96 L103,118 L109,126 H123 Z" />
      </g>

      {/* gap between arms and belly */}
      <path fill={accent} d="M40,57 L25,77 V99 L38,112 H96 L109,99 V77 L94,57 Z" />

      {/* belly */}
      <path fill={color} d="M40,57 H94 V99 L82,111 H52 L40,99 Z" />

      {/* eyes */}
      <g fill={accent}>
        <rect x={53} y={40} width={11} height={14} />
        <rect x={70} y={40} width={11} height={14} />
      </g>
      <g fill={color}>
        <rect x={56} y={46} width={5} height={9} />
        <rect x={73} y={46} width={5} height={9} />
      </g>

      {/* football mouth */}
      <path fill={accent} d="M42,83.5 L55,70 H79 L92,83.5 L79,97 H55 Z" />

      {/* teeth / laces */}
      <g fill={color}>
        {teeth.map((x) => (
          <rect key={`t${x}`} x={x} y={69} width={3.5} height={10} />
        ))}
        {teeth.map((x) => (
          <rect key={`b${x}`} x={x} y={88} width={3.5} height={10} />
        ))}
      </g>
    </svg>
  );
}

export default Wumpus;
