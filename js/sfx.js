// Sound effects, synthesised with Web Audio (no audio files). Starts on the first click or key press.
const KEY = 'dgf-muted';
let ctx = null;
let muted = localStorage.getItem(KEY) === '1';

// ponytail: one oscillator per note, no mixer or samples; add a master gain only if levels need balancing.
function note(freq, start, dur, { type = 'sine', vol = 0.1, to = freq } = {}) {
  if (muted || !ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.linearRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}
const seq = (freqs, step, dur, opts) => freqs.forEach((f, i) => note(f, i * step, dur, opts));

const sounds = {
  click: () => note(620, 0, 0.05, { type: 'square', vol: 0.04 }),
  good: () => seq([523, 784], 0.09, 0.18, { type: 'triangle' }),
  bad: () => note(300, 0, 0.3, { type: 'sawtooth', vol: 0.06, to: 170 }),
  like: () => seq([880, 1175, 1568], 0.07, 0.15, { type: 'sine', vol: 0.07 }),
  dislike: () => seq([220, 196], 0.12, 0.16, { type: 'square', vol: 0.045 }),
  day: () => seq([523, 659, 784], 0.1, 0.2, { type: 'triangle' }),
  win: () => seq([523, 659, 784, 1047], 0.13, 0.3, { type: 'triangle', vol: 0.12 }),
  lose: () => seq([392, 330, 262, 196], 0.18, 0.32, { type: 'sawtooth', vol: 0.06 })
};

export function play(name) { sounds[name]?.(); }
export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  localStorage.setItem(KEY, muted ? '1' : '0');
  if (!muted) play('click');
  return muted;
}

// Browsers only allow audio after a user gesture, so build the context on the first one.
function unlock() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}
addEventListener('pointerdown', unlock, { capture: true });
addEventListener('keydown', unlock, { capture: true });
