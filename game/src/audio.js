// audio.js — procedural WebAudio for the cottage: rain and wind outside,
// the clock's tick, brass clicks, lock clunks and the dawn chime.
// Everything is synthesized; the game ships no sound files.

let ctx = null;
let master = null;
let muted = false;
let rainNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}
export function isMuted() { return muted; }

function noiseBuffer(seconds = 2) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.03 * white) / 1.03;
    data[i] = last * 3.2;
  }
  return buf;
}

export function startStorm() {
  if (!ensureAudio() || rainNodes) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3);
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = 0.16;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(lp); lp.connect(g); g.connect(master);
  src.start(); lfo.start();
  rainNodes = { src, g };
}

export function calmStorm() {
  if (rainNodes && ctx) rainNodes.g.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 2.5);
}

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, { freq = 1800, gain = 0.18, type = 'bandpass', delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(1);
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t); src.stop(t + dur + 0.05);
}

export const sfx = {
  click() { noiseBurst(0.06, { freq: 2600, gain: 0.12 }); },
  pickup() { tone(660, 0.14, { gain: 0.14 }); tone(990, 0.2, { gain: 0.12, delay: 0.07 }); },
  dialTurn() { noiseBurst(0.045, { freq: 3400, gain: 0.1 }); tone(190, 0.05, { type: 'square', gain: 0.03 }); },
  dialSet() { noiseBurst(0.09, { freq: 1500, gain: 0.2 }); tone(320, 0.12, { type: 'triangle', gain: 0.16 }); },
  wrong() { tone(140, 0.32, { type: 'sawtooth', gain: 0.07, slideTo: 96 }); noiseBurst(0.16, { freq: 420, gain: 0.14, type: 'lowpass' }); },
  unlock() {
    noiseBurst(0.1, { freq: 1200, gain: 0.22 });
    tone(520, 0.16, { type: 'triangle', gain: 0.18, delay: 0.08 });
    tone(780, 0.3, { type: 'triangle', gain: 0.16, delay: 0.18 });
    noiseBurst(0.28, { freq: 300, gain: 0.16, type: 'lowpass', delay: 0.2 });
  },
  drawer() { noiseBurst(0.4, { freq: 500, gain: 0.12, type: 'lowpass' }); },
  paper() { noiseBurst(0.22, { freq: 4200, gain: 0.07, type: 'highpass' }); },
  purr() { for (let i = 0; i < 6; i++) tone(58, 0.16, { type: 'sawtooth', gain: 0.05, delay: i * 0.19 }); },
  tick() { noiseBurst(0.03, { freq: 3000, gain: 0.035 }); },
  lever() { noiseBurst(0.12, { freq: 900, gain: 0.2 }); tone(210, 0.14, { type: 'square', gain: 0.05 }); },
  signalBlast(long) {
    const dur = long ? 0.85 : 0.32;
    tone(392, dur, { type: 'triangle', gain: 0.22 });
    tone(587, dur, { type: 'sine', gain: 0.1 });
  },
  doorOpen() {
    noiseBurst(1.1, { freq: 260, gain: 0.18, type: 'lowpass' });
    tone(98, 1.2, { type: 'sawtooth', gain: 0.05, slideTo: 147 });
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.9, { gain: 0.13, delay: 0.55 + i * 0.16 }));
  },
  thunder() {
    noiseBurst(1.6, { freq: 140, gain: 0.24, type: 'lowpass' });
    noiseBurst(0.5, { freq: 2400, gain: 0.06, type: 'highpass' });
  },
};
