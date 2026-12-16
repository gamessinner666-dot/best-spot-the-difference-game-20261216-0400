// Diegetic 70mm celluloid bezel & 5-stage tungsten projector-lamp thermal frame.
import { departmentCounts } from './continuity.js';

export function computeThermalStage(state) {
  if (state.coldGateLeft > 0) return { id: 0, label: 'COLD GATE', kelvin: '2400K', ratio: Math.max(0, Math.min(1, state.timeLeft / state.timeMax)), cold: true, urgent: false, warn: false };
  const r = state.mode === 'zen' ? 1 : Math.max(0, Math.min(1, state.timeLeft / state.timeMax));
  if (state.mode === 'zen' || r > 0.72) return { id: 1, label: 'COOL', kelvin: '3200K', ratio: r, cold: false, urgent: false, warn: false };
  if (r > 0.50) return { id: 2, label: 'WARM', kelvin: '3800K', ratio: r, cold: false, urgent: false, warn: false };
  if (r > 0.30) return { id: 3, label: 'AMBER', kelvin: '4400K', ratio: r, cold: false, urgent: false, warn: true };
  if (r > 0.14) return { id: 4, label: 'BLISTER', kelvin: '5100K', ratio: r, cold: false, urgent: true, warn: false };
  return { id: 5, label: 'SCORCH', kelvin: '5800K', ratio: r, cold: false, urgent: true, warn: false };
}

export function drawDiegeticLampFrame(ctx, layout, state, nowSec) {
  const { frameW, frameH, panelA, panelB } = layout, th = computeThermalStage(state), pulse = th.urgent ? 0.5 + 0.5 * Math.sin(nowSec * 7.2) : 0;
  ctx.save(); rr(ctx, 0, 0, frameW, frameH, 8);
  const bg = ctx.createLinearGradient(0, 0, 0, frameH);
  bg.addColorStop(0, th.cold ? '#1E252B' : th.urgent ? '#2D1D1A' : '#27221E'); bg.addColorStop(0.5, '#1E1A17'); bg.addColorStop(1, '#171412');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = th.cold ? 'rgba(116,216,252,.82)' : th.urgent ? `rgba(248,86,56,${0.68 + pulse * 0.3})` : 'rgba(164,132,82,.45)';
  ctx.lineWidth = th.urgent || th.cold ? 2 : 1.25; ctx.stroke();
  drawSprockets(ctx, layout, th, pulse);
  for (const p of [panelA, panelB]) {
    ctx.fillStyle = '#110F0D'; ctx.fillRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
    ctx.strokeStyle = th.cold ? 'rgba(124,220,255,.35)' : th.urgent ? 'rgba(255,112,72,.35)' : 'rgba(255,245,224,.14)';
    ctx.lineWidth = 1; ctx.strokeRect(p.x - 1.5, p.y - 1.5, p.w + 3, p.h + 3);
  }
  drawPerimeterTracks(ctx, layout, state, th, pulse); drawCenterSpine(ctx, layout, state, th, pulse);
  drawTopBezelMasks(ctx, layout, state, th, pulse); drawDepartmentLedgerStrip(ctx, layout, state, th); ctx.restore();
}

