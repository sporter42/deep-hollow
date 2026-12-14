import { useTheme } from '../themes';
import type { Mode } from './modes';

interface ArrowControlsProps {
  readonly mode: Mode;
  readonly canAim: boolean;
  readonly onToggleAim: () => void;
}

export function ArrowControls({ mode, canAim, onToggleAim }: ArrowControlsProps) {
  const { weapon } = useTheme().theme.text;
  if (mode === 'move') {
    return (
      <button type="button" className="primary wide" disabled={!canAim} onClick={onToggleAim}>
        {weapon.ready} <kbd>F</kbd>
      </button>
    );
  }

  return (
    <div className="arrow-controls">
      <p className="hint">{weapon.aimHint}</p>
      <button type="button" className="wide" onClick={onToggleAim}>
        {weapon.lower} <kbd>Esc</kbd>
      </button>
    </div>
  );
}
