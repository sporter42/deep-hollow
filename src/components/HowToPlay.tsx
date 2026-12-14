import type { MouseEvent } from 'react';
import type { GameConfig, Sense } from '../game';
import { useModalDialog } from '../hooks/useModalDialog';
import { useTheme } from '../themes';
import { SENSE_COLORS } from './senseStyles';

interface HowToPlayProps {
  readonly isOpen: boolean;
  readonly config: GameConfig;
  readonly isMobile: boolean;
  readonly onClose: () => void;
}

/** The rules, in the theme's words. Only the controls (keys or taps) are described here. */
export function HowToPlay({ isOpen, config, isMobile, onClose }: HowToPlayProps) {
  const { ref } = useModalDialog(isOpen);
  const { text, graphics, mapWalls } = useTheme().theme;
  const { help, weapon, hazardNames } = text;

  /** Escape, the close button and a click on the backdrop all close the dialog. */
  const handleClose = () => isOpen && onClose();
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  /** On an outlined map the draft shows in a chamber's wall colour, so the swatch is outlined too. */
  const draftWall = mapWalls && (mapWalls.pitSenseColor ?? mapWalls.color);
  const swatchStyle = (sense: Sense) => ({
    background: SENSE_COLORS[sense],
    ...(sense === 'draft' && draftWall ? { border: `2px solid ${draftWall}`, boxSizing: 'border-box' as const } : {}),
  });

  const swarmIcon = (
    <svg className="legend-icon" viewBox="-23 -16 46 32" role="img" aria-label={`with a ${hazardNames.swarm.toLowerCase()}`}>
      <graphics.Swarm />
    </svg>
  );

  return (
    <dialog
      ref={ref}
      className="modal how-to-play"
      aria-labelledby="how-to-play-heading"
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      <div className="modal-body">
        <h2 id="how-to-play-heading">How to play</h2>
        <p>{help.intro(config)}</p>
        <p>
          {isMobile ? (
            <>
              Move by <strong>tapping</strong> a neighbouring cell on the map.
            </>
          ) : (
            <>
              Move with the <strong>arrow keys</strong> or the compass.
            </>
          )}{' '}
          {help.movement}
        </p>
        <ul>
          <li>{help.pit(config)}</li>
          <li>{help.swarm(config, swarmIcon)}</li>
          <li>{help.creature}</li>
        </ul>
        <p>{help.sensesIntro}</p>
        <ul className="legend">
          {(Object.keys(SENSE_COLORS) as Sense[]).map((sense) => (
            <li key={sense}>
              <span className={`legend-swatch legend-swatch--${sense}`} style={swatchStyle(sense)} />{' '}
              {help.senseLegend[sense](config)}
            </li>
          ))}
        </ul>
        <p>
          {isMobile ? (
            `Tap ${weapon.ready}`
          ) : (
            <>
              Press <kbd>F</kbd> to {weapon.readyPhrase}
            </>
          )}
          {help.shooting}
        </p>
        <button type="button" className="primary modal-close" onClick={onClose} autoFocus>
          Got it <kbd>Esc</kbd>
        </button>
      </div>
    </dialog>
  );
}
