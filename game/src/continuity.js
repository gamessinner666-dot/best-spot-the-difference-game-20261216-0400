// MATCHCUT core continuity engine: spot hit evaluation, 6-notch China-marker wax economy,
// Take C Retake Splice (Reels III-IV), [F] Optical Flicker, 2-stage hint & Department Verdict.

import { playFindChime, playMissThud, playHintClick, playReelComplete } from './audio.js';
import { triggerTimeBite } from './lamp-gate.js';
import { spawnWaxParticles } from './marks-hints.js';

export function createRunState(mode = 'feature', setIndex = 0) {
  const reel = Math.floor(setIndex / 3);
  return {
    mode, setIndex, reelIndex: reel, reelRoman: ['I', 'II', 'III', 'IV'][reel] || 'I',
    setName: '', setSubtitle: '', seed: 1962 + setIndex * 97, slips: [], reserveSlips: [],
    foundIds: [], foundMeta: new Map(), timeMax: 75, timeLeft: 75, coldGateLeft: 0,
    wax: 6, waxMax: 6, streak: 0, bestStreak: 0, score: 0, misses: 0, hintsUsed: 0,
    heroFound: 0, totalFoundRun: 0, totalMissesRun: 0, setsCleared: [], stamps: new Set(),
    syncCrosshair: true, loupeHeld: false, loupePinned: false, paused: false, phase: 'playing',
    activeHint: null, flicker: null, spliceActive: false, splicedSlipId: null,
    verdictPicked: null, lastMiss: null, timeBite: null, missFlash: 0, statusBanner: null,
    particles: [], lastTickSec: 99,
  };
}

export function evaluateSpotClick(state, layout, side, px, py, onSplice = null) {
  if (state.phase !== 'playing' || state.paused) return { outcome: 'ignored' };
  let best = null, bestD = 1e9;
  for (const s of state.slips) {
    if (state.foundMeta.has(s.id)) continue;
    const d = Math.hypot(px - s.cx, py - s.cy);
    if (d <= Math.max(25, (s.radius || 20) + 12) && d < bestD) { best = s; bestD = d; }
  }
  if (best) {
    const order = state.foundIds.length + 1;
    state.foundIds.push(best.id); state.foundMeta.set(best.id, { order, age: 0 });
    state.streak++; state.bestStreak = Math.max(state.bestStreak, state.streak); state.totalFoundRun++;
    if (state.activeHint?.slipId === best.id) state.activeHint = null;
    const pts = Math.round((best.hero ? 260 : 120) * (1 + Math.min(4, state.streak - 1) * 0.2) * (state.syncCrosshair ? 1 : 1.25));
    state.score += pts;
    if (state.mode !== 'zen') state.timeLeft = Math.min(state.timeMax, state.timeLeft + (state.mode === 'rush' ? 5 : best.timeBonus || 4));
    let waxUp = false;
    if (state.streak % 3 === 0 && state.wax < state.waxMax) { state.wax++; waxUp = true; }
    if (best.hero) {
      state.heroFound++; state.coldGateLeft = Math.max(state.coldGateLeft, 8);
      if (state.wax < state.waxMax) state.wax++;
      state.statusBanner = { kind: 'hero', text: `★ HERO SLIP: ${best.label.toUpperCase()} — COLD GATE 8s (+${pts})`, timer: 3.4 };
    } else {
      state.statusBanner = { kind: 'find', text: `#${order} ${best.label.toUpperCase()} — ${best.detail.toUpperCase()}${waxUp ? ' · +1 WAX' : ''}`, timer: 2.8 };
    }
    spawnWaxParticles(state.particles, layout, best, !!best.hero);
    playFindChime(state.streak, !!best.hero);
    if (!state.spliceActive && state.reelIndex >= 2 && state.foundIds.length === 5 && state.foundIds.length < state.slips.length) {
      if (triggerRetakeSplice(state) && onSplice) onSplice();
    }
    if (state.foundIds.length >= state.slips.length) {
      const acc = Math.round((state.slips.length / Math.max(1, state.slips.length + state.misses)) * 100);
      const rec = { setIndex: state.setIndex, name: state.setName, found: state.slips.length, accuracy: acc };
      const ei = state.setsCleared.findIndex((x) => x.setIndex === state.setIndex);
      if (ei >= 0) state.setsCleared[ei] = rec; else state.setsCleared.push(rec);
      checkEarnedStamps(state); playReelComplete();
      state.phase = state.mode === 'rush' ? 'set_clear' : ((state.setIndex + 1) % 3 === 0 ? 'reel_clear' : 'set_clear');
      return { outcome: 'set_complete', slip: best, pts };
    }
    return { outcome: 'find', slip: best, pts };
  }
  for (const s of state.slips) {
    if (state.foundMeta.has(s.id) && Math.hypot(px - s.cx, py - s.cy) <= Math.max(28, (s.radius || 20) + 12)) return { outcome: 'already_found' };
  }
  state.misses++; state.totalMissesRun++; state.streak = 0;
  if (state.wax > 0) state.wax--;
  const pen = state.mode !== 'zen' && state.coldGateLeft <= 0;
  if (pen) { state.timeLeft = Math.max(0, state.timeLeft - 4); triggerTimeBite(state, 4); }
  else state.missFlash = 0.7;
  state.lastMiss = { x: px, y: py, side, timer: 1.25, penalized: pen };
  state.statusBanner = { kind: 'miss', text: pen ? 'CONTINUITY HOLDS — −1 WAX · −4s LAMP HEAT' : 'CONTINUITY HOLDS — NO LAMP PENALTY', timer: 2.0 };
  playMissThud();
  return { outcome: 'miss' };
}

