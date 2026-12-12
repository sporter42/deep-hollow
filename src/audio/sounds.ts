import type { SoundCue, SoundName } from './cues';
import { arrowRelease, audioContext, beep, deepScream, fadingScream, trumpetFanfare, type Synth } from './synth';

const SYNTHS: Readonly<Record<SoundName, Synth>> = {
  beep,
  arrow: arrowRelease,
  trumpet: trumpetFanfare,
  deepScream,
  fadingScream,
};

/** What each sound is and when the game plays it, for the sound board. */
export const SOUND_DESCRIPTIONS: Readonly<Record<SoundName, { readonly label: string; readonly when: string }>> = {
  beep: { label: 'Beep', when: 'Moving into a chamber.' },
  arrow: { label: 'Arrow', when: 'Shooting: a bowstring twang and the whoosh of the arrow.' },
  trumpet: { label: 'Fanfare', when: 'The arrow hits the Lurker.' },
  deepScream: { label: 'Deep scream', when: 'A miss wakes the Lurker, or you walk into it, and it devours you.' },
  fadingScream: { label: 'Fading scream', when: 'You fall into a chasm.' },
};

export const SOUND_NAMES = Object.keys(SYNTHS) as SoundName[];

export function playSound(sound: SoundName): void {
  playCues([{ sound, delay: 0 }]);
}

export function playCues(cues: readonly SoundCue[]): void {
  if (cues.length === 0) return;
  const context = audioContext();
  for (const { sound, delay } of cues) SYNTHS[sound](context, context.currentTime + delay);
}
