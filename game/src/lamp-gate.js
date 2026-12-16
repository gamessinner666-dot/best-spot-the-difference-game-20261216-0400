// Diegetic 70mm celluloid bezel & tungsten projector-lamp pressure frame.
// Masked Take A/B tags, symmetrical perimeter burn-tracks, capillary spine, corner scorch & time-bite.

export function drawDiegeticLampFrame(ctx, layout, state, nowSec) {
  const { frameW, frameH, panelA, panelB } = layout;
  const ratio = state.mode === 'zen' ? 1 : Math.max(0, Math.min(1, state.timeLeft / state.timeMax));
  const cold = state.coldGateLeft > 0;
  const urgent = state.mode !== 'zen' && !cold && (ratio <= 0.26 || state.timeLeft <= 18);
  const warn = state.mode !== 'zen' && !cold && !urgent && ratio <= 0.56;
  const pulse = urgent ? 0.5 + 0.5 * Math.sin(nowSec * 7.2) : 0;

  ctx.save();
  rr(ctx, 0, 0, frameW, frameH, 8);
  const bg = ctx.createLinearGradient(0, 0, 0, frameH);
  bg.addColorStop(0, '#27221E'); bg.addColorStop(0.5, '#1E1A17'); bg.addColorStop(1, '#171412');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = cold ? 'rgba(122,206,240,.65)' : urgent ? `rgba(235,76,56,${0.55 + pulse * 0.35})` : 'rgba(164,132,82,.42)';
  ctx.lineWidth = 1.25; ctx.stroke();

  drawSprockets(ctx, layout, cold, urgent);
  for (const p of [panelA, panelB]) {
    ctx.fillStyle = '#110F0D'; ctx.fillRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
    ctx.strokeStyle = 'rgba(255,245,224,.12)'; ctx.lineWidth = 1; ctx.strokeRect(p.x - 1.5, p.y - 1.5, p.w + 3, p.h + 3);
  }
  drawPerimeterTracks(ctx, layout, state, ratio, cold, warn, urgent, pulse);
  drawCenterSpine(ctx, layout, state, ratio, cold, warn, urgent, pulse);
  drawTopBezelMasks(ctx, layout, state, cold, warn, urgent, pulse);
  drawBottomBezelStrip(ctx, layout, state, cold, urgent);
  ctx.restore();
}

export function drawFrameScorchOverlay(ctx, layout, state, nowSec) {
  const { panelA, panelB } = layout;
  const ratio = state.mode === 'zen' ? 1 : Math.max(0, Math.min(1, state.timeLeft / state.timeMax));
  if (state.coldGateLeft > 0) {
    const a = Math.min(1, state.coldGateLeft / 1.5) * 0.58;
    for (const p of [panelA, panelB]) { ctx.save(); ctx.strokeStyle = `rgba(116,212,248,${a})`; ctx.lineWidth = 3; ctx.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3); ctx.restore(); }
    return;
  }
  if (state.missFlash > 0) {
    for (const p of [panelA, panelB]) { ctx.save(); ctx.strokeStyle = `rgba(232,62,46,${Math.min(1, state.missFlash) * 0.65})`; ctx.lineWidth = 3.5; ctx.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3); ctx.restore(); }
  }
  if (state.mode === 'zen' || ratio > 0.42) return;
  const heat = Math.min(1, (0.42 - ratio) / 0.34), breath = 0.88 + 0.12 * Math.sin(nowSec * 6.5);
  for (const p of [panelA, panelB]) {
    ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
    const cx = p.x + p.w * 0.5, cy = p.y + p.h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, Math.min(p.w, p.h) * (0.48 - heat * 0.08), cx, cy, Math.hypot(p.w, p.h) * 0.52);
    g.addColorStop(0, 'rgba(232,72,34,0)'); g.addColorStop(0.68, `rgba(232,102,34,${0.12 * heat * breath})`); g.addColorStop(1, `rgba(210,42,24,${0.34 * heat * breath})`);
    ctx.fillStyle = g; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = `rgba(242,74,46,${(0.25 + 0.45 * heat) * breath})`; ctx.lineWidth = 2.2; ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    ctx.restore();
  }
}

export function triggerTimeBite(state, lost) {
  state.timeBite = { lost, fromRatio: Math.max(0, Math.min(1, (state.timeLeft + lost) / state.timeMax)), toRatio: Math.max(0, Math.min(1, state.timeLeft / state.timeMax)), timer: 1.4 };
  state.missFlash = 0.9;
}

