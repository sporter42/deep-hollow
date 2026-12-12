import type { Mode } from './modes';

interface ArrowControlsProps {
  readonly mode: Mode;
  readonly canAim: boolean;
  readonly onToggleAim: () => void;
}

export function ArrowControls({ mode, canAim, onToggleAim }: ArrowControlsProps) {
  if (mode === 'move') {
    return (
      <button type="button" className="primary wide" disabled={!canAim} onClick={onToggleAim}>
        Ready your arrow <kbd>F</kbd>
      </button>
    );
  }

  return (
    <div className="arrow-controls">
      <p className="hint">
        Choose a passage to shoot down. The arrow follows it into the next chamber and stops there. You have only one.
      </p>
      <button type="button" className="wide" onClick={onToggleAim}>
        Lower your bow <kbd>Esc</kbd>
      </button>
    </div>
  );
}
