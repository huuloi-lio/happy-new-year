/**
 * Lightweight Web Audio synthesizer for festive chimes and soft firework pops.
 * Purely client-side so it requires no external audio files and degrades silently
 * if audio playback is unavailable.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playEnvelopeOpenSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Soft rising pentatonic chime (warm, joyful Tết feel)
  const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.085);

    const start = now + i * 0.085;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.045, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(start);
    osc.stop(start + 0.9);
  });
}

export function playRevealChimeSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const chord = [587.33, 783.99, 987.77, 1318.51];
  chord.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + i * 0.06;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.03, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(start);
    osc.stop(start + 1.45);
  });
}

export function playFireworkSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Soft low thump
  const osc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
  thumpGain.gain.setValueAtTime(0.045, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  osc.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    thumpGain.disconnect();
  };
  osc.start(now);
  osc.stop(now + 0.26);

  // Delicate airy crackle burst via filtered noise
  const bufferSize = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 2.2);
    data[i] = (Math.random() * 2 - 1) * env * 0.5;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, now);
  filter.Q.setValueAtTime(0.9, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.032, now + 0.025);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.onended = () => {
    noise.disconnect();
    filter.disconnect();
    noiseGain.disconnect();
  };
  noise.start(now);
}

/**
 * Subtle resonant energy swell + metallic golden ring lock chimes for the Ten Rings portal reveal.
 */
export function playTenRingsSummonSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Low mystical bass swell
  const bass = ctx.createOscillator();
  const bassGain = ctx.createGain();
  bass.type = 'sine';
  bass.frequency.setValueAtTime(68, now);
  bass.frequency.exponentialRampToValueAtTime(112, now + 0.95);
  bass.frequency.exponentialRampToValueAtTime(52, now + 1.85);
  bassGain.gain.setValueAtTime(0.0001, now);
  bassGain.gain.exponentialRampToValueAtTime(0.065, now + 0.85);
  bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
  bass.connect(bassGain);
  bassGain.connect(ctx.destination);
  bass.onended = () => {
    bass.disconnect();
    bassGain.disconnect();
  };
  bass.start(now);
  bass.stop(now + 1.95);

  // Staggered forged golden ring metallic shimmer
  const ringFreqs = [392, 493.88, 587.33, 739.99, 880, 1174.66];
  ringFreqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const start = now + idx * 0.14;
    osc.frequency.setValueAtTime(f, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.024, start + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    osc.start(start);
    osc.stop(start + 1.0);
  });
}
