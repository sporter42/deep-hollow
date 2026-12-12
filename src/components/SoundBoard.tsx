import { SOUND_DESCRIPTIONS, SOUND_NAMES, playSound } from '../audio/sounds';

/** A hidden page, reached at `#sounds`, for listening to every sound the game makes. */
export function SoundBoard() {
  return (
    <div className="sound-board">
      <header className="app-header">
        <div>
          <h1>Deep Hollow sounds</h1>
          <p className="tagline">Every sound in the game, synthesized live. These play even when the game is muted.</p>
        </div>
        <a className="button-link" href="#">
          Back to the hunt
        </a>
      </header>
      <ul className="sound-list">
        {SOUND_NAMES.map((sound) => (
          <li key={sound} className="panel sound-row">
            <div>
              <strong>{SOUND_DESCRIPTIONS[sound].label}</strong>
              <span>{SOUND_DESCRIPTIONS[sound].when}</span>
            </div>
            <button
              type="button"
              className="primary"
              onClick={() => playSound(sound)}
              aria-label={`Play ${SOUND_DESCRIPTIONS[sound].label}`}
            >
              ▶ Play
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
