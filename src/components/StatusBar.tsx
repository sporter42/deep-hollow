import { DIFFICULTIES, roomIds, type Difficulty, type GameState } from '../game';

interface StatusBarProps {
  readonly game: GameState;
  readonly difficulty: Difficulty;
}

export function StatusBar({ game, difficulty }: StatusBarProps) {
  return (
    <dl className="status-bar">
      <div>
        <dt>Difficulty</dt>
        <dd>{DIFFICULTIES[difficulty].label}</dd>
      </div>
      <div>
        <dt>Explored</dt>
        <dd>
          {Object.keys(game.discoveries).length} / {roomIds(game.cave).length}
        </dd>
      </div>
    </dl>
  );
}
