import { roomLabel, type GameEvent, type GameStatus, type GridSize, type RoomId } from '../game';
import { useTheme } from '../themes';

interface GameOverBannerProps {
  readonly status: GameStatus;
  /** The game's log, whose last entry says how a lost game ended. */
  readonly log: readonly GameEvent[];
  readonly grid: GridSize;
  readonly onNewGame: () => void;
  /** Hides the banner so the whole revealed map can be seen. */
  readonly onDismiss: () => void;
}

/** The events that end a game in a loss, told in the banner in place of the generic message. */
const LOSSES: ReadonlySet<GameEvent['type']> = new Set(['fellIntoChasm', 'caughtByLurker']);

export function GameOverBanner({ status, log, grid, onNewGame, onDismiss }: GameOverBannerProps) {
  const { gameOver, narrate } = useTheme().theme.text;
  if (status === 'playing') {
    return null;
  }
  const isWin = status === 'won';
  const cause = log.at(-1);
  const lostMessage =
    cause && LOSSES.has(cause.type) ? narrate(cause, (room: RoomId) => roomLabel(grid, room)) : gameOver.lost;
  return (
    <div className={`game-over ${isWin ? 'game-over--won' : 'game-over--lost'}`} role="alert">
      <div>
        <strong>{isWin ? gameOver.won : lostMessage}</strong>
        <span>{gameOver.revealed}</span>
      </div>
      <button type="button" className="primary" onClick={onNewGame}>
        {gameOver.again} <kbd>N</kbd>
      </button>
      <button type="button" className="game-over-close" onClick={onDismiss} aria-label="Close" title="Close (Esc)">
        <svg viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 2L8 8M8 2L2 8" />
        </svg>
      </button>
    </div>
  );
}
