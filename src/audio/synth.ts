/**
 * Every sound in the game is synthesized with the Web Audio API, so there are no audio
 * files to load. Each sound schedules itself on the shared context starting at `at`.
 */

let sharedContext: AudioContext | null = null;

/** The context is created on first use, which always follows a key press or click, as browsers require. */
export function audioContext(): AudioContext {
  sharedContext ??= new AudioContext();
  if (sharedContext.state === 'suspended') void sharedContext.resume();
  return sharedContext;
}

export type Synth = (context: AudioContext, at: number) => void;

/** A gain node that rises to `peak` over `attack` seconds, holds, then fades out by `end`. */
function envelope(context: AudioContext, at: number, peak: number, attack: number, end: number): GainNode {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.setValueAtTime(peak, Math.max(at + attack, end - (end - at) * 0.3));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  gain.connect(context.destination);
  return gain;
}

function noise(context: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** Wobbles `target` by ±`depth` at `rate` Hz, the way a voice wavers. */
function vibrato(context: AudioContext, target: AudioParam, rate: number, depth: number, at: number, end: number) {
  const lfo = context.createOscillator();
  const amount = context.createGain();
  lfo.frequency.value = rate;
  amount.gain.value = depth;
  lfo.connect(amount).connect(target);
  lfo.start(at);
  lfo.stop(end);
}

/** A soft clipping curve that roughens a tone into a growl. */
function distortion(context: AudioContext, drive: number): WaveShaperNode {
  const shaper = context.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * drive);
  }
  shaper.curve = curve;
  return shaper;
}

export const beep: Synth = (context, at) => {
  const end = at + 0.09;
  const tone = context.createOscillator();
  tone.type = 'square';
  tone.frequency.value = 660;
  tone.connect(envelope(context, at, 0.08, 0.005, end));
  tone.start(at);
  tone.stop(end);
};

/** A bowstring twang followed by the whoosh of the arrow flying away. */
export const arrowRelease: Synth = (context, at) => {
  const twangEnd = at + 0.18;
  const twang = context.createOscillator();
  twang.type = 'triangle';
  twang.frequency.setValueAtTime(220, at);
  twang.frequency.exponentialRampToValueAtTime(110, twangEnd);
  twang.connect(envelope(context, at, 0.25, 0.003, twangEnd));
  twang.start(at);
  twang.stop(twangEnd);

  const whooshEnd = at + 0.45;
  const whoosh = noise(context, 0.45);
  const band = context.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 2;
  band.frequency.setValueAtTime(3000, at);
  band.frequency.exponentialRampToValueAtTime(500, whooshEnd);
  whoosh.connect(band).connect(envelope(context, at, 0.5, 0.03, whooshEnd));
  whoosh.start(at);
  whoosh.stop(whooshEnd);
};

/** A rising fanfare, ending on a long held note. */
export const trumpetFanfare: Synth = (context, at) => {
  const notes = [
    { frequency: 392, length: 0.14 },
    { frequency: 523, length: 0.14 },
    { frequency: 659, length: 0.14 },
    { frequency: 784, length: 0.7 },
  ];
  let start = at;
  for (const { frequency, length } of notes) {
    const end = start + length;
    const brass = context.createOscillator();
    brass.type = 'sawtooth';
    brass.frequency.value = frequency;
    vibrato(context, brass.frequency, 5.5, length > 0.3 ? 6 : 0, start, end);
    const mellow = context.createBiquadFilter();
    mellow.type = 'lowpass';
    mellow.frequency.value = 2400;
    brass.connect(mellow).connect(envelope(context, start, 0.12, 0.02, end));
    brass.start(start);
    brass.stop(end);
    start = end + 0.02;
  }
};

interface ScreamShape {
  readonly from: number;
  readonly to: number;
  readonly seconds: number;
  readonly peak: number;
  readonly drive: number;
  /** Where the lowpass filter starts and ends: closing it makes the voice recede. */
  readonly brightness: readonly [number, number];
}

function scream(context: AudioContext, at: number, shape: ScreamShape) {
  const end = at + shape.seconds;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(shape.brightness[0], at);
  filter.frequency.exponentialRampToValueAtTime(shape.brightness[1], end);
  const output = envelope(context, at, shape.peak, 0.06, end);
  filter.connect(distortion(context, shape.drive)).connect(output);

  for (const detune of [0, 7]) {
    const voice = context.createOscillator();
    voice.type = 'sawtooth';
    voice.detune.value = detune * 3;
    voice.frequency.setValueAtTime(shape.from, at);
    voice.frequency.linearRampToValueAtTime(shape.from * 1.15, at + 0.12);
    voice.frequency.exponentialRampToValueAtTime(shape.to, end);
    vibrato(context, voice.frequency, 7 + detune / 4, shape.from * 0.06, at, end);
    voice.connect(filter);
    voice.start(at);
    voice.stop(end);
  }
}

/** A low, growling scream, for being devoured. */
export const deepScream: Synth = (context, at) =>
  scream(context, at, { from: 170, to: 60, seconds: 1.5, peak: 0.28, drive: 4, brightness: [1400, 500] });

/** A scream that drops in pitch and fades away, as if falling down a deep shaft. */
export const fadingScream: Synth = (context, at) =>
  scream(context, at, { from: 620, to: 140, seconds: 2.4, peak: 0.22, drive: 1.5, brightness: [4000, 300] });
