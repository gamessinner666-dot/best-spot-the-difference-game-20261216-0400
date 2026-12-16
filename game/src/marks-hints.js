// Tactile China-marker wax loops, 2-stage viewfinder hint, optical A/B shutter flicker & 2x loupe.
import { hash32, mulberry32 } from './medium.js';

export function drawWaxRing(ctx, panel, slip, orderIndex, ageSec, allSlips) {
  const cx=panel.x+slip.cx,cy=panel.y+slip.cy,r=Math.max(20,Math.min(31,(slip.radius||20)+7)),e=1-Math.pow(1-Math.min(1,ageSec/.28),3),fresh=ageSec<1.35,hero=!!slip.hero;
  ctx.save();const rng=mulberry32(hash32(1962+orderIndex*31,slip.id)),ta=Math.PI*2.16*e,sa=-Math.PI*.62+(rng()-.5)*.28,st=Math.max(10,Math.round(30*e));
  const tr=(dr=0,df=0)=>{ctx.beginPath();for(let i=0;i<=st;i++){const t=i/st,a=sa+ta*t,rr=r+dr+Math.sin(t*Math.PI*5+orderIndex)*1.3+Math.cos(t*Math.PI*3)*.85+(t>.88?(t-.88)*26:0),px=cx+Math.cos(a)*rr+df,py=cy+Math.sin(a)*rr+df*.6;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}};
  ctx.lineCap='round';ctx.lineJoin='round';tr(0);ctx.strokeStyle=hero?'rgba(14,24,34,.84)':'rgba(20,14,12,.78)';ctx.lineWidth=6.4;ctx.stroke();
  if(hero){tr(1.8);ctx.strokeStyle='rgba(130,224,255,.55)';ctx.lineWidth=5.4;ctx.stroke();}
  tr(0);ctx.strokeStyle=hero?'#F6C23E':'#E63A2C';ctx.lineWidth=4.1;ctx.stroke();
  tr(.7,.5);ctx.strokeStyle=hero?'rgba(255,244,184,.72)':'rgba(255,120,96,.58)';ctx.lineWidth=1.6;ctx.stroke();
  tr(-1.6);ctx.strokeStyle='rgba(255,246,224,.9)';ctx.lineWidth=1.15;ctx.stroke();
  if(fresh&&e>=.65){const t=Math.min(1,ageSec/1.35),a=(1-t*.72)*.82;ctx.strokeStyle=hero?`rgba(128,224,255,${a})`:`rgba(246,200,84,${a})`;ctx.lineWidth=1.9;ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(cx,cy,r+8+t*12,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
  if(e>.7){
    const q=pickBadgeAngle(slip,panel,allSlips),bx=cx+Math.cos(q)*(r+3),by=cy+Math.sin(q)*(r+3);
    ctx.fillStyle='#181411';ctx.strokeStyle=hero?'#F4B93B':'#E63B2E';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(bx,by,9.2,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#FFF5DC';ctx.font='700 10.5px "Cascadia Mono",Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(hero?'★':String(orderIndex),bx,by+.5);
    if(fresh&&panel.side==='B'){
      const crowdTop=allSlips.some((o)=>o.id!==slip.id&&Math.abs(o.cx-slip.cx)<64&&o.cy<slip.cy&&slip.cy-o.cy<92);
      const py=crowdTop?Math.min(panel.y+panel.h-16,cy+r+18):Math.max(panel.y+18,cy-r-18);
      drawStampBadge(ctx,Math.max(panel.x+76,Math.min(panel.x+panel.w-76,cx)),py,hero?'★ COLD GATE +1 WAX':`+${slip.timeBonus||4}s`,hero?'cold':'gold');
    }
  }
  ctx.restore();
}

export function drawHintBracket(ctx, panel, hint, nowSec) {
  if(!hint)return;const cx=panel.x+hint.cx,cy=panel.y+hint.cy,r=(hint.stage>=2?28:48)+Math.sin(nowSec*4.5)*2.5;ctx.save();
  const w=ctx.createRadialGradient(cx,cy,4,cx,cy,r*1.15);w.addColorStop(0,'rgba(255,238,150,.36)');w.addColorStop(.7,'rgba(255,212,92,.16)');w.addColorStop(1,'rgba(255,212,92,0)');
  ctx.fillStyle=w;ctx.beginPath();ctx.arc(cx,cy,r*1.15,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(18,14,11,.55)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(cx,cy,r+6,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  for(const[col,lw]of[['rgba(18,14,11,.94)',7.2],['#FFD44A',3.8]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';for(let k=0;k<4;k++){const a0=k*Math.PI*.5+.2;ctx.beginPath();ctx.arc(cx,cy,r,a0,a0+.74);ctx.stroke();}}
  ctx.fillStyle='#FFD858';ctx.strokeStyle='#181410';ctx.lineWidth=1.1;
  for(let k=0;k<4;k++){const a=k*Math.PI*.5,tx=cx+Math.cos(a)*(r-1),ty=cy+Math.sin(a)*(r-1);ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(r-9),cy+Math.sin(a)*(r-9));ctx.lineTo(tx-Math.sin(a)*4,ty+Math.cos(a)*4);ctx.lineTo(tx+Math.sin(a)*4,ty-Math.cos(a)*4);ctx.closePath();ctx.fill();ctx.stroke();}
  if(panel.side==='B')drawStampBadge(ctx,Math.max(panel.x+62,Math.min(panel.x+panel.w-62,cx)),Math.min(panel.y+panel.h-15,cy+r+16),hint.stage>=2?'EXACT SLIP':'INSPECT ZONE','gold');
  ctx.restore();
}

export function drawApertureFlicker(ctx, layout, plateA, plateB, flicker, nowSec) {
  if(!flicker||flicker.timer<=0)return;const r=56,showA=Math.floor(nowSec*9)%2===0,lx=layout.panelB.x+flicker.x,ly=layout.panelB.y+flicker.y;
  ctx.save();ctx.beginPath();ctx.arc(lx,ly,r,0,Math.PI*2);ctx.clip();ctx.drawImage(showA?plateA:plateB,flicker.x-r,flicker.y-r,r*2,r*2,lx-r,ly-r,r*2,r*2);ctx.restore();
  ctx.save();ctx.beginPath();ctx.arc(lx,ly,r+2,0,Math.PI*2);ctx.strokeStyle='#18130F';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=showA?'#82DCFF':'#FFD04A';ctx.lineWidth=2.4;ctx.stroke();
  const bx=Math.max(layout.panelB.x+68,Math.min(layout.panelB.x+layout.panelB.w-68,lx)),by=ly-r-14<layout.panelB.y+14?ly+r+14:ly-r-14;
  drawStampBadge(ctx,bx,by,showA?'FLICKER · TAKE A':'FLICKER · TAKE B',showA?'cold':'gold');ctx.restore();
}

export function drawMissSmudge(ctx, panel, miss) {
  if(!miss||miss.timer<=0)return;const a=Math.min(1,miss.timer/.55),cx=panel.x+miss.x,cy=panel.y+miss.y,pri=miss.side===panel.side;
  ctx.save();ctx.globalAlpha=pri?a:a*.42;ctx.lineCap='round';
  for(const[col,lw]of[['rgba(20,14,12,.88)',6.2],['#E84030',3.4],['rgba(255,152,132,.65)',1.2]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(cx-10,cy-9);ctx.quadraticCurveTo(cx+1,cy-1,cx+10,cy+9);ctx.moveTo(cx+9,cy-10);ctx.quadraticCurveTo(cx-1,cy+1,cx-10,cy+9);ctx.stroke();}
  if(pri)drawStampBadge(ctx,Math.max(panel.x+84,Math.min(panel.x+panel.w-84,cx)),Math.max(panel.y+18,cy-23),miss.penalized===false?'CONTINUITY HOLDS':'−4s HEAT · −1 WAX','miss');
  ctx.restore();
}

export function drawSyncedReticle(ctx, layout, pointer, syncEnabled) {
  if(!pointer.inside)return;
  for(const p of syncEnabled?[layout.panelA,layout.panelB]:[pointer.side==='A'?layout.panelA:layout.panelB]){
    const m=p.side!==pointer.side,cx=p.x+pointer.x,cy=p.y+pointer.y,rad=m?13:10,arm=m?20:15;ctx.save();
    for(const[col,lw]of[['rgba(18,14,11,.7)',3],[m?'#F6CA54':'#FFF7E0',1.5]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(cx-arm,cy);ctx.lineTo(cx-5,cy);ctx.moveTo(cx+5,cy);ctx.lineTo(cx+arm,cy);ctx.moveTo(cx,cy-arm);ctx.lineTo(cx,cy-5);ctx.moveTo(cx,cy+5);ctx.lineTo(cx,cy+arm);ctx.stroke();}
    ctx.restore();
  }
}

export function drawSyncedLoupe(ctx, layout, plateA, plateB, pointer) {
  if(!pointer.inside)return;const r=50,sw=50;
  for(const[panel,plate]of[[layout.panelA,plateA],[layout.panelB,plateB]]){
    const lx=panel.x+pointer.x,ly=panel.y+pointer.y;ctx.save();ctx.lineCap='round';
    for(const[col,lw]of[['#18130F',11],['#C49442',7],['#F6D482',2]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(lx+r*.72,ly+r*.72);ctx.lineTo(lx+r*1.18,ly+r*1.18);ctx.stroke();}
    ctx.fillStyle='rgba(12,10,8,.42)';ctx.beginPath();ctx.arc(lx+4,ly+5,r+4,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(lx,ly,r,0,Math.PI*2);ctx.clip();ctx.fillStyle='#F5EFE2';ctx.fillRect(lx-r,ly-r,r*2,r*2);
    ctx.drawImage(plate,pointer.x-sw*.5,pointer.y-sw*.5,sw,sw,lx-r,ly-r,r*2,r*2);
    const gl=ctx.createLinearGradient(lx-r,ly-r,lx+r*.45,ly+r*.45);gl.addColorStop(0,'rgba(255,252,240,.3)');gl.addColorStop(.45,'rgba(255,252,240,0)');ctx.fillStyle=gl;ctx.fillRect(lx-r,ly-r,r*2,r*2);
    ctx.strokeStyle='rgba(255,252,242,.52)';ctx.lineWidth=2.6;ctx.lineCap='round';ctx.beginPath();ctx.arc(lx,ly,r-6.5,-Math.PI*.85,-Math.PI*.46);ctx.stroke();
    ctx.strokeStyle='rgba(230,59,46,.65)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(lx-7,ly);ctx.lineTo(lx+7,ly);ctx.moveTo(lx,ly-7);ctx.lineTo(lx,ly+7);ctx.stroke();ctx.restore();
    ctx.save();ctx.beginPath();ctx.arc(lx,ly,r+2.6,0,Math.PI*2);ctx.strokeStyle='#1A1511';ctx.lineWidth=6.5;ctx.stroke();ctx.strokeStyle='#E6B64E';ctx.lineWidth=3.4;ctx.stroke();ctx.beginPath();ctx.arc(lx,ly,r+.6,0,Math.PI*2);ctx.strokeStyle='#FFF2C8';ctx.lineWidth=1.1;ctx.stroke();ctx.restore();
  }
}

export function drawWaxParticles(ctx, particles) {
  if(!particles.length)return;ctx.save();for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.maxLife);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}ctx.restore();
}

export function spawnWaxParticles(particles, layout, slip, isHero) {
  const c1=isHero?'#8BE0FF':'#E63B2E',c2=isHero?'#FFF2C2':'#F5C451';
  for(const panel of[layout.panelA,layout.panelB]){const cx=panel.x+slip.cx,cy=panel.y+slip.cy;for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2+(i%3)*.14,spd=48+(i%4)*26;particles.push({x:cx+Math.cos(a)*14,y:cy+Math.sin(a)*14,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-14,size:1.8+(i%3)*.9,color:i%3===0?c2:c1,life:.55+(i%3)*.12,maxLife:.68});}}
}

function pickBadgeAngle(slip,panel,all){const r=(slip.radius||20)+10;let best=-Math.PI*.25,bs=-1e9;for(const a of[-Math.PI*.25,-Math.PI*.75,Math.PI*.25,Math.PI*.75]){const bx=slip.cx+Math.cos(a)*r,by=slip.cy+Math.sin(a)*r;let sc=0;if(bx<18||bx>panel.w-18||by<18||by>panel.h-18)sc-=500;for(const o of all)if(o.id!==slip.id){const d=Math.hypot(bx-o.cx,by-o.cy);if(d<42)sc-=(42-d)*8;}if(sc>bs){bs=sc;best=a;}}return best;}
function drawStampBadge(ctx,cx,cy,text,kind='gold'){ctx.save();ctx.font='700 11px "Cascadia Mono",Consolas,monospace';const pw=ctx.measureText(text).width+16,[bg,brd,fg]=kind==='cold'?['#0F2938','#82DCFF','#DFF8FF']:kind==='miss'?['#F4E8D4','#C93828','#A62418']:['#F6ECD6','#B68634','#261C14'];ctx.fillStyle=bg;ctx.strokeStyle=brd;ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(cx-pw*.5,cy-10,pw,20,3);ctx.fill();ctx.stroke();ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,cx,cy+.5);ctx.restore();}