export function triggerRetakeSplice(state) {
  const unfoundIdx = state.slips.findIndex((s) => !state.foundMeta.has(s.id) && !s.hero);
  const alt = state.reserveSlips.find((r) => !state.slips.some((s) => s.nodeId === r.nodeId));
  if (unfoundIdx < 0 || !alt) return false;
  if (state.activeHint?.slipId === state.slips[unfoundIdx].id) state.activeHint = null;
  state.slips[unfoundIdx] = { ...alt, spliced: true };
  state.spliceActive = true; state.splicedSlipId = alt.id;
  state.statusBanner = { kind: 'splice', text: 'TAKE C SPLICED — AN UNFOUND PROP SHIFTED ON RETAKE', timer: 3.4 };
  playHintClick(2);
  return true;
}

export function activateApertureFlicker(state, pointer) {
  if (state.phase !== 'playing' || state.paused) return false;
  if (state.mode !== 'zen' && state.wax <= 0) {
    state.statusBanner = { kind: 'miss', text: 'NO WAX FOR FLICKER — CHAIN 3 FINDS FOR +1 WAX', timer: 2.2 };
    playMissThud(); return false;
  }
  if (state.mode !== 'zen') state.wax--;
  state.flicker = { x: pointer.inside ? pointer.x : 296, y: pointer.inside ? pointer.y : 292, timer: 1.8, maxTimer: 1.8 };
  state.statusBanner = { kind: 'find', text: 'SHUTTER FLICKER ACTIVE — OPTICAL A/B BLINK COMPARATOR', timer: 2.0 };
  playHintClick(2); return true;
}

export function activateHintBracket(state, panelW = 592, panelH = 584) {
  if (state.phase !== 'playing' || state.paused) return false;
  const unfound = state.slips.filter((s) => !state.foundMeta.has(s.id));
  if (!unfound.length) return false;
  if (state.activeHint && !state.foundMeta.has(state.activeHint.slipId) && state.activeHint.stage === 1) {
    const t = unfound.find((s) => s.id === state.activeHint.slipId);
    if (t) {
      state.activeHint = { slipId: t.id, cx: t.cx, cy: t.cy, stage: 2, timer: 6.0 };
      state.statusBanner = { kind: 'find', text: `VIEWFINDER LOCKED — CHECK ${departmentOf(t)}`, timer: 2.4 };
      playHintClick(2); return true;
    }
  }
  if (state.mode !== 'zen' && state.wax <= 0) {
    state.statusBanner = { kind: 'miss', text: 'NO WAX LEFT — CHAIN 3 CLEAN FINDS FOR +1 WAX', timer: 2.2 };
    playMissThud(); return false;
  }
  const pick = [...unfound].sort((a, b) => (b.tier || 1) - (a.tier || 1) || (b.hero ? 1 : 0) - (a.hero ? 1 : 0))[0];
  if (state.mode !== 'zen') state.wax--;
  state.hintsUsed++;
  const ang = ((pick.cx * 17 + pick.cy * 31) % 360) * (Math.PI / 180);
  state.activeHint = {
    slipId: pick.id, cx: Math.max(66, Math.min(panelW - 66, pick.cx + Math.cos(ang) * 15)),
    cy: Math.max(66, Math.min(panelH - 66, pick.cy + Math.sin(ang) * 15)), stage: 1, timer: 7.5,
  };
  state.statusBanner = { kind: 'find', text: 'VIEWFINDER CROP ACTIVE — PRESS [H] AGAIN TO TIGHTEN FREE', timer: 2.6 };
  playHintClick(1); return true;
}

