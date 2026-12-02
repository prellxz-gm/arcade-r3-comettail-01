// Comet Tail — synthesized WebAudio sound effects. No audio files:
// every sound is an oscillator (or filtered noise) built at play time.
export function createAudio() {
  return { ctx: null, master: null };
}

export function unlockAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio.ctx = new AC();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.16;
  audio.master.connect(audio.ctx.destination);
}

function tone(audio, freqA, freqB, dur, type, vol) {
  if (!audio.ctx) return;
  const t0 = audio.ctx.currentTime;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqA, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqB), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(audio, dur, vol, cutoff) {
  if (!audio.ctx) return;
  const t0 = audio.ctx.currentTime;
  const len = Math.max(1, Math.floor(audio.ctx.sampleRate * dur));
  const buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buf;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const gain = audio.ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start(t0);
}

export function makeSfx(audio) {
  return {
    star(mult) {
      const base = 520 + Math.min(mult, 8) * 60;
      tone(audio, base, base * 1.6, 0.12, 'sine', 0.5);
    },
    ring() {
      tone(audio, 660, 660, 0.1, 'triangle', 0.5);
      setTimeout(() => tone(audio, 880, 1320, 0.18, 'triangle', 0.5), 90);
    },
    dash() {
      noiseBurst(audio, 0.18, 0.5, 2400);
      tone(audio, 300, 90, 0.18, 'sawtooth', 0.25);
    },
    cut() {
      tone(audio, 420, 140, 0.22, 'square', 0.35);
      noiseBurst(audio, 0.15, 0.3, 1200);
    },
    hit() {
      noiseBurst(audio, 0.3, 0.6, 900);
      tone(audio, 220, 55, 0.35, 'sawtooth', 0.5);
    },
    wave() {
      tone(audio, 440, 660, 0.14, 'triangle', 0.45);
      setTimeout(() => tone(audio, 660, 880, 0.16, 'triangle', 0.45), 120);
    },
    over() {
      tone(audio, 392, 392, 0.22, 'triangle', 0.5);
      setTimeout(() => tone(audio, 311, 311, 0.22, 'triangle', 0.5), 200);
      setTimeout(() => tone(audio, 233, 150, 0.5, 'triangle', 0.5), 400);
    },
  };
}
