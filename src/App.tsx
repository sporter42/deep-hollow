import { useState } from 'react';
import { DEFAULT_CONFIG, type Difficulty } from './game';
import { DifficultyDialog } from './components/DifficultyDialog';
import { GameScreen } from './components/GameScreen';
import { HowToPlay } from './components/HowToPlay';
import { useGame } from './hooks/useGame';
import { useIsMobile } from './hooks/useIsMobile';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useSoundSetting } from './hooks/useSoundSetting';
import { useTheme } from './themes';

export function App() {
  const { session, travel, shoot, startNewGame } = useGame();
  // A game restored from the last visit carries straight on; otherwise start by choosing a difficulty.
  const [isChoosingDifficulty, setChoosingDifficulty] = useState(session === null);
  const [isShowingHelp, setShowingHelp] = useState(false);
  const { isMuted, toggleMuted } = useSoundSetting();
  const isMobile = useIsMobile();
  const { theme, cycleTheme } = useTheme();

  const beginGame = (difficulty: Difficulty) => {
    startNewGame(difficulty, isMobile ? 'portrait' : 'landscape');
    setChoosingDifficulty(false);
  };

  const askForDifficulty = () => setChoosingDifficulty(true);
  const showHelp = () => setShowingHelp(true);
  const isDialogOpen = isChoosingDifficulty || isShowingHelp;

  // Shift-T is a hidden shortcut that cycles through the themes.
  useKeyboardControls({ h: showHelp, n: askForDifficulty, m: toggleMuted, T: cycleTheme }, !isDialogOpen);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>
            <svg className="title-icon" viewBox="-22 -22 44 44" aria-hidden="true">
              <theme.graphics.Creature />
            </svg>
            {theme.text.name}
          </h1>
          <p className="tagline">
            {theme.text.tagline[0]} <span className="tagline-break">{theme.text.tagline[1]}</span>
          </p>
        </div>
        {isMobile ? (
          <div className="header-actions header-actions--compact">
            <div className="icon-buttons">
              <button
                type="button"
                className="icon-button"
                onClick={toggleMuted}
                aria-pressed={!isMuted}
                aria-label={isMuted ? 'Sound off' : 'Sound on'}
              >
                <span aria-hidden="true">{isMuted ? '🔇' : '🔈'}</span>
              </button>
              <button type="button" className="icon-button" onClick={showHelp} aria-label="How to play">
                <span aria-hidden="true">🛟</span>
              </button>
            </div>
            <button type="button" className="small-button" onClick={askForDifficulty}>
              New game
            </button>
          </div>
        ) : (
          <div className="header-actions">
            <button type="button" onClick={toggleMuted} aria-pressed={isMuted}>
              {isMuted ? 'Sound off' : 'Sound on'} <kbd>M</kbd>
            </button>
            <button type="button" onClick={showHelp}>
              How to play <kbd>H</kbd>
            </button>
            <button type="button" onClick={askForDifficulty}>
              New game <kbd>N</kbd>
            </button>
          </div>
        )}
      </header>

      {session ? (
        <GameScreen
          key={session.number}
          game={session.game}
          difficulty={session.difficulty}
          isKeyboardEnabled={!isDialogOpen}
          isSoundOn={!isMuted}
          isMobile={isMobile}
          onTravel={travel}
          onShoot={shoot}
          onRequestNewGame={askForDifficulty}
        />
      ) : (
        <main className="layout" aria-hidden="true" />
      )}

      <HowToPlay
        isOpen={isShowingHelp}
        config={session?.game.config ?? DEFAULT_CONFIG}
        isMobile={isMobile}
        onClose={() => setShowingHelp(false)}
      />

      <DifficultyDialog
        isOpen={isChoosingDifficulty}
        canCancel={session !== null}
        suggested={session?.difficulty ?? 'medium'}
        onChoose={beginGame}
        onCancel={() => setChoosingDifficulty(false)}
      />
    </div>
  );
}
