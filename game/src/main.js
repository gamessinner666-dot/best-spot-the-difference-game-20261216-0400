// MATCHCUT main orchestrator — boots bench, binds 4 bench tools, runs 60fps loop & Take C splice.
import { createRunState, evaluateSpotClick, activateHintBracket, activateApertureFlicker, advanceContinuityClock, checkEarnedStamps, computeSetGrade, evaluateDepartmentVerdict } from './continuity.js';
import { drawDiegeticLampFrame, drawCelluloidBlisterOverlay, triggerTimeBite } from './lamp-gate.js';
import { drawWaxRing, drawHintBracket, drawApertureFlicker, drawMissSmudge, drawSyncedReticle, drawSyncedLoupe, drawWaxParticles } from './marks-hints.js';
import { buildPaperSubstrate } from './medium.js';
import { renderFilmPlate, auditPlateParity } from './painter.js';
import { toggleAudioMute, isAudioMuted, playEscapementTick } from './audio.js';
import { buildReelCatalog, dealSetSlips } from './scenes.js';

export function bootMatchcut() {
  const canvas = byId('stageCanvas'); if (!canvas) return;
  const layout = { frameW: 1240, frameH: 634, panelA: { side: 'A', x: 14, y: 26, w: 592, h: 584 }, spineX: 606, spineW: 28, panelB: { side: 'B', x: 634, y: 26, w: 592, h: 584 } };
  const app = { canvas, ctx: canvas.getContext('2d'), catalog: buildReelCatalog(), layout, paper: buildPaperSubstrate(592, 584, 1962), plateA: null, plateB: null, state: createRunState('feature', 0), pointer: { inside: false, side: 'A', x: 296, y: 292 }, keyCursor: { active: false, side: 'B', x: 296, y: 292 }, returnPhase: 'playing', frozenTimeSec: null, lastFrameMs: performance.now() };
  bindControls(app);
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'audit') { runParitySelfAudit(app); return; }
  if (shot) { setupShowcaseShot(app, shot); renderFrame(app, app.frozenTimeSec ?? 12.4); window.__MATCHCUT_READY__ = true; return; }
  loadFilmSet(app, 0, { resetRun: true }); app.state.phase = 'howto'; syncDomHud(app); startLoop(app); window.__MATCHCUT_READY__ = true;
}

export function loadFilmSet(app, setIndex, opts = {}) {
  const idx = ((setIndex % app.catalog.length) + app.catalog.length) % app.catalog.length, sc = app.catalog[idx], prev = app.state, mode = opts.mode || prev.mode, next = createRunState(mode, idx);
  next.syncCrosshair = prev.syncCrosshair;
  if (!opts.resetRun) { next.wax = Math.max(2, prev.wax); next.score = prev.score; next.setsCleared = prev.setsCleared; next.stamps = prev.stamps; next.totalFoundRun = prev.totalFoundRun; next.totalMissesRun = prev.totalMissesRun; next.bestStreak = prev.bestStreak; }
  next.setName = sc.name; next.setSubtitle = sc.subtitle; next.seed = sc.seed; next.timeMax = mode === 'rush' ? 90 : sc.timeLimit; next.timeLeft = opts.keepTimeLeft ?? next.timeMax;
  next.slips = dealSetSlips(sc, opts.slipCount || sc.defaultCount, sc.seed + (mode === 'daily' ? dailySeed() : 0) + (opts.reshootSeed || 0), opts.pinnedIds || null);
  next.reserveSlips = sc.slips.filter((s) => !next.slips.some((c) => c.id === s.id)).map((s) => ({ ...s }));
  app.state = next; rebuildFilmPlates(app, sc); syncDomHud(app);
}

export function rebuildFilmPlates(app, scene = app.catalog[app.state.setIndex]) {
  const m = new Map(app.state.slips.map((s) => [s.nodeId, s]));
  app.plateA = renderFilmPlate(592, 584, scene, 'A', m, app.paper);
  app.plateB = renderFilmPlate(592, 584, scene, 'B', m, app.paper);
  auditPlateParity(app.plateA, app.plateB, app.state.slips);
}

export function handleBoardClick(app, clientX, clientY) {
  const hit = mapClient(app, clientX, clientY); if (!hit) return;
  evaluateSpotClick(app.state, app.layout, hit.side, hit.x, hit.y, () => rebuildFilmPlates(app)); syncDomHud(app);
}