export function drawCelluloidBlisterOverlay(ctx, layout, state, nowSec) {
  const { panelA, panelB } = layout, th = computeThermalStage(state);
  if (th.cold) {
    const a = Math.min(1, Math.max(0.45, state.coldGateLeft / 2)) * 0.72;
    for (const p of [panelA, panelB]) {
      ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
      const g = ctx.createRadialGradient(p.x + p.w * .5, p.y + p.h * .5, Math.min(p.w, p.h) * .42, p.x + p.w * .5, p.y + p.h * .5, Math.hypot(p.w, p.h) * .53);
      g.addColorStop(0, 'rgba(120,218,255,0)'); g.addColorStop(1, `rgba(92,202,248,${.26 * a})`);
      ctx.fillStyle = g; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = `rgba(128,224,255,${a})`; ctx.lineWidth = 4; ctx.strokeRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4); ctx.restore();
    }
    return;
  }
  if (state.missFlash > 0) for (const p of [panelA, panelB]) { ctx.save(); ctx.strokeStyle = `rgba(236,64,46,${Math.min(1, state.missFlash) * .7})`; ctx.lineWidth = 4; ctx.strokeRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4); ctx.restore(); }
  if (th.id < 3) return;
  const heat = th.id >= 4 ? Math.min(1, .62 + (.30 - th.ratio) * 1.4) : .34, br = .9 + .1 * Math.sin(nowSec * 6.5);
  for (const p of [panelA, panelB]) {
    ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
    const cx = p.x + p.w * .5, cy = p.y + p.h * .5, g = ctx.createRadialGradient(cx, cy, Math.min(p.w, p.h) * (.44 - heat * .08), cx, cy, Math.hypot(p.w, p.h) * .52);
    g.addColorStop(0, 'rgba(240,80,32,0)'); g.addColorStop(.62, `rgba(238,118,36,${.18 * heat * br})`); g.addColorStop(1, `rgba(218,38,22,${.54 * heat * br})`);
    ctx.fillStyle = g; ctx.fillRect(p.x, p.y, p.w, p.h);
    if (th.id >= 4) {
      for (const [bx, by, r] of [[p.x + 14, p.y + 12, 22], [p.x + p.w - 16, p.y + 14, 24], [p.x + 16, p.y + p.h - 14, 26], [p.x + p.w - 14, p.y + p.h - 12, 24]]) {
        const bg = ctx.createRadialGradient(bx, by, 2, bx, by, r);
        bg.addColorStop(0, `rgba(255,214,108,${.48 * heat})`); bg.addColorStop(.55, `rgba(234,68,28,${.38 * heat})`); bg.addColorStop(1, 'rgba(200,32,18,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = `rgba(255,156,64,${.52 * heat * br})`;
      for (let sy = p.y + 24; sy < p.y + p.h - 20; sy += 44) { ctx.fillRect(p.x + 1, sy, 3.5, 14); ctx.fillRect(p.x + p.w - 4.5, sy, 3.5, 14); }
    }
    ctx.strokeStyle = `rgba(252,78,44,${(.38 + .52 * heat) * br})`; ctx.lineWidth = 3.2; ctx.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3); ctx.restore();
  }
}

export function drawDepartmentLedgerStrip(ctx, { panelA, panelB }, state, th) {
  const y = panelA.y + panelA.h + 13, dc = departmentCounts(state);
  ctx.font = '700 10.5px "Cascadia Mono",Consolas,monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#C9BC9E';
  ctx.fillText(`REEL ${state.reelRoman} · ${['PROPS', 'TEXT', 'RIGGING', 'REFLECT'].filter((k) => dc[k].total).map((k) => `${k} ${dc[k].f}/${dc[k].total}${dc[k].f === dc[k].total ? '✓' : ''}`).join(' · ')}`, panelA.x + 4, y);
  ctx.textAlign = 'right';
  if (state.paused) { ctx.fillStyle = '#F6CE64'; ctx.fillText('PAUSED — PRESS [P] OR [ESC] TO RESUME', panelB.x + panelB.w - 4, y); }
  else if (th.cold) { ctx.fillStyle = '#8BE4FF'; ctx.fillText(`❄ COLD GATE FROZEN (${Math.ceil(state.coldGateLeft)}s) · STREAK ×${state.streak} · SCORE ${state.score.toLocaleString('en-US')}`, panelB.x + panelB.w - 4, y); }
  else if (state.statusBanner?.timer > 0) { ctx.fillStyle = state.statusBanner.kind === 'miss' ? '#FF8A75' : state.statusBanner.kind === 'splice' ? '#FFD262' : state.statusBanner.kind === 'hero' ? '#9AE2FF' : '#F4CE74'; ctx.fillText(state.statusBanner.text, panelB.x + panelB.w - 4, y); }
  else if (th.urgent) { ctx.fillStyle = '#FF8268'; ctx.fillText(`LAMP ${th.label} (${th.kelvin}) — CATCH A SLIP TO COOL THE GATE`, panelB.x + panelB.w - 4, y); }
  else { ctx.fillStyle = '#9E907C'; ctx.fillText(`STREAK ×${state.streak} · [Z] 2× LOUPE · [F] SHUTTER FLICKER`, panelB.x + panelB.w - 4, y); }
}

