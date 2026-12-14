const TEXTURE_ID = 'deep-hollow-chasm-texture';
const DEPTH_ID = 'deep-hollow-chasm-depth';

/** Shared paint for chasms: a speckled rock texture, darkened towards the middle. */
export function ChasmDefs() {
  return (
    <defs>
      <pattern id={TEXTURE_ID} width={9} height={9} patternUnits="userSpaceOnUse">
        <rect fill="#2a5a32" width={9} height={9} />
        <circle fill="#12281a" cx={2} cy={2} r={1.6} />
        <circle fill="#12281a" cx={6.5} cy={6} r={1.2} />
        <circle fill="#46834f" cx={6.5} cy={1.5} r={0.7} />
        <circle fill="#46834f" cx={2} cy={7} r={0.6} />
      </pattern>
      <radialGradient id={DEPTH_ID}>
        <stop offset="0%" stopColor="#000" stopOpacity={0.45} />
        <stop offset="70%" stopColor="#000" stopOpacity={0.1} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
  );
}

/** A bottomless chasm in the chamber floor. */
export function ChasmPit({ radius }: { readonly radius: number }) {
  return (
    <g pointerEvents="none">
      <circle r={radius} fill={`url(#${TEXTURE_ID})`} />
      <circle r={radius} fill={`url(#${DEPTH_ID})`} />
    </g>
  );
}
