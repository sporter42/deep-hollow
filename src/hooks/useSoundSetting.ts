import { useState } from 'react';

const STORAGE_KEY = 'deep-hollow:muted';

/** Whether sound is muted, remembered in this browser between visits. */
export function useSoundSetting(): { readonly isMuted: boolean; readonly toggleMuted: () => void } {
  const [isMuted, setMuted] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');

  const toggleMuted = () => {
    const next = !isMuted;
    localStorage.setItem(STORAGE_KEY, String(next));
    setMuted(next);
  };

  return { isMuted, toggleMuted };
}
