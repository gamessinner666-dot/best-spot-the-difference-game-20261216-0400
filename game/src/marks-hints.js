// Tactile China-marker grease-pencil loops, wax sparks, 2-stage golden viewfinder hint,
// forgiving miss smudges, synced reticle & 2.0x dual brass optical loupe.

import { hash32, mulberry32 } from './medium.js';

export function drawWaxRing(ctx, panel, slip, orderIndex, ageSec, allSlips) {
  const cx = panel.x + slip.cx, cy = panel.y + slip.cy, r = Math.max(20, Math.min(32, (slip.radius || 20) + 7));
  const eased = 1 - Math.pow(1 - Math.min(1, ageSec / 0.28), 3), isFresh = ageSec < 1.35, isHero = !!slip.hero;
  ctx.save();
  const rng = mulberry32(hash32(1962 + orderIndex * 31, slip.id));
  const totalAngle = Math.PI * 2.16 * eased, startAngle = -Math.PI * 0.62 + (rng() - 0.5) * 0.28, steps = Math.max(10, Math.round(32 * eased));
  const trace = (dr = 0, drift = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = startAngle + totalAngle * t;
      const rr = r + dr + Math.sin(t * Math.PI * 5 + orderIndex) * 1.3 + Math.cos(t * Math.PI * 3) * 0.85 + (t > 0.88 ? (t - 0.88) * 26 : 0);
      const px = cx + Math.cos(a) * rr + drift, py = cy + Math.sin(a) * rr + drift * 0.6;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  trace(0); ctx.strokeStyle = isHero ? 'rgba(20,26,36,.78)' : 'rgba(20,14,12,.74)'; ctx.lineWidth = 6.2; ctx.stroke();
  if (isHero) { trace(1.6); ctx.strokeStyle = 'rgba(130,218,252,.45)'; ctx.lineWidth = 5; ctx.stroke(); }
  trace(0); ctx.strokeStyle = isHero ? '#F4BE3F' : '#E43A2C'; ctx.lineWidth = 4.0; ctx.stroke();
  trace(0.7, 0.5); ctx.strokeStyle = isHero ? 'rgba(255,240,178,.68)' : 'rgba(255,114,92,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  trace(-1.6); ctx.strokeStyle = 'rgba(255,246,224,.88)'; ctx.lineWidth = 1.15; ctx.stroke();

  if (isFresh && eased >= 0.65) {
    const t = Math.min(1, ageSec / 1.35), a = (1 - t * 0.75) * 0.75;
    ctx.strokeStyle = isHero ? `rgba(126,218,252,${a})` : `rgba(246,200,84,${a})`; ctx.lineWidth = 1.75; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(cx, cy, r + 8 + t * 12, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  if (eased > 0.7) {
    const q = pickBadgeAngle(slip, panel, allSlips), bx = cx + Math.cos(q) * (r + 3), by = cy + Math.sin(q) * (r + 3);
    ctx.fillStyle = '#181411'; ctx.strokeStyle = isHero ? '#F4B93B' : '#E63B2E'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(bx, by, 9.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF5DC'; ctx.font = '700 10.5px "Cascadia Mono",Consolas,ui-monospace,monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(isHero ? '★' : String(orderIndex), bx, by + 0.5);
    if (isFresh && panel.side === 'B') {
      drawPill(ctx, Math.max(panel.x + 62, Math.min(panel.x + panel.w - 62, cx)), Math.max(panel.y + 18, cy - r - 17), isHero ? '★ COLD GATE +1 WAX' : `+${slip.timeBonus || 4}s`, isHero ? '#7ED6FA' : '#F6CE6C');
    }
  }
  ctx.restore();
}

export function drawHintBracket(ctx, panel, hint, nowSec) {
  if (!hint) return;
  const cx = panel.x + hint.cx, cy = panel.y + hint.cy, r = (hint.stage >= 2 ? 28 : 48) + Math.sin(nowSec * 4.5) * 2.5;
  ctx.save();
  const w = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.08);
  w.addColorStop(0, 'rgba(255,232,140,.28)'); w.addColorStop(0.75, 'rgba(255,216,108,.12)'); w.addColorStop(1, 'rgba(255,216,108,0)');
  ctx.fillStyle = w; ctx.beginPath(); ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2); ctx.fill();
  for (const [col, lw] of [['rgba(18,14,11,.92)', 6.6], ['#FFD04A', 3.4]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const a0 = k * Math.PI * 0.5 + 0.22; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + 0.72); ctx.stroke(); }
  }
  ctx.fillStyle = '#F6CE64'; ctx.strokeStyle = '#181410'; ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI * 0.5, tx = cx + Math.cos(a) * (r - 1), ty = cy + Math.sin(a) * (r - 1);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
    ctx.lineTo(tx - Math.sin(a) * 3.5, ty + Math.cos(a) * 3.5); ctx.lineTo(tx + Math.sin(a) * 3.5, ty - Math.cos(a) * 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (panel.side === 'B') drawPill(ctx, Math.max(panel.x + 56, Math.min(panel.x + panel.w - 56, cx)), Math.min(panel.y + panel.h - 15, cy + r + 15), hint.stage >= 2 ? 'EXACT SLIP' : 'INSPECT ZONE', '#F5C854');
  ctx.restore();
}

export function drawMissSmudge(ctx, panel, miss) {
  if (!miss || miss.timer <= 0) return;
  const a = Math.min(1, miss.timer / 0.55), cx = panel.x + miss.x, cy = panel.y + miss.y, pri = miss.side === panel.side;
  ctx.save(); ctx.globalAlpha = pri ? a : a * 0.42; ctx.lineCap = 'round';
  for (const [col, lw] of [['rgba(20,15,13,.82)', 5.2], ['#E84534', 2.8]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8); ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 8, cy + 8); ctx.stroke();
  }
  if (pri) drawPill(ctx, Math.max(panel.x + 82, Math.min(panel.x + panel.w - 82, cx)), Math.max(panel.y + 18, cy - 22), miss.penalized === false ? 'CONTINUITY HOLDS' : 'CONTINUITY HOLDS · −4s', '#FF826E');
  ctx.restore();
}

export function drawSyncedReticle(ctx, layout, pointer, syncEnabled) {
  if (!pointer.inside) return;
  for (const p of syncEnabled ? [layout.panelA, layout.panelB] : [pointer.side === 'A' ? layout.panelA : layout.panelB]) {
    const mir = p.side !== pointer.side, cx = p.x + pointer.x, cy = p.y + pointer.y, rad = mir ? 13 : 10, arm = mir ? 20 : 15;
    ctx.save();
    for (const [col, lw] of [['rgba(18,14,11,.68)', 3.0], [mir ? '#F6CA54' : '#FFF7E0', 1.5]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - arm, cy); ctx.lineTo(cx - 5, cy); ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + arm, cy); ctx.moveTo(cx, cy - arm); ctx.lineTo(cx, cy - 5); ctx.moveTo(cx, cy + 5); ctx.lineTo(cx, cy + arm); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawSyncedLoupe(ctx, layout, plateA, plateB, pointer) {
  if (!pointer.inside) return;
  const r = 48, sw = 48;
  for (const [panel, plate] of [[layout.panelA, plateA], [layout.panelB, plateB]]) {
    const lx = panel.x + pointer.x, ly = panel.y + pointer.y;
    ctx.save(); ctx.lineCap = 'round';
    for (const [col, lw] of [['#18130F', 10], ['#B8893E', 6.5]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(lx + r * 0.72, ly + r * 0.72); ctx.lineTo(lx + r * 1.18, ly + r * 1.18); ctx.stroke(); }
    ctx.fillStyle = 'rgba(12,10,8,.42)'; ctx.beginPath(); ctx.arc(lx + 4, ly + 5, r + 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#F5EFE2'; ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.drawImage(plate, pointer.x - sw * 0.5, pointer.y - sw * 0.5, sw, sw, lx - r, ly - r, r * 2, r * 2);
    const gl = ctx.createLinearGradient(lx - r, ly - r, lx + r * 0.4, ly + r * 0.4);
    gl.addColorStop(0, 'rgba(255,252,240,.28)'); gl.addColorStop(0.45, 'rgba(255,252,240,0)');
    ctx.fillStyle = gl; ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.strokeStyle = 'rgba(255,252,240,.42)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(lx, ly, r - 6, -Math.PI * 0.85, -Math.PI * 0.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,59,46,.62)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(lx - 7, ly); ctx.lineTo(lx + 7, ly); ctx.moveTo(lx, ly - 7); ctx.lineTo(lx, ly + 7); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, r + 2.5, 0, Math.PI * 2); ctx.strokeStyle = '#1A1511'; ctx.lineWidth = 6.2; ctx.stroke();
    ctx.strokeStyle = '#E4B34C'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(lx, ly, r + 0.5, 0, Math.PI * 2); ctx.strokeStyle = '#FFF0C2'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
}

export function drawWaxParticles(ctx, particles) {
  if (!particles.length) return;
  ctx.save();
  for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function spawnWaxParticles(particles, layout, slip, isHero) {
  const c1 = isHero ? '#8BE0FF' : '#E63B2E', c2 = isHero ? '#FFF2C2' : '#F5C451';
  for (const panel of [layout.panelA, layout.panelB]) {
    const cx = panel.x + slip.cx, cy = panel.y + slip.cy;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (i % 3) * 0.14, spd = 48 + (i % 4) * 26;
      particles.push({ x: cx + Math.cos(a) * 14, y: cy + Math.sin(a) * 14, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 14, size: 1.8 + (i % 3) * 0.9, color: i % 3 === 0 ? c2 : c1, life: 0.55 + (i % 3) * 0.12, maxLife: 0.68 });
    }
  }
}

function pickBadgeAngle(slip, panel, allSlips) {
  const r = (slip.radius || 20) + 10; let best = -Math.PI * 0.25, bs = -1e9;
  for (const a of [-Math.PI * 0.25, -Math.PI * 0.75, Math.PI * 0.25, Math.PI * 0.75]) {
    const bx = slip.cx + Math.cos(a) * r, by = slip.cy + Math.sin(a) * r; let sc = 0;
    if (bx < 18 || bx > panel.w - 18 || by < 18 || by > panel.h - 18) sc -= 500;
    for (const o of allSlips) if (o.id !== slip.id) { const d = Math.hypot(bx - o.cx, by - o.cy); if (d < 42) sc -= (42 - d) * 8; }
    if (sc > bs) { bs = sc; best = a; }
  }
  return best;
}

function drawPill(ctx, cx, cy, text, accent) {
  ctx.save(); ctx.font = '700 10.5px "Cascadia Mono",Consolas,ui-monospace,monospace';
  const pw = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(20,16,13,.93)'; ctx.strokeStyle = accent; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.roundRect(cx - pw * 0.5, cy - 9, pw, 18, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF5DF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + 0.5); ctx.restore();
}