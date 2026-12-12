import { useEffect, useRef } from 'react';
import type { GameEvent } from '../game';
import { soundCues } from '../audio/cues';
import { playCues } from '../audio/sounds';

/**
 * Plays the sounds for events added to the log since the last render. Events already in
 * the log when the hook mounts (such as entering the first chamber) stay silent.
 */
export function useGameSounds(log: readonly GameEvent[], isEnabled: boolean): void {
  const heard = useRef(log.length);

  useEffect(() => {
    const fresh = log.slice(heard.current);
    heard.current = log.length;
    if (isEnabled) playCues(soundCues(fresh));
  }, [log, isEnabled]);
}
