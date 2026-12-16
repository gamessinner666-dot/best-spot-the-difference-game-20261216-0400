// Procedural Web Audio foley: China-marker wax scratch, pentatonic marimba chimes, Cold-Gate swell & projector ticks.

export function playFindChime(streak = 1, isHero = false) {
  const ctx = ensureAudio(); if (!ctx || state.muted) return;
  const now = ctx.currentTime, scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const base = scale[Math.min(scale.length - 1, Math.max(0, streak - 1))];
  playNoise(ctx, now, 0.045, 2200, 0.08);
  playTone(ctx, now + 0.02, base, 0.24, 'triangle', 0.14);
  playTone(ctx, now + 0.02, base * 2, 0.14, 'sine', 0.045);
  if (isHero) playColdGateSwell();
}

export function playColdGateSwell() {
  const ctx = ensureAudio(); if (!ctx || state.muted) return;
  [587.33, 880, 1174.66, 1479.98].forEach((f, i) => playTone(ctx, ctx.currentTime + i * 0.055, f, 0.55, 'sine', 0.09));
}

export function playMissThud() {
  const ctx = ensureAudio(); if (!ctx || state.muted) return;
  const now = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = 'triangle'; osc.frequency.setValueAtTime(165, now); osc.frequency.exponentialRampToValueAtTime(72, now + 0.13);
  g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  osc.connect(g).connect(ctx.destination); osc.start(now); osc.stop(now + 0.16);
  playNoise(ctx, now, 0.04, 650, 0.07);
}

export function playHintClick(stage = 1) {
  const ctx = ensureAudio(); if (!ctx || state.muted) return;
  const now = ctx.currentTime, f = stage === 1 ? 740 : 988;
  playTone(ctx, now, f, 0.11, 'sine', 0.08); playTone(ctx, now + 0.06, f * 1.25, 0.14, 'triangle', 0.06);
}

export function playReelComplete() {
  const ctx = ensureAudio(); if (!ctx || state.muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(ctx, ctx.currentTime + i * 0.08, f, 0.42, 'triangle', 0.12));
}

export function playEscapementTick(urgent = false) {
  const ctx = ensureAudio(); if (!ctx || state.muted) return;
  playNoise(ctx, ctx.currentTime, 0.018, urgent ? 3400 : 2100, urgent ? 0.055 : 0.03);
}

export function toggleAudioMute() { state.muted = !state.muted; return state.muted; }
export function isAudioMuted() { return state.muted; }

const state = { ctx: null, muted: false };

function ensureAudio() {
  if (typeof window === 'undefined') return null;
  if (!state.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; state.ctx = new C(); }
  if (state.ctx.state === 'suspended') state.ctx.resume().catch(() => {});
  return state.ctx;
}

function playTone(ctx, start, freq, dur, type, vol) {
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.001, start); g.gain.linearRampToValueAtTime(vol, start + 0.012); g.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(g).connect(ctx.destination); osc.start(start); osc.stop(start + dur + 0.02);
}

function playNoise(ctx, start, dur, cutoff, vol) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur)), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; flt.type = 'bandpass'; flt.frequency.value = cutoff; flt.Q.value = 1.6;
  g.gain.setValueAtTime(vol, start); g.gain.exponentialRampToValueAtTime(0.001, start + dur);
  src.connect(flt).connect(g).connect(ctx.destination); src.start(start);
}