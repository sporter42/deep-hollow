import { useState } from 'react';
import { DEFAULT_CONFIG, type Difficulty } from './game';
import { DifficultyDialog } from './components/DifficultyDialog';
import { GameScreen } from './components/GameScreen';
import { HowToPlay } from './components/HowToPlay';
import { useGame } from './hooks/useGame';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useSoundSetting } from './hooks/useSoundSetting';

export function App() {
  const { session, travel, shoot, startNewGame } = useGame();
  const [isChoosingDifficulty, setChoosingDifficulty] = useState(true);
  const [isShowingHelp, setShowingHelp] = useState(false);
  const { isMuted, toggleMuted } = useSoundSetting();

  const beginGame = (difficulty: Difficulty) => {
    startNewGame(difficulty);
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
          <p className="tagline">Hunt the Lurker by scent, sound and nerve.</p>
        </div>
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
      </header>

      {session ? (
        <GameScreen
          key={session.number}
          game={session.game}
          difficulty={session.difficulty}
          isKeyboardEnabled={!isDialogOpen}
          isSoundOn={!isMuted}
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
