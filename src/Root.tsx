import { App } from './App';
import { SoundBoard } from './components/SoundBoard';
import { useHashRoute } from './hooks/useHashRoute';
import { ThemeProvider } from './themes';

/** Shows the game, or the hidden sound board when the URL ends in `#sounds`, in the chosen theme. */
export function Root() {
  return <ThemeProvider>{useHashRoute() === 'sounds' ? <SoundBoard /> : <App />}</ThemeProvider>;
}
