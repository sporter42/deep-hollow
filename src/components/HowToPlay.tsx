import type { MouseEvent } from 'react';
import type { GameConfig, Sense } from '../game';
import { useModalDialog } from '../hooks/useModalDialog';
import { SENSE_COLORS, senseLabel } from './senseStyles';

interface HowToPlayProps {
  readonly isOpen: boolean;
  readonly config: GameConfig;
  readonly onClose: () => void;
}

export function HowToPlay({ isOpen, config, onClose }: HowToPlayProps) {
  const { ref } = useModalDialog(isOpen);
  const { columns, rows, chasmCount, swarmCount, startingArrows } = config;

  /** Escape, the close button and a click on the backdrop all close the dialog. */
  const handleClose = () => isOpen && onClose();
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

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
        <p>
          The Hollow is a {columns}×{rows} warren of chambers. Some chambers open straight into their neighbours.
          Others are joined by passages that bend through the cells between them, coming out at a chamber diagonally
          across. Now and then a passage winds on through several cells before it reaches a chamber. One cell can hold two
          passages that turn opposite ways. However long a passage, it takes one step to walk. Somewhere in the dark sleeps the{' '}
          <strong>Lurker</strong>. Find it and kill it. You carry{' '}
          {startingArrows === 1 ? 'a single arrow' : `${startingArrows} arrows`}.
        </p>
        <p>
          Move with the <strong>arrow keys</strong> or the compass. You can only leave a chamber through one of its
          doorways. The cave <strong>wraps around</strong>: a passage off one edge comes out on the opposite edge. The
          map shows only the chambers you have visited and the passages you have walked.
        </p>
        <ul>
          <li>
            <strong>Chasms</strong> ({chasmCount}): step into one and you fall to your death.
          </li>
          <li>
            <strong>Moth swarms</strong> ({swarmCount}): they give no warning. The first time you enter their chamber
            they only stir. Enter it again and they carry you off to a random chamber, then settle somewhere new.
          </li>
          <li>
            <strong>The Lurker</strong>: walk into its chamber and it devours you.
          </li>
        </ul>
        <p>Some dangers can be sensed from nearby chambers:</p>
        <ul className="legend">
          {(Object.keys(SENSE_COLORS) as Sense[]).map((sense) => (
            <li key={sense}>
              <span className={`legend-swatch legend-swatch--${sense}`} style={{ background: SENSE_COLORS[sense] }} />{' '}
              {senseLabel(sense, config)}
            </li>
          ))}
        </ul>
        <p>
          Press <kbd>F</kbd> to ready your arrow, then choose a passage to shoot down. The arrow cannot be steered. It
          follows that passage into the next chamber and stops there.
        </p>
        <button type="button" className="primary modal-close" onClick={onClose} autoFocus>
          Got it <kbd>Esc</kbd>
        </button>
      </div>
    </dialog>
  );
}