export function formatClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawSprockets(ctx, { frameW, frameH }, cold, urgent) {
  ctx.fillStyle = '#100E0C'; ctx.strokeStyle = cold ? 'rgba(116,206,242,.25)' : urgent ? 'rgba(235,78,52,.25)' : 'rgba(130,108,76,.18)'; ctx.lineWidth = 0.8;
  for (let i = 0; i <= 26; i++) { const x = 44 + (i / 26) * (frameW - 88); if (Math.abs(x - frameW * 0.5) < 62) continue; rr(ctx, x - 5, frameH - 9, 10, 5, 1.5); ctx.fill(); ctx.stroke(); }
}

function drawPerimeterTracks(ctx, { frameW, panelA }, state, ratio, cold, warn, urgent, pulse) {
  const midX = frameW * 0.5, railY = 14, leftX = 7, rightX = frameW - 7, botY = panelA.y + panelA.h - 2;
  const topLen = (midX - 46) - leftX, sideLen = botY - railY, totalLen = topLen + sideLen;
  for (const sign of [-1, 1]) {
    const startX = midX + sign * 46, cornerX = sign < 0 ? leftX : rightX;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(startX, railY); ctx.lineTo(cornerX, railY); ctx.lineTo(cornerX, botY);
    ctx.strokeStyle = '#0F0D0B'; ctx.lineWidth = 6.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,210,.08)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(138,114,72,.45)';
    for (let i = 1; i < 8; i++) {
      const pt = armPt(i / 8, totalLen, topLen, startX, cornerX, railY, sign); ctx.beginPath();
      if (pt.v) { ctx.moveTo(pt.x - 4, pt.y); ctx.lineTo(pt.x + 4, pt.y); } else { ctx.moveTo(pt.x, pt.y - 4); ctx.lineTo(pt.x, pt.y + 4); }
      ctx.stroke();
    }
    if (state.timeBite?.timer > 0) {
      ctx.save(); ctx.strokeStyle = `rgba(255,82,62,${Math.min(1, state.timeBite.timer / 0.85) * 0.82})`; ctx.lineWidth = 5.5; ctx.setLineDash([4, 3]);
      armSeg(ctx, state.timeBite.toRatio, state.timeBite.fromRatio, totalLen, topLen, startX, cornerX, railY, sign); ctx.restore();
    }
    if (ratio > 0.004) {
      ctx.strokeStyle = cold ? '#78D2F5' : urgent ? (pulse > 0.5 ? '#FF5E47' : '#E23B2B') : warn ? '#EA8C34' : '#E5B44B'; ctx.lineWidth = 4.6;
      armSeg(ctx, 0, ratio, totalLen, topLen, startX, cornerX, railY, sign);
      ctx.strokeStyle = cold ? '#DDF6FF' : '#FFF1C6'; ctx.globalAlpha = 0.52; ctx.lineWidth = 1.3;
      armSeg(ctx, 0, ratio, totalLen, topLen, startX, cornerX, railY, sign); ctx.globalAlpha = 1;
      const tip = armPt(ratio, totalLen, topLen, startX, cornerX, railY, sign);
      ctx.fillStyle = cold ? '#B8EEFF' : '#F8D47C'; ctx.strokeStyle = '#14110E'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tip.x, tip.y, 4.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCenterSpine(ctx, { spineX, spineW, panelA }, state, ratio, cold, warn, urgent, pulse) {
  const cx = spineX + spineW * 0.5, topY = panelA.y + 10, botY = panelA.y + panelA.h - 10, h = botY - topY;
  rr(ctx, cx - 3.5, topY, 7, h, 3.5); ctx.fillStyle = '#0E0C0A'; ctx.fill(); ctx.strokeStyle = 'rgba(164,134,84,.28)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = 'rgba(176,152,114,.34)';
  for (let y = topY + 56; y < botY - 20; y += 72) { ctx.beginPath(); ctx.moveTo(cx - 10, y); ctx.lineTo(cx - 5, y); ctx.moveTo(cx + 5, y); ctx.lineTo(cx + 10, y); ctx.stroke(); }
  const fillH = Math.max(0, h * ratio);
  if (fillH > 2) {
    const g = ctx.createLinearGradient(0, botY - fillH, 0, botY);
    const [c0, c1] = cold ? ['#B9F0FF', '#4EAED8'] : urgent ? [pulse > 0.5 ? '#FF795E' : '#F24D3A', '#B8261A'] : warn ? ['#F5B856', '#D66E24'] : ['#F5D37A', '#B8842B'];
    g.addColorStop(0, c0); g.addColorStop(1, c1); rr(ctx, cx - 2.3, botY - fillH, 4.6, fillH, 2.3); ctx.fillStyle = g; ctx.fill();
  }
  if (state.activeHint) {
    const hy = panelA.y + state.activeHint.cy; ctx.fillStyle = '#F5C445'; ctx.strokeStyle = '#181410'; ctx.lineWidth = 1.2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 11, hy); ctx.lineTo(cx + s * 5, hy - 4.5); ctx.lineTo(cx + s * 5, hy + 4.5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  }
}

function drawTopBezelMasks(ctx, { frameW, panelA, panelB }, state, cold, warn, urgent, pulse) {
  const midX = frameW * 0.5, mono = '700 10px "Cascadia Mono",Consolas,ui-monospace,monospace';
  const drawTag = (x, text) => {
    ctx.save(); ctx.font = mono; const tw = ctx.measureText(text).width + 16;
    rr(ctx, x, 5, tw, 18, 3); ctx.fillStyle = '#151210'; ctx.fill(); ctx.strokeStyle = 'rgba(176,144,86,.45)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#E4D8C2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + tw * 0.5, 14.5); ctx.restore();
  };
  drawTag(panelA.x + 8, 'TAKE A · MASTER'); drawTag(panelB.x + panelB.w - 130, 'TAKE B · RESHOOT');
  rr(ctx, midX - 44, 3, 88, 22, 4); ctx.fillStyle = cold ? '#112531' : urgent ? '#2E1210' : '#14110E'; ctx.fill();
  ctx.strokeStyle = cold ? '#7CD4F8' : urgent ? (pulse > 0.5 ? '#FF6A52' : '#E03D2D') : warn ? '#E68B33' : '#B08944'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.font = '700 13.5px "Cascadia Mono",Consolas,ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = cold ? '#B5EEFF' : urgent ? '#FF7C66' : '#F6E2B3';
  ctx.fillText(state.mode === 'zen' ? 'ZEN ∞' : cold ? `❄ ${formatClock(state.timeLeft)}` : formatClock(state.timeLeft), midX, 14.5);
}

function drawBottomBezelStrip(ctx, { panelA, panelB }, state, cold, urgent) {
  const y = panelA.y + panelA.h + 13;
  ctx.font = '600 11px "Cascadia Mono",Consolas,ui-monospace,monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#B5A68F';
  const stTxt = state.streak >= 2 ? `  ·  STREAK ×${state.streak}` : '';
  ctx.fillText(`REEL ${state.reelRoman} · SET ${String(state.setIndex + 1).padStart(2, '0')} — ${state.setName.toUpperCase()}${stTxt}`, panelA.x + 4, y);
  ctx.textAlign = 'right';
  if (state.paused) { ctx.fillStyle = '#F6CE64'; ctx.fillText('PAUSED — PRESS [P] OR [ESC] TO RESUME', panelB.x + panelB.w - 4, y); }
  else if (cold) { ctx.fillStyle = '#8BE0FF'; ctx.fillText(`★ COLD GATE ACTIVE — LAMP FROZEN ${Math.ceil(state.coldGateLeft)}s`, panelB.x + panelB.w - 4, y); }
  else if (state.statusBanner?.timer > 0) { ctx.fillStyle = state.statusBanner.kind === 'miss' ? '#FF8A75' : state.statusBanner.kind === 'hero' ? '#9AE2FF' : '#F4CE74'; ctx.fillText(state.statusBanner.text, panelB.x + panelB.w - 4, y); }
  else if (urgent) { ctx.fillStyle = '#FF7E68'; ctx.fillText('LAMP OVERHEATING — CATCH A SLIP TO COOL THE GATE', panelB.x + panelB.w - 4, y); }
  else { ctx.fillStyle = '#928572'; ctx.fillText(state.syncCrosshair ? 'SYNC CROSSHAIR ON · RIGHT-CLICK OR [Z] FOR 2× LOUPE' : 'PURIST MODE (+25% BONUS) · [G] TO RESTORE SYNC', panelB.x + panelB.w - 4, y); }
}

const armPt = (u, tot, top, sx, cx, ry, s) => { const d = u * tot; return d <= top ? { x: sx + s * d, y: ry, v: false } : { x: cx, y: ry + (d - top), v: true }; };
function armSeg(ctx, u0, u1, tot, top, sx, cx, ry, s) {
  const d0 = Math.max(0, Math.min(1, u0)) * tot, d1 = Math.max(0, Math.min(1, u1)) * tot; if (d1 <= d0) return;
  ctx.beginPath();
  if (d0 <= top) { ctx.moveTo(sx + s * d0, ry); if (d1 <= top) ctx.lineTo(sx + s * d1, ry); else { ctx.lineTo(cx, ry); ctx.lineTo(cx, ry + (d1 - top)); } }
  else { ctx.moveTo(cx, ry + (d0 - top)); ctx.lineTo(cx, ry + (d1 - top)); }
  ctx.stroke();
}
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };