import type { Direction } from '../game';
import { DIRECTION_ARROWS } from './directionGlyphs';
import { PERSON_VIEW_BOX, PersonFigure } from './PersonFigure';
import type { Mode } from './modes';

interface CompassControlsProps {
  readonly mode: Mode;
  readonly canHead: (direction: Direction) => boolean;
  readonly onHead: (direction: Direction) => void;
}

const COMPASS_ORDER: readonly Direction[] = ['north', 'west', 'east', 'south'];

export function CompassControls({ mode, canHead, onHead }: CompassControlsProps) {
  const verb = mode === 'aim' ? 'Shoot' : 'Head';
  return (
    <div className={`compass compass--${mode}`} role="group" aria-label={`${verb} in a direction`}>
      {COMPASS_ORDER.map((direction) => (
        <button
          key={direction}
          type="button"
          className={`compass-${direction}`}
          disabled={!canHead(direction)}
          onClick={() => onHead(direction)}
          aria-label={`${verb} ${direction}`}
        >
          <span aria-hidden="true">{DIRECTION_ARROWS[direction]}</span>
        </button>
      ))}
      <svg className="compass-center" viewBox={PERSON_VIEW_BOX} aria-hidden="true">
        <PersonFigure />
      </svg>
    </div>
  );
}
