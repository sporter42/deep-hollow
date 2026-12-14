const WATER_ID = 'creepy-town-swamp-water';
const DEPTH_ID = 'creepy-town-swamp-depth';

/** Shared paint for swamps: murky water flecked with weed, darker towards the middle. */
export function SwampDefs() {
  return (
    <defs>
      <pattern id={WATER_ID} width={12} height={10} patternUnits="userSpaceOnUse">
        <rect fill="#2c3a22" width={12} height={10} />
        <ellipse fill="#1c2616" cx={3} cy={3} rx={2.6} ry={1.2} />
        <ellipse fill="#1c2616" cx={9} cy={8} rx={2.2} ry={1} />
        <ellipse fill="#4a5e30" cx={9} cy={2.5} rx={1.4} ry={0.6} />
        <ellipse fill="#4a5e30" cx={3.5} cy={7.5} rx={1.2} ry={0.5} />
      </pattern>
      <radialGradient id={DEPTH_ID}>
        <stop offset="0%" stopColor="#000" stopOpacity={0.4} />
        <stop offset="75%" stopColor="#000" stopOpacity={0.08} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
  );
}

/** A sucking swamp where the yard should be, with ripples and a rising bubble. */
export function SwampPit({ radius }: { readonly radius: number }) {
  return (
    <g pointerEvents="none">
      <circle r={radius} fill={`url(#${WATER_ID})`} />
      <circle r={radius} fill={`url(#${DEPTH_ID})`} />
      <g fill="none" stroke="#7d9450" strokeWidth={1.2} opacity={0.7}>
        <ellipse cx={-4} cy={3} rx={radius * 0.45} ry={radius * 0.18} />
        <ellipse cx={-4} cy={3} rx={radius * 0.22} ry={radius * 0.09} />
      </g>
      <circle cx={radius * 0.38} cy={-radius * 0.32} r={2.4} fill="none" stroke="#9db36a" strokeWidth={1} />
      <circle cx={radius * 0.18} cy={-radius * 0.5} r={1.3} fill="none" stroke="#9db36a" strokeWidth={0.8} />
    </g>
  );
}