function bindControls(app) {
  const{canvas}=app;
  canvas.addEventListener('pointermove',(e)=>{const h=mapClient(app,e.clientX,e.clientY);if(h){app.pointer={inside:true,side:h.side,x:h.x,y:h.y};app.keyCursor.active=false;}else app.pointer.inside=false;});
  canvas.addEventListener('pointerleave',()=>{app.pointer.inside=false;app.state.loupeHeld=false;});
  canvas.addEventListener('pointerdown',(e)=>{if(e.button===2){app.state.loupeHeld=true;return;}if(e.button===0)handleBoardClick(app,e.clientX,e.clientY);});
  canvas.addEventListener('pointerup',(e)=>{if(e.button===2)app.state.loupeHeld=false;});
  canvas.addEventListener('contextmenu',(e)=>e.preventDefault());
  window.addEventListener('keydown',(e)=>{
    const k=e.key.toLowerCase();
    if(k==='h'){e.preventDefault();activateHintBracket(app.state,592,584);syncDomHud(app);}
    else if(k==='z'){e.preventDefault();app.state.loupePinned=!app.state.loupePinned;syncDomHud(app);}
    else if(k==='f'){e.preventDefault();activateApertureFlicker(app.state,app.pointer);syncDomHud(app);}
    else if(k==='g'){e.preventDefault();app.state.syncCrosshair=!app.state.syncCrosshair;syncDomHud(app);}
    else if(k==='m'){e.preventDefault();toggleAudioMute();syncDomHud(app);}
    else if(k==='r'){e.preventDefault();loadFilmSet(app,app.state.setIndex,{reshootSeed:Date.now()%9973});app.state.phase='playing';syncDomHud(app);}
    else if(k==='?'||k==='/'){e.preventDefault();toggleGuide(app);syncDomHud(app);}
    else if(k==='escape'||k==='p'){if(app.state.phase==='howto')app.state.phase=app.returnPhase||'playing';else if(app.state.phase==='playing')app.state.paused=!app.state.paused;syncDomHud(app);}
    else if(k==='n'&&(app.state.phase==='set_clear'||app.state.phase==='reel_clear'))advanceNextSet(app);
    else if(app.state.phase==='playing'&&!app.state.paused){
      const step=e.shiftKey?36:16;let mv=false;
      if(k==='arrowleft'||k==='a'){app.keyCursor.x=Math.max(12,app.keyCursor.x-step);mv=true;}
      if(k==='arrowright'||k==='d'){app.keyCursor.x=Math.min(580,app.keyCursor.x+step);mv=true;}
      if(k==='arrowup'||k==='w'){app.keyCursor.y=Math.max(12,app.keyCursor.y-step);mv=true;}
      if(k==='arrowdown'||k==='s'){app.keyCursor.y=Math.min(572,app.keyCursor.y+step);mv=true;}
      if(mv){e.preventDefault();app.keyCursor.active=true;app.pointer={inside:true,side:'B',x:app.keyCursor.x,y:app.keyCursor.y};}
      else if((k==='enter'||k===' ')&&app.pointer.inside){e.preventDefault();evaluateSpotClick(app.state,app.layout,app.pointer.side,app.pointer.x,app.pointer.y,()=>rebuildFilmPlates(app));syncDomHud(app);}
    }
  });
  const ck={btnHint:()=>activateHintBracket(app.state,592,584),btnLoupe:()=>{app.state.loupePinned=!app.state.loupePinned;},btnFlicker:()=>activateApertureFlicker(app.state,app.pointer),btnSync:()=>{app.state.syncCrosshair=!app.state.syncCrosshair;},btnPrevSet:()=>{loadFilmSet(app,app.state.setIndex-1);app.state.phase='playing';},btnNextSet:()=>{loadFilmSet(app,app.state.setIndex+1);app.state.phase='playing';},btnReshoot:()=>{loadFilmSet(app,app.state.setIndex,{reshootSeed:Date.now()%9973});app.state.phase='playing';},btnAudio:()=>toggleAudioMute(),btnGuide:()=>toggleGuide(app),btnStartReel:()=>{app.state.phase=app.returnPhase||'playing';},btnCertNext:()=>advanceNextSet(app),btnCertReplay:()=>{loadFilmSet(app,app.state.setIndex,{reshootSeed:Date.now()%9973});app.state.phase='playing';},btnBurnRetry:()=>{loadFilmSet(app,app.state.setIndex);app.state.phase='playing';}};
  for(const[id,fn]of Object.entries(ck))byId(id)?.addEventListener('click',()=>{fn();syncDomHud(app);});
  document.querySelectorAll('[data-mode]').forEach((b)=>b.addEventListener('click',()=>{const kh=app.state.phase==='howto',m=b.getAttribute('data-mode');loadFilmSet(app,m==='daily'?dailySeed()%app.catalog.length:0,{resetRun:true,mode:m});app.state.phase=kh?'howto':'playing';syncDomHud(app);}));
  document.querySelectorAll('[data-dept]').forEach((b)=>b.addEventListener('click',()=>{evaluateDepartmentVerdict(app.state,b.getAttribute('data-dept'));syncDomHud(app);}));
}