export function triggerTimeBite(state, lost) {
  state.timeBite = { lost, fromRatio: Math.max(0, Math.min(1, (state.timeLeft + lost) / state.timeMax)), toRatio: Math.max(0, Math.min(1, state.timeLeft / state.timeMax)), timer: 1.4 };
  state.missFlash = 0.9;
}

export function formatClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawSprockets(ctx,{frameW,frameH},th,p){ctx.fillStyle='#100E0C';ctx.strokeStyle=th.cold?'rgba(116,214,252,.42)':th.urgent?`rgba(252,92,52,${.34+p*.28})`:'rgba(130,108,76,.18)';ctx.lineWidth=.9;for(let i=0;i<=26;i++){const x=44+(i/26)*(frameW-88);if(Math.abs(x-frameW*.5)<62)continue;rr(ctx,x-5,frameH-9,10,5,1.5);ctx.fill();ctx.stroke();}}
function drawPerimeterTracks(ctx,{frameW,panelA},st,th,p){
  const midX=frameW*.5,ry=14,lx=7,rx=frameW-7,by=panelA.y+panelA.h-2,top=(midX-54)-lx,tot=top+(by-ry);
  for(const s of[-1,1]){
    const sx=midX+s*54,cx=s<0?lx:rx;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(sx,ry);ctx.lineTo(cx,ry);ctx.lineTo(cx,by);ctx.strokeStyle='#0F0D0B';ctx.lineWidth=7.5;ctx.stroke();ctx.strokeStyle='rgba(255,240,210,.09)';ctx.lineWidth=1;ctx.stroke();
    ctx.strokeStyle='rgba(138,114,72,.45)';
    for(let i=1;i<8;i++){const pt=armPt(i/8,tot,top,sx,cx,ry,s);ctx.beginPath();if(pt.v){ctx.moveTo(pt.x-4,pt.y);ctx.lineTo(pt.x+4,pt.y);}else{ctx.moveTo(pt.x,pt.y-4);ctx.lineTo(pt.x,pt.y+4);}ctx.stroke();}
    if(st.timeBite?.timer>0){ctx.save();ctx.strokeStyle=`rgba(255,82,62,${Math.min(1,st.timeBite.timer/.85)*.9})`;ctx.lineWidth=6.2;ctx.setLineDash([4,3]);armSeg(ctx,st.timeBite.toRatio,st.timeBite.fromRatio,tot,top,sx,cx,ry,s);ctx.restore();}
    if(th.ratio>.004){
      ctx.strokeStyle=th.cold?'#78D8FF':th.urgent?(p>.5?'#FF6242':'#E63B28'):th.warn?'#EA8C34':'#E5B44B';ctx.lineWidth=th.urgent||th.cold?5.6:4.8;armSeg(ctx,0,th.ratio,tot,top,sx,cx,ry,s);
      ctx.strokeStyle=th.cold?'#E2F8FF':'#FFF1C6';ctx.globalAlpha=.6;ctx.lineWidth=1.5;armSeg(ctx,0,th.ratio,tot,top,sx,cx,ry,s);ctx.globalAlpha=1;
      const tip=armPt(th.ratio,tot,top,sx,cx,ry,s);ctx.fillStyle=th.cold?'#B8EEFF':'#F8D47C';ctx.strokeStyle='#14110E';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(tip.x,tip.y,4.5,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
}
function drawCenterSpine(ctx,{spineX,spineW,panelA},st,th,p){
  const cx=spineX+spineW*.5,ty=panelA.y+10,by=panelA.y+panelA.h-10,h=by-ty;
  rr(ctx,cx-3.8,ty,7.6,h,3.8);ctx.fillStyle='#0E0C0A';ctx.fill();ctx.strokeStyle='rgba(164,134,84,.32)';ctx.lineWidth=1;ctx.stroke();
  const fh=Math.max(0,h*th.ratio);
  if(fh>2){const g=ctx.createLinearGradient(0,by-fh,0,by),[c0,c1]=th.cold?['#C4F4FF','#48AEDD']:th.urgent?[p>.5?'#FF805E':'#F44D36','#B8261A']:th.warn?['#F5B856','#D66E24']:['#F5D37A','#B8842B'];g.addColorStop(0,c0);g.addColorStop(1,c1);rr(ctx,cx-2.6,by-fh,5.2,fh,2.6);ctx.fillStyle=g;ctx.fill();}
  if(st.activeHint){const hy=panelA.y+st.activeHint.cy;ctx.fillStyle='#FFD04A';ctx.strokeStyle='#181410';ctx.lineWidth=1.2;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*12,hy);ctx.lineTo(cx+s*5,hy-5);ctx.lineTo(cx+s*5,hy+5);ctx.closePath();ctx.fill();ctx.stroke();}}
}
function drawTopBezelMasks(ctx,{frameW,panelA,panelB},st,th,p){
  const midX=frameW*.5,tag=(x,t,ac='rgba(176,144,86,.48)',fg='#E4D8C2')=>{ctx.save();ctx.font='700 10px "Cascadia Mono",Consolas,monospace';const tw=ctx.measureText(t).width+16;rr(ctx,x,5,tw,18,3);ctx.fillStyle='#151210';ctx.fill();ctx.strokeStyle=ac;ctx.lineWidth=1.1;ctx.stroke();ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x+tw*.5,14.5);ctx.restore();};
  tag(panelA.x+8,'TAKE A · MASTER');tag(panelB.x+panelB.w-132,st.spliceActive?'TAKE C · SPLICED':'TAKE B · RESHOOT',st.spliceActive?'#F4B83E':'rgba(176,144,86,.48)',st.spliceActive?'#FFD875':'#E4D8C2');
  if(th.urgent||th.cold){ctx.save();ctx.globalAlpha=th.cold?.35:.42+p*.22;rr(ctx,midX-54,1,108,26,6);ctx.fillStyle=th.cold?'#56C8FA':'#FF4830';ctx.fill();ctx.restore();}
  rr(ctx,midX-50,2,100,24,4);ctx.fillStyle=th.cold?'#0E2938':th.urgent?'#38110E':'#14110E';ctx.fill();ctx.strokeStyle=th.cold?'#84DCFF':th.urgent?'#FF6A4E':th.warn?'#E68B33':'#C29A4E';ctx.lineWidth=1.8;ctx.stroke();
  ctx.font='700 15px "Cascadia Mono",Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=th.cold?'#C4F2FF':th.urgent?'#FF8A72':'#F8E6BA';
  ctx.fillText(st.mode==='zen'?'ZEN ∞':th.cold?`❄ ${formatClock(st.timeLeft)}`:formatClock(st.timeLeft),midX,14.5);
}
const armPt=(u,tot,top,sx,cx,ry,s)=>{const d=u*tot;return d<=top?{x:sx+s*d,y:ry,v:false}:{x:cx,y:ry+(d-top),v:true};};
function armSeg(ctx,u0,u1,tot,top,sx,cx,ry,s){const d0=Math.max(0,Math.min(1,u0))*tot,d1=Math.max(0,Math.min(1,u1))*tot;if(d1<=d0)return;ctx.beginPath();if(d0<=top){ctx.moveTo(sx+s*d0,ry);if(d1<=top)ctx.lineTo(sx+s*d1,ry);else{ctx.lineTo(cx,ry);ctx.lineTo(cx,ry+(d1-top));}}else{ctx.moveTo(cx,ry+(d0-top));ctx.lineTo(cx,ry+(d1-top));}ctx.stroke();}
const rr=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);};