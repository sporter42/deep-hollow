import { App } from './App';
import { SoundBoard } from './components/SoundBoard';
import { useHashRoute } from './hooks/useHashRoute';

/** Shows the game, or the hidden sound board when the URL ends in `#sounds`. */
export function Root() {
  return useHashRoute() === 'sounds' ? <SoundBoard /> : <App />;
}