export function evaluateDepartmentVerdict(state, dept) {
  if (state.verdictPicked) return false;
  const counts = departmentCounts(state), topN = Math.max(...Object.values(counts).map((x) => x.total));
  state.verdictPicked = dept;
  if (topN > 0 && counts[dept]?.total === topN) { state.score += 500; state.stamps.add('CHIEF AUDITOR'); return true; }
  return false;
}

export function departmentCounts(state) {
  const out = { PROPS: { f: 0, total: 0 }, TEXT: { f: 0, total: 0 }, RIGGING: { f: 0, total: 0 }, REFLECT: { f: 0, total: 0 } };
  for (const s of state.slips) {
    const d = departmentOf(s); out[d].total++;
    if (state.foundMeta.has(s.id)) out[d].f++;
  }
  return out;
}

export function departmentOf(slip) {
  const c = slip.category;
  if (c === 'inscription') return 'TEXT';
  if (c === 'orientation' || c === 'count') return 'RIGGING';
  if (c === 'reflection' || c === 'material') return 'REFLECT';
  return 'PROPS';
}

export function advanceContinuityClock(state, dt) {
  for (const m of state.foundMeta.values()) m.age += dt;
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 155 * dt; p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  let dirty = false;
  if (state.lastMiss && (state.lastMiss.timer -= dt) <= 0) state.lastMiss = null;
  if (state.timeBite && (state.timeBite.timer -= dt) <= 0) state.timeBite = null;
  if (state.flicker && (state.flicker.timer -= dt) <= 0) { state.flicker = null; dirty = true; }
  if (state.missFlash > 0) state.missFlash = Math.max(0, state.missFlash - dt * 2.4);
  if (state.statusBanner && (state.statusBanner.timer -= dt) <= 0) state.statusBanner = null;
  if (state.activeHint && (state.activeHint.timer -= dt) <= 0) state.activeHint = null;
  if (state.phase !== 'playing' || state.paused || state.mode === 'zen') return dirty;
  if (state.coldGateLeft > 0) { state.coldGateLeft = Math.max(0, state.coldGateLeft - dt); return dirty || state.coldGateLeft === 0; }
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) { state.phase = 'burned'; return true; }
  return dirty;
}

export function checkEarnedStamps(state) {
  if (state.misses === 0) state.stamps.add('CLEAN CUT');
  if (state.heroFound > 0) state.stamps.add('COLD GATE');
  if (state.wax === state.waxMax) state.stamps.add('SHARP PENCIL');
  if (state.bestStreak >= 6) state.stamps.add('CONTINUITY PRO');
  if (!state.syncCrosshair) state.stamps.add('PURIST EYE');
  if (state.hintsUsed === 0) state.stamps.add('NO-HINT REEL');
  if (state.timeLeft >= state.timeMax * 0.45) state.stamps.add('COOL LAMP');
  if (state.setsCleared.length >= 3) state.stamps.add('REEL MASTER');
  if (state.spliceActive) state.stamps.add('TAKE C SURVIVOR');
  if (state.totalFoundRun >= 25) state.stamps.add('CHIEF CONTINUITY');
}

export function computeSetGrade(state) {
  const acc = state.slips.length / Math.max(1, state.slips.length + state.misses);
  return acc >= 0.96 && state.hintsUsed === 0 ? 'S' : acc >= 0.85 ? 'A' : acc >= 0.7 ? 'B' : 'C';
}