function toggleGuide(app) {
  if(app.state.phase==='howto')app.state.phase=app.returnPhase||'playing';else{app.returnPhase=app.state.phase;app.state.phase='howto';}
}

function advanceNextSet(app) {
  loadFilmSet(app,(app.state.setIndex+1)%app.catalog.length,{resetRun:app.state.setIndex===app.catalog.length-1,keepTimeLeft:app.state.mode==='rush'?Math.min(90,app.state.timeLeft+14):undefined});app.state.phase='playing';syncDomHud(app);
}

function startLoop(app) {
  const tick=(ms)=>{const dt=Math.min(.05,Math.max(.001,(ms-app.lastFrameMs)/1e3));app.lastFrameMs=ms;if(advanceContinuityClock(app.state,dt))syncDomHud(app);if(app.state.phase==='playing'&&!app.state.paused&&app.state.mode!=='zen'&&app.state.coldGateLeft<=0){const s=Math.ceil(app.state.timeLeft);if(s<=15&&s>0&&s!==app.state.lastTickSec){app.state.lastTickSec=s;playEscapementTick(s<=8);}}renderFrame(app,ms/1e3);requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
}

function renderFrame(app, t) {
  const{ctx,layout,state,plateA,plateB}=app;ctx.clearRect(0,0,layout.frameW,layout.frameH);drawDiegeticLampFrame(ctx,layout,state,t);if(plateA)ctx.drawImage(plateA,layout.panelA.x,layout.panelA.y);if(plateB)ctx.drawImage(plateB,layout.panelB.x,layout.panelB.y);drawCelluloidBlisterOverlay(ctx,layout,state,t);if(state.activeHint){drawHintBracket(ctx,layout.panelA,state.activeHint,t);drawHintBracket(ctx,layout.panelB,state.activeHint,t);}for(const s of state.slips){const m=state.foundMeta.get(s.id);if(m){drawWaxRing(ctx,layout.panelA,s,m.order,m.age,state.slips);drawWaxRing(ctx,layout.panelB,s,m.order,m.age,state.slips);}}if(state.lastMiss){drawMissSmudge(ctx,layout.panelA,state.lastMiss);drawMissSmudge(ctx,layout.panelB,state.lastMiss);}if(state.flicker)drawApertureFlicker(ctx,layout,plateA,plateB,state.flicker,t);drawWaxParticles(ctx,state.particles);if(state.phase==='playing'&&!state.paused&&app.pointer.inside){if(state.loupeHeld||state.loupePinned)drawSyncedLoupe(ctx,layout,plateA,plateB,app.pointer);else drawSyncedReticle(ctx,layout,app.pointer,state.syncCrosshair);}
}

function syncDomHud(app) {
  const st=app.state,f=st.foundIds.length,tot=st.slips.length;
  setText('hudSetLabel',`REEL ${st.reelRoman} · SET ${String(st.setIndex+1).padStart(2,'0')} OF ${app.catalog.length}`);setText('hudSetTitle',st.setName);
  setText('hudLeftNum',`${Math.max(0,tot-f)} LEFT`);setText('hudFoundSub',`${f} / ${tot} FOUND`);setText('hudWaxCount',`${st.wax} / ${st.waxMax} WAX`);setText('traySetIdx',`${String(st.setIndex+1).padStart(2,'0')} / ${app.catalog.length}`);
  byId('hudLeftNum')?.classList.toggle('urgent',st.mode!=='zen'&&st.timeLeft<=18&&st.coldGateLeft<=0);byId('hudLeftNum')?.classList.toggle('cold',st.coldGateLeft>0);
  for(let i=1;i<=6;i++)byId(`waxSeg${i}`)?.setAttribute('data-lit',i<=st.wax?'1':'0');
  byId('btnLoupe')?.classList.toggle('is-active',st.loupePinned);byId('btnSync')?.classList.toggle('is-active',st.syncCrosshair);byId('btnFlicker')?.classList.toggle('is-active',!!st.flicker);
  const ab=byId('btnAudio');if(ab)ab.textContent=isAudioMuted()?'[M] MUTE':'[M] SFX';
  document.querySelectorAll('[data-mode]').forEach((el)=>el.classList.toggle('is-active',el.getAttribute('data-mode')===st.mode));
  document.querySelectorAll('[data-dept]').forEach((el)=>el.classList.toggle('picked',el.getAttribute('data-dept')===st.verdictPicked));
  byId('howtoOverlay')?.classList.toggle('is-open',st.phase==='howto');const co=st.phase==='set_clear'||st.phase==='reel_clear';
  byId('certOverlay')?.classList.toggle('is-open',co);byId('burnOverlay')?.classList.toggle('is-open',st.phase==='burned');
  if(co){
    const ir=st.phase==='reel_clear',acc=Math.round((tot/Math.max(1,tot+st.misses))*100);
    setText('certStamp',ir?`REEL ${st.reelRoman} · PASSED`:`SET ${String(st.setIndex+1).padStart(2,'0')} · VERIFIED`);setText('certTitle',ir?`Reel ${st.reelRoman} Continuity Proof`:`${st.setName} — Continuity Locked`);
    setText('certGrade',computeSetGrade(st));setText('certSlips',ir?`${st.totalFoundRun} SLIPS CAUGHT`:`${tot} / ${tot} SLIPS`);setText('certAcc',`${acc}%`);setText('certStreak',`×${Math.max(1,st.bestStreak)}`);
    setText('certWax',`${st.wax} / ${st.waxMax} CARRIED`);setText('certScore',st.score.toLocaleString('en-US'));setText('certProgress',st.mode==='rush'?`${st.setsCleared.length} CLEARED`:`${(st.setIndex%3)+1} / 3 SETS`);
    setText('btnCertNext',ir?`LOAD REEL ${['I','II','III','IV'][Math.floor(((st.setIndex+1)%app.catalog.length)/3)]||'I'} →`:'NEXT FILM SET →');
    byId('certVerdictRow')?.classList.toggle('is-hidden',ir);
    setText('certVerdictLabel',st.verdictText||'SIGN-OFF CULPRIT DEPT (+500 BONUS):');
    const sp=byId('certProofStrip');if(sp){const base=st.reelIndex*3,ps=[];for(let k=0;k<3;k++){const sc=app.catalog[base+k],rc=st.setsCleared.find((c)=>c.setIndex===base+k);ps.push(`<span>SET ${String(base+k+1).padStart(2,'0')} · ${sc.name.toUpperCase()} ${rc?`✓ ${rc.found}/${rc.found}`:'○ NEXT'}</span>`);}sp.innerHTML=ps.join('<span>|</span>');}
    const tr=byId('certReelTrack');if(tr){const d=ir?st.reelIndex+1:st.reelIndex;tr.innerHTML=['I','II','III','IV'].map((r,i)=>{const n=`<span class="rt-node ${i<d?'done':i===d?'next':''}">${i<d?`✓ REEL ${r}`:`REEL ${r}`}</span>`;return i<3?`${n}<span class="rt-bar ${i<d?'done':''}"></span>`:n;}).join('');}
    const row=byId('certStamps');if(row){const all=[...st.stamps],list=all.length>3?[all[0],all[1],all[all.length-1]]:all;row.innerHTML=(list.length?list:['FIRST CUT']).map((x)=>`<span class="stamp-pill">★ ${x}</span>`).join('');}
  }
}

function setupShowcaseShot(app, shot) {
  if(shot==='cover'||shot==='1'){
    const sc=app.catalog[0];loadFilmSet(app,0,{resetRun:true,pinnedIds:sc.coverPinned});const st=app.state;
    st.phase='playing';st.timeMax=78;st.timeLeft=46;st.wax=5;st.streak=3;st.bestStreak=3;st.score=460;
    ['awning-finial','chalkboard-lines','shutter-right'].forEach((id,i)=>{st.foundIds.push(id);st.foundMeta.set(id,{order:i+1,age:i===2?.36:4.2});});
    st.statusBanner={kind:'find',text:'#3 UPPER SHUTTERS — CLOSED ON TAKE B · +1 WAX',timer:2.6};
    const m=st.slips.find((s)=>s.id==='moka-pot');if(m){st.loupePinned=true;app.pointer={inside:true,side:'B',x:m.cx,y:m.cy-4};}
    app.frozenTimeSec=10.4;syncDomHud(app);return;
  }
  if(shot==='tension'||shot==='2'){
    const sc=app.catalog[6];loadFilmSet(app,6,{resetRun:true,pinnedIds:sc.tensionPinned});const st=app.state;
    st.phase='playing';st.timeMax=68;st.timeLeft=14;st.wax=3;st.streak=0;st.misses=1;st.score=3280;
    ['rug-left','door-cobalt','fountain-m','clock-m7','pots-m7','bird-m7'].forEach((id,i)=>{st.foundIds.push(id);st.foundMeta.set(id,{order:i+1,age:4.5});});
    const tip=st.slips.find((s)=>s.id==='teapot-m');if(tip)st.activeHint={slipId:tip.id,cx:tip.cx-8,cy:tip.cy-6,stage:1,timer:6.2};
    st.lastMiss={x:218,y:524,side:'A',timer:.95,penalized:true};triggerTimeBite(st,4);st.missFlash=.45;
    st.statusBanner={kind:'miss',text:'BLISTER 5100K — −4s HEAT · CATCH A SLIP TO COOL',timer:2.6};
    app.frozenTimeSec=18.2;syncDomHud(app);return;
  }
  if(shot==='finale'||shot==='3'){
    const sc=app.catalog[11];loadFilmSet(app,11,{resetRun:true,pinnedIds:sc.finalePinned});const st=app.state;
    st.phase='playing';st.timeMax=64;st.timeLeft=31;st.coldGateLeft=7.4;st.wax=6;st.streak=8;st.bestStreak=8;st.heroFound=1;st.score=11420;st.spliceActive=true;
    ['sign-b-txt','helmet-2-miss','chalk-b-txt','bunting-b-cnt','lifering-b-col','table-b-moka','rope-b-miss','bathy-refl-hero'].forEach((id,i)=>{st.foundIds.push(id);st.foundMeta.set(id,{order:i+1,age:i===7?.38:4.5});});
    st.flicker={x:136,y:294,timer:1.4,maxTimer:1.8};
    st.statusBanner={kind:'hero',text:'★ COLD GATE 8s · TAKE C SPLICED · [F] FLICKER ACTIVE',timer:3.2};
    app.frozenTimeSec=24.0;syncDomHud(app);return;
  }
  if(shot==='certificate'||shot==='4'){
    loadFilmSet(app,2,{resetRun:true});const st=app.state;st.setIndex=2;st.timeMax=75;st.timeLeft=41;st.wax=6;st.streak=8;st.bestStreak=8;st.heroFound=1;st.score=3840;st.totalFoundRun=22;
    st.slips.forEach((s,i)=>{st.foundIds.push(s.id);st.foundMeta.set(s.id,{order:i+1,age:4});});st.setsCleared=[{setIndex:0,found:8},{setIndex:1,found:7},{setIndex:2,found:7}];
    checkEarnedStamps(st);st.phase='reel_clear';app.frozenTimeSec=24;syncDomHud(app);
  }
}

function mapClient(app, cx, cy) {
  const r=app.canvas.getBoundingClientRect(),sx=((cx-r.left)/r.width)*app.layout.frameW,sy=((cy-r.top)/r.height)*app.layout.frameH;
  for(const p of[app.layout.panelA,app.layout.panelB])if(sx>=p.x&&sx<=p.x+p.w&&sy>=p.y&&sy<=p.y+p.h)return{side:p.side,x:sx-p.x,y:sy-p.y};
  return null;
}

function runParitySelfAudit(app) {
  const out=app.catalog.map((sc)=>{const all=sc.slips.map((s)=>({...s})),m=new Map(all.map((s)=>[s.nodeId,s])),pA=renderFilmPlate(592,584,sc,'A',m,app.paper),pB=renderFilmPlate(592,584,sc,'B',m,app.paper),rep=auditPlateParity(pA,pB,all);return{id:sc.id,n:all.length,leakPx:rep.leakPx,minPx:Math.min(...rep.slips.map((s)=>s.changedPx)),minSpan:Math.min(...rep.slips.map((s)=>s.span)),slips:rep.slips};});
  window.__MATCHCUT_AUDIT__=out;const pre=document.createElement('pre');pre.id='auditReport';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
}

const dailySeed=()=>{const d=new Date();return d.getUTCFullYear()*372+(d.getUTCMonth()+1)*31+d.getUTCDate();};
const byId=(id)=>document.getElementById(id);
const setText=(id,v)=>{const e=byId(id);if(e)e.textContent=v;};

bootMatchcut();