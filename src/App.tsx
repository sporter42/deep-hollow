import { useState } from 'react';
import { DEFAULT_CONFIG, type Difficulty } from './game';
import { DifficultyDialog } from './components/DifficultyDialog';
import { GameScreen } from './components/GameScreen';
import { HowToPlay } from './components/HowToPlay';
import { useGame } from './hooks/useGame';
import { useIsMobile } from './hooks/useIsMobile';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useSoundSetting } from './hooks/useSoundSetting';

export function App() {
  const { session, travel, shoot, startNewGame } = useGame();
  // A game restored from the last visit carries straight on; otherwise start by choosing a difficulty.
  const [isChoosingDifficulty, setChoosingDifficulty] = useState(session === null);
  const [isShowingHelp, setShowingHelp] = useState(false);
  const { isMuted, toggleMuted } = useSoundSetting();
  const isMobile = useIsMobile();

  const beginGame = (difficulty: Difficulty) => {
    startNewGame(difficulty, isMobile ? 'portrait' : 'landscape');
    setChoosingDifficulty(false);
  };

  const askForDifficulty = () => setChoosingDifficulty(true);
  const showHelp = () => setShowingHelp(true);
  const isDialogOpen = isChoosingDifficulty || isShowingHelp;

  useKeyboardControls({ h: showHelp, n: askForDifficulty, m: toggleMuted }, !isDialogOpen);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Deep Hollow</h1>
          <p className="tagline">
            Hunt the Lurker <span className="tagline-break">by scent, sound and nerve.</span>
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
