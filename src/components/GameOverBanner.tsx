import type { GameStatus } from '../game';

interface GameOverBannerProps {
  readonly status: GameStatus;
  readonly onNewGame: () => void;
  /** Hides the banner so the whole revealed map can be seen. */
  readonly onDismiss: () => void;
}

export function GameOverBanner({ status, onNewGame, onDismiss }: GameOverBannerProps) {
  if (status === 'playing') {
    return null;
  }
  const isWin = status === 'won';
  return (
    <div className={`game-over ${isWin ? 'game-over--won' : 'game-over--lost'}`} role="alert">
      <div>
        <strong>{isWin ? 'Victory! The Lurker is dead.' : 'You have perished in the Hollow.'}</strong>
        <span>The whole cave is now revealed.</span>
      </div>
      <button type="button" className="primary" onClick={onNewGame}>
        Descend again <kbd>N</kbd>
      </button>
      <button type="button" className="game-over-close" onClick={onDismiss} aria-label="Close" title="Close (Esc)">
        <svg viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 2L8 8M8 2L2 8" />
        </svg>
      </button>
    </div>
  );
}
