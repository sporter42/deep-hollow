import { useState } from 'react';
import { directionBetween, passageTo, type CellId, type Difficulty, type Direction, type GameState } from '../game';
import { useGameSounds } from '../hooks/useGameSounds';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { ArrowControls } from './ArrowControls';
import { CaveMap } from './CaveMap';
import { ChamberInfo } from './ChamberInfo';
import { CompassControls } from './CompassControls';
import { EventLog } from './EventLog';
import { GameOverBanner } from './GameOverBanner';
import type { Mode } from './modes';
import { StatusBar } from './StatusBar';

interface GameScreenProps {
  readonly game: GameState;
  readonly difficulty: Difficulty;
  readonly isKeyboardEnabled: boolean;
  readonly isSoundOn: boolean;
  /** On phones the map is tapped to move, so the compass is left out and the bow sits under the map. */
  readonly isMobile: boolean;
  readonly onTravel: (direction: Direction) => void;
  readonly onShoot: (direction: Direction) => void;
  readonly onRequestNewGame: () => void;
}

/**
 * One game in progress. Remounted for every new game, so the bow always starts lowered.
 * While moving, a direction walks down that passage; with the bow raised, it shoots down it.
 */
export function GameScreen({
  game,
  difficulty,
  isKeyboardEnabled,
  isSoundOn,
  isMobile,
  onTravel,
  onShoot,
  onRequestNewGame,
}: GameScreenProps) {
  const [mode, setMode] = useState<Mode>('move');
  const [isBannerDismissed, setBannerDismissed] = useState(false);
  const isPlaying = game.status === 'playing';
  const isAiming = mode === 'aim';
  useGameSounds(game.log, isSoundOn);
  const canAim = isPlaying && game.arrows > 0;

  const canHead = (direction: Direction) => isPlaying && passageTo(game.cave, game.player, direction) !== null;

  const head = (direction: Direction) => {
    if (!canHead(direction)) return;
    if (isAiming) {
      setMode('move');
      onShoot(direction);
    } else {
      onTravel(direction);
    }
  };

  const isTargetable = (cell: CellId) => {
    const direction = directionBetween(game.cave, game.player, cell);
    return direction !== null && canHead(direction);
  };
  const headToward = (cell: CellId) => {
    const direction = directionBetween(game.cave, game.player, cell);
    if (direction) head(direction);
  };

  const toggleAim = () => {
    if (isAiming) setMode('move');
    else if (canAim) setMode('aim');
  };

  useKeyboardControls(
    {
      ArrowUp: () => head('north'),
      ArrowRight: () => head('east'),
      ArrowDown: () => head('south'),
      ArrowLeft: () => head('west'),
      f: toggleAim,
      Escape: () => (isPlaying ? setMode('move') : setBannerDismissed(true)),
    },
    isKeyboardEnabled,
  );

  return (
    <main className="layout">
      <section className="panel map-panel" aria-label="Cave map">
        {!isBannerDismissed && (
          <GameOverBanner
            status={game.status}
            log={game.log}
            grid={game.cave}
            onNewGame={onRequestNewGame}
            onDismiss={() => setBannerDismissed(true)}
          />
        )}
        <CaveMap
          game={game}
          isAiming={isAiming}
          isTargetable={isTargetable}
          onCellClick={headToward}
          isCompact={isMobile}
        />
      </section>

      {isMobile && (
        <section className="mobile-controls" aria-label="Controls">
          <ArrowControls mode={mode} canAim={canAim} onToggleAim={toggleAim} />
        </section>
      )}

      <aside className="sidebar">
        <StatusBar game={game} difficulty={difficulty} />
        <ChamberInfo game={game} />
        {!isMobile && (
          <section className="panel controls" aria-label="Controls">
            <CompassControls mode={mode} canHead={canHead} onHead={head} />
            <ArrowControls mode={mode} canAim={canAim} onToggleAim={toggleAim} />
          </section>
        )}
        <EventLog events={game.log} grid={game.cave} />
      </aside>
    </main>
  );
}
