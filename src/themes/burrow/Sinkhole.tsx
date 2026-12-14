const SOIL_ID = 'burrow-sinkhole-soil';

/** Shared paint for sinkholes: blocky pixels of loose soil. */
export function SinkholeDefs() {
  return (
    <defs>
      <pattern id={SOIL_ID} width={8} height={8} patternUnits="userSpaceOnUse">
        <g shapeRendering="crispEdges">
          <rect fill="#b0874f" width={8} height={8} />
          <rect fill="#8c6635" width={4} height={4} />
          <rect fill="#8c6635" x={4} y={4} width={4} height={4} />
          <rect fill="#d2ab70" x={5} y={1} width={2} height={2} />
        </g>
      </pattern>
    </defs>
  );
}

/** A sinkhole: a ring of loose soil dropping away into darkness, drawn in square steps. */
export function Sinkhole({ radius }: { readonly radius: number }) {
  const step = (fraction: number) => Math.round((radius * fraction) / 2) * 2;
  return (
    <g pointerEvents="none" shapeRendering="crispEdges">
      <circle r={radius} fill={`url(#${SOIL_ID})`} />
      <rect x={-step(0.62)} y={-step(0.62)} width={step(1.24)} height={step(1.24)} fill="#5a3e1c" />
      <rect x={-step(0.38)} y={-step(0.38)} width={step(0.76)} height={step(0.76)} fill="#2a1b0a" />
      <rect x={-step(0.16)} y={-step(0.16)} width={step(0.32)} height={step(0.32)} fill="#000" />
    </g>
  );
}
