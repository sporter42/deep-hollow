import type { KeyboardEvent, SyntheticEvent } from 'react';
import { DIFFICULTIES, DIFFICULTY_LEVELS, type Difficulty } from '../game';
import { useModalDialog } from '../hooks/useModalDialog';

interface DifficultyDialogProps {
  readonly isOpen: boolean;
  /** Whether there is a game to return to; the very first choice cannot be dismissed. */
  readonly canCancel: boolean;
  readonly suggested: Difficulty;
  readonly onChoose: (difficulty: Difficulty) => void;
  readonly onCancel: () => void;
}

const FOCUS_STEPS: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

export function DifficultyDialog({ isOpen, canCancel, suggested, onChoose, onCancel }: DifficultyDialogProps) {
  const { ref: dialogRef, show } = useModalDialog(isOpen, (dialog) =>
    optionButtons(dialog)[DIFFICULTY_LEVELS.indexOf(suggested)]?.focus(),
  );

  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    if (canCancel) onCancel();
  };

  /** Browsers may close a modal on Escape despite `preventDefault`; respect that only when cancelling is allowed. */
  const handleClose = () => {
    if (!isOpen) return;
    if (canCancel) onCancel();
    else show();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    const chosen = DIFFICULTY_LEVELS[Number(event.key) - 1];
    if (chosen) {
      event.preventDefault();
      onChoose(chosen);
      return;
    }
    const step = FOCUS_STEPS[event.key];
    if (step) {
      event.preventDefault();
      moveFocus(event.currentTarget, step);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="difficulty-dialog"
      aria-labelledby="difficulty-heading"
      onCancel={handleCancel}
      onClose={handleClose}
      onKeyDown={handleKeyDown}
    >
      <h2 id="difficulty-heading">Choose your descent</h2>
      <p className="hint">How treacherous should the Hollow be?</p>
      <div className="difficulty-options">
        {DIFFICULTY_LEVELS.map((level, index) => {
          const preset = DIFFICULTIES[level];
          return (
            <button key={level} type="button" className="difficulty-option" onClick={() => onChoose(level)}>
              <span className="difficulty-name">
                {preset.label} <kbd>{index + 1}</kbd>
              </span>
              <span className="difficulty-description">{preset.description}</span>
              <span className="difficulty-stats">
                {preset.passagesPerRoom} passages per chamber · {preset.swarmCount} moth swarm
                {preset.swarmCount === 1 ? '' : 's'}
              </span>
            </button>
          );
        })}
      </div>
      {canCancel && (
        <button type="button" className="dialog-cancel" onClick={onCancel}>
          Back to the hunt <kbd>Esc</kbd>
        </button>
      )}
    </dialog>
  );
}

function optionButtons(dialog: HTMLDialogElement): HTMLButtonElement[] {
  return [...dialog.querySelectorAll<HTMLButtonElement>('.difficulty-option')];
}

function moveFocus(dialog: HTMLDialogElement, step: number): void {
  const buttons = optionButtons(dialog);
  const current = buttons.findIndex((button) => button === document.activeElement);
  const next = (current + step + buttons.length) % buttons.length;
  buttons[next]?.focus();
}
