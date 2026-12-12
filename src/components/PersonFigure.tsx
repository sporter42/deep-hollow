/**
 * A full-body figure (head, torso, arms at the sides, two legs), drawn around the
 * origin within roughly ±12 × ±23 so it can be placed at any point of an SVG.
 */
const HEAD = { cy: -17, r: 5.5 };

const BODY = [
  'M-3 -11L-9 -10Q-11.5 -9.5 -11.5 -7', // left shoulder
  'L-11.5 4Q-11.5 6 -9.75 6Q-8 6 -8 4L-8 -5', // left arm and hand
  'L-6.5 -5L-6.5 21Q-6.5 23 -4.5 23L-2.5 23Q-1 23 -1 21L-1 10', // left side and leg
  'Q0 9 1 10', // crotch
  'L1 21Q1 23 2.5 23L4.5 23Q6.5 23 6.5 21L6.5 -5L8 -5', // right leg and side
  'L8 4Q8 6 9.75 6Q11.5 6 11.5 4L11.5 -7', // right hand and arm
  'Q11.5 -9.5 9 -10L3 -11Z', // right shoulder back to the neck
].join('');

/** The viewBox that frames the figure on its own, e.g. in an inline icon. */
export const PERSON_VIEW_BOX = '-13 -24 26 48';

export function PersonFigure({ className }: { readonly className?: string }) {
  return (
    <g className={className}>
      <circle cy={HEAD.cy} r={HEAD.r} />
      <path d={BODY} />
    </g>
  );
}
