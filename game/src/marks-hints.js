// Tactile China-marker wax loops, 2-stage viewfinder hint, optical A/B shutter flicker & brushed-brass 2x loupe.
import { hash32, mulberry32 } from './medium.js';
const { cos, sin, min, max, PI } = Math, TAU = PI * 2;

export function drawWaxRing(ctx, panel, slip, orderIndex, ageSec, allSlips) {
  const cx=panel.x+slip.cx,cy=panel.y+slip.cy,r=max(20,min(31,(slip.radius||20)+7)),e=1-Math.pow(1-min(1,ageSec/.28),3),fresh=ageSec<1.35,hero=!!slip.hero;
  ctx.save();const rng=mulberry32(hash32(1962+orderIndex*31,slip.id)),ta=PI*2.16*e,sa=-PI*.62+(rng()-.5)*.28,st=max(10,Math.round(30*e));
  const tr=(dr=0,df=0)=>{ctx.beginPath();for(let i=0;i<=st;i++){const t=i/st,a=sa+ta*t,rr=r+dr+sin(t*PI*5+orderIndex)*1.35+cos(t*PI*3)*.85+(t>.88?(t-.88)*26:0),px=cx+cos(a)*rr+df,py=cy+sin(a)*rr+df*.6;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}};
  ctx.lineCap='round';ctx.lineJoin='round';
  tr(0);ctx.strokeStyle=hero?'rgba(14,24,34,.86)':'rgba(22,14,11,.8)';ctx.lineWidth=6.6;ctx.stroke();
  if(hero){tr(1.8);ctx.strokeStyle='rgba(130,224,255,.55)';ctx.lineWidth=5.4;ctx.stroke();}
  tr(-.4,-.4);ctx.strokeStyle=hero?'#C98F1E':'#B4231A';ctx.lineWidth=4.6;ctx.stroke();
  tr(.2,.2);ctx.strokeStyle=hero?'#F6C23E':'#E83C2E';ctx.lineWidth=3.7;ctx.stroke();
  tr(.9,.7);ctx.strokeStyle=hero?'rgba(255,244,184,.74)':'rgba(255,134,104,.58)';ctx.lineWidth=1.45;ctx.stroke();
  tr(-1.7);ctx.strokeStyle='rgba(255,246,224,.88)';ctx.lineWidth=1.1;ctx.stroke();
  if(fresh&&e>=.65){const t=min(1,ageSec/1.35),a=(1-t*.72)*.82;ctx.strokeStyle=hero?`rgba(128,224,255,${a})`:`rgba(246,200,84,${a})`;ctx.lineWidth=1.9;ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(cx,cy,r+8+t*12,0,TAU);ctx.stroke();ctx.setLineDash([]);}
  if(e>.7){
    const q=pickBadgeAngle(slip,panel,allSlips),bx=cx+cos(q)*(r+3),by=cy+sin(q)*(r+3);
    ctx.fillStyle='#181411';ctx.strokeStyle=hero?'#F4B93B':'#E63B2E';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(bx,by,9.2,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#FFF5DC';ctx.font='700 10.5px "Cascadia Mono",Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(hero?'★':String(orderIndex),bx,by+.5);
    if(fresh&&panel.side==='B'){
      const ct=slip.cy<210||allSlips.some((o)=>o.id!==slip.id&&Math.abs(o.cx-slip.cx)<64&&o.cy<slip.cy&&slip.cy-o.cy<92);
      const py=ct?min(panel.y+panel.h-16,cy+r+18):max(panel.y+18,cy-r-18);
      drawStampBadge(ctx,max(panel.x+76,min(panel.x+panel.w-76,cx)),py,hero?'★ COLD GATE +1 WAX':`+${slip.timeBonus||4}s`,hero?'cold':'gold');
    }
  }
  ctx.restore();
}

export function drawHintBracket(ctx, panel, hint, nowSec) {
  if(!hint)return;const cx=panel.x+hint.cx,cy=panel.y+hint.cy,r=(hint.stage>=2?28:48)+sin(nowSec*4.5)*2.4;ctx.save();
  const w=ctx.createRadialGradient(cx,cy,4,cx,cy,r*1.16);w.addColorStop(0,'rgba(255,232,144,.32)');w.addColorStop(.72,'rgba(255,212,92,.16)');w.addColorStop(1,'rgba(255,212,92,0)');
  ctx.fillStyle=w;ctx.beginPath();ctx.arc(cx,cy,r*1.16,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(20,13,8,.56)';ctx.lineWidth=2.2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(cx,cy,r+6,0,TAU);ctx.stroke();ctx.setLineDash([]);
  for(const[col,lw]of[['rgba(20,13,8,.92)',8.2],['#FFD64E',4],['rgba(255,250,224,.75)',1.2]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';for(let k=0;k<4;k++){const a0=k*PI*.5+.2;ctx.beginPath();ctx.arc(cx,cy,r,a0,a0+.74);ctx.stroke();}}
  for(let k=0;k<4;k++){
    const a=k*PI*.5,tx=cx+cos(a)*(r-1),ty=cy+sin(a)*(r-1);
    ctx.beginPath();ctx.moveTo(cx+cos(a)*(r-10),cy+sin(a)*(r-10));ctx.lineTo(tx-sin(a)*4.4,ty+cos(a)*4.4);ctx.lineTo(tx+sin(a)*4.4,ty-cos(a)*4.4);ctx.closePath();
    ctx.strokeStyle='rgba(20,13,8,.92)';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#FFD858';ctx.fill();
  }
  if(panel.side==='B')drawStampBadge(ctx,max(panel.x+62,min(panel.x+panel.w-62,cx)),min(panel.y+panel.h-15,cy+r+16),hint.stage>=2?'EXACT SLIP':'INSPECT ZONE','gold');
  ctx.restore();
}

export function drawApertureFlicker(ctx, layout, plateA, plateB, flicker, nowSec) {
  if(!flicker||flicker.timer<=0)return;const r=52,sA=Math.floor(nowSec*9)%2===0,pb=layout.panelB,lx=pb.x+flicker.x,ly=pb.y+flicker.y;
  ctx.save();ctx.beginPath();ctx.rect(pb.x,pb.y,pb.w,pb.h);ctx.clip();
  ctx.save();ctx.beginPath();ctx.arc(lx,ly,r,0,TAU);ctx.clip();ctx.drawImage(sA?plateA:plateB,flicker.x-r,flicker.y-r,r*2,r*2,lx-r,ly-r,r*2,r*2);ctx.restore();
  ctx.beginPath();ctx.arc(lx,ly,r+2,0,TAU);ctx.strokeStyle='#18130F';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=sA?'#82DCFF':'#FFD04A';ctx.lineWidth=2.4;ctx.stroke();
  drawStampBadge(ctx,max(pb.x+68,min(pb.x+pb.w-68,lx)),ly-r-15<pb.y+14?ly+r+15:ly-r-15,sA?'FLICKER · TAKE A':'FLICKER · TAKE B',sA?'cold':'gold');
  ctx.restore();
}

export function drawMissSmudge(ctx, panel, miss) {
  if(!miss||miss.timer<=0)return;const a=min(1,miss.timer/.55),cx=panel.x+miss.x,cy=panel.y+miss.y,pri=miss.side===panel.side;
  ctx.save();ctx.globalAlpha=pri?a:a*.42;ctx.lineCap='round';
  for(const[col,lw]of[['rgba(20,14,12,.88)',6.2],['#E84030',3.4],['rgba(255,152,132,.65)',1.2]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(cx-10,cy-9);ctx.quadraticCurveTo(cx+1,cy-1,cx+10,cy+9);ctx.moveTo(cx+9,cy-10);ctx.quadraticCurveTo(cx-1,cy+1,cx-10,cy+9);ctx.stroke();}
  if(pri)drawStampBadge(ctx,max(panel.x+92,min(panel.x+panel.w-92,cx)),max(panel.y+18,cy-24),miss.penalized===false?'CONTINUITY HOLDS':'CONTINUITY HOLDS · −4s','miss');
  ctx.restore();
}

export function drawSyncedReticle(ctx, layout, pointer, syncEnabled) {
  if(!pointer.inside)return;
  for(const p of syncEnabled?[layout.panelA,layout.panelB]:[pointer.side==='A'?layout.panelA:layout.panelB]){
    const m=p.side!==pointer.side,cx=p.x+pointer.x,cy=p.y+pointer.y,rad=m?13:10,arm=m?20:15;ctx.save();
    for(const[col,lw]of[['rgba(18,14,11,.72)',3],[m?'#F6CA54':'#FFF7E0',1.5]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(cx,cy,rad,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(cx-arm,cy);ctx.lineTo(cx-5,cy);ctx.moveTo(cx+5,cy);ctx.lineTo(cx+arm,cy);ctx.moveTo(cx,cy-arm);ctx.lineTo(cx,cy-5);ctx.moveTo(cx,cy+5);ctx.lineTo(cx,cy+arm);ctx.stroke();}
    ctx.restore();
  }
}

export function drawSyncedLoupe(ctx, layout, plateA, plateB, pointer) {
  if(!pointer.inside)return;const r=51,sw=51;
  for(const[panel,plate]of[[layout.panelA,plateA],[layout.panelB,plateB]]){
    const lx=panel.x+pointer.x,ly=panel.y+pointer.y;ctx.save();ctx.lineCap='round';
    ctx.strokeStyle='rgba(18,12,8,.34)';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(lx+r*.72+6,ly+r*.72+7);ctx.lineTo(lx+r*1.24+6,ly+r*1.24+7);ctx.stroke();
    ctx.fillStyle='rgba(18,12,8,.38)';ctx.beginPath();ctx.arc(lx+7,ly+8,r+5,0,TAU);ctx.fill();
    for(const[col,lw,a0,a1]of[['#18120E',12.5,.72,1.24],['#6E4627',8.6,.8,1.22],['#B88636',9.2,.71,.84],['#F8DF98',2.2,.74,1.18]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(lx+r*a0,ly+r*a0);ctx.lineTo(lx+r*a1,ly+r*a1);ctx.stroke();}
    ctx.beginPath();ctx.arc(lx,ly,r,0,TAU);ctx.clip();ctx.fillStyle='#F5EFE2';ctx.fillRect(lx-r,ly-r,r*2,r*2);
    ctx.drawImage(plate,pointer.x-sw*.5,pointer.y-sw*.5,sw,sw,lx-r,ly-r,r*2,r*2);
    const rv=ctx.createRadialGradient(lx,ly,r*.62,lx,ly,r);rv.addColorStop(0,'rgba(32,22,14,0)');rv.addColorStop(1,'rgba(32,22,14,.28)');ctx.fillStyle=rv;ctx.fillRect(lx-r,ly-r,r*2,r*2);
    const gl=ctx.createLinearGradient(lx-r,ly-r,lx+r*.45,ly+r*.45);gl.addColorStop(0,'rgba(255,253,242,.34)');gl.addColorStop(.45,'rgba(255,252,240,0)');ctx.fillStyle=gl;ctx.fillRect(lx-r,ly-r,r*2,r*2);
    ctx.strokeStyle='rgba(255,253,244,.66)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(lx,ly,r-6.5,-PI*.84,-PI*.44);ctx.stroke();
    ctx.strokeStyle='rgba(26,20,16,.44)';ctx.lineWidth=.9;for(let k=0;k<12;k++){const a=(k/12)*TAU,inn=k%3===0?r-9:r-5;ctx.beginPath();ctx.moveTo(lx+cos(a)*inn,ly+sin(a)*inn);ctx.lineTo(lx+cos(a)*(r-2),ly+sin(a)*(r-2));ctx.stroke();}
    ctx.strokeStyle='rgba(226,56,42,.78)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(lx-8,ly);ctx.lineTo(lx+8,ly);ctx.moveTo(lx,ly-8);ctx.lineTo(lx,ly+8);ctx.stroke();ctx.restore();
    ctx.save();const br=ctx.createLinearGradient(lx-r,ly-r,lx+r,ly+r);br.addColorStop(0,'#F8E3A3');br.addColorStop(.45,'#BD8D3A');br.addColorStop(1,'#5E4315');
    ctx.beginPath();ctx.arc(lx,ly,r+3,0,TAU);ctx.strokeStyle='#19130E';ctx.lineWidth=8.2;ctx.stroke();ctx.strokeStyle=br;ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.arc(lx,ly,r+.5,0,TAU);ctx.strokeStyle='rgba(255,246,214,.84)';ctx.lineWidth=1.15;ctx.stroke();ctx.restore();
  }
}

export function drawWaxParticles(ctx, particles) {
  if(!particles.length)return;ctx.save();for(const p of particles){ctx.globalAlpha=max(0,p.life/p.maxLife);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();}ctx.restore();
}

export function spawnWaxParticles(particles, layout, slip, isHero) {
  const c1=isHero?'#8BE0FF':'#E63B2E',c2=isHero?'#FFF2C2':'#F5C451';
  for(const panel of[layout.panelA,layout.panelB]){const cx=panel.x+slip.cx,cy=panel.y+slip.cy;for(let i=0;i<12;i++){const a=(i/12)*TAU+(i%3)*.14,spd=48+(i%4)*26;particles.push({x:cx+cos(a)*14,y:cy+sin(a)*14,vx:cos(a)*spd,vy:sin(a)*spd-14,size:1.8+(i%3)*.9,color:i%3===0?c2:c1,life:.55+(i%3)*.12,maxLife:.68});}}
}

function pickBadgeAngle(slip, panel, all) {
  const r=(slip.radius||20)+10;let best=-PI*.25,bs=-1e9;
  for(const a of[-PI*.25,-PI*.75,PI*.25,PI*.75]){const bx=slip.cx+cos(a)*r,by=slip.cy+sin(a)*r;let sc=0;if(bx<18||bx>panel.w-18||by<18||by>panel.h-18)sc-=500;for(const o of all)if(o.id!==slip.id){const d=Math.hypot(bx-o.cx,by-o.cy);if(d<42)sc-=(42-d)*8;}if(sc>bs){bs=sc;best=a;}}
  return best;
}

function drawStampBadge(ctx, cx, cy, text, kind = 'gold') {
  ctx.save();ctx.font='700 10.5px "Cascadia Mono",Consolas,monospace';const pw=ctx.measureText(text).width+18;
  const[bg,brd,fg]=kind==='cold'?['rgba(14,38,52,.94)','#82DCFF','#E4F8FF']:kind==='miss'?['rgba(24,16,14,.93)','#E0523E','#FFD8CE']:['rgba(22,19,17,.93)','#D8B25C','#FFF4DA'];
  ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.roundRect(cx-pw*.5+1.5,cy-8.5,pw,20,3);ctx.fill();
  ctx.fillStyle=bg;ctx.strokeStyle=brd;ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(cx-pw*.5,cy-10,pw,20,3);ctx.fill();ctx.stroke();
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,cx,cy+.5);ctx.restore();
}