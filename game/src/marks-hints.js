// Tactile China-marker wax loops, 2-stage viewfinder hint, optical A/B shutter flicker & brushed-brass 2x loupe.
import { hash32, mulberry32 } from './medium.js';
const { cos, sin, min, max, PI } = Math, TAU = PI * 2;

export function drawWaxRing(ctx, panel, slip, orderIndex, ageSec, allSlips) {
  const cx=panel.x+slip.cx,cy=panel.y+slip.cy,r=max(20,min(31,(slip.radius||20)+7)),e=1-Math.pow(1-min(1,ageSec/.28),3),fresh=ageSec<1.35,hero=!!slip.hero;
  ctx.save();const rng=mulberry32(hash32(1962+orderIndex*31,slip.id)),ta=PI*2.16*e,sa=-PI*.62+(rng()-.5)*.28,st=max(10,Math.round(30*e));
  const tr=(dr=0,df=0)=>{ctx.beginPath();for(let i=0;i<=st;i++){const t=i/st,a=sa+ta*t,rr=r+dr+sin(t*PI*5+orderIndex)*1.35+cos(t*PI*3)*.85+(t>.88?(t-.88)*26:0),px=cx+cos(a)*rr+df,py=cy+sin(a)*rr+df*.6;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}};
  ctx.lineCap='round';ctx.lineJoin='round';
  tr(0);ctx.strokeStyle=hero?'rgba(14,24,34,.86)':'rgba(22,14,11,.82)';ctx.lineWidth=6.8;ctx.stroke();
  if(hero){tr(1.8);ctx.strokeStyle='rgba(130,224,255,.58)';ctx.lineWidth=5.6;ctx.stroke();}
  tr(-.4,-.4);ctx.strokeStyle=hero?'#C98F1E':'#B82018';ctx.lineWidth=4.8;ctx.stroke();
  tr(.2,.2);ctx.strokeStyle=hero?'#F6C23E':'#F03D2D';ctx.lineWidth=3.8;ctx.stroke();
  tr(.9,.7);ctx.strokeStyle=hero?'rgba(255,244,184,.76)':'rgba(255,142,110,.62)';ctx.lineWidth=1.45;ctx.stroke();
  tr(-1.7);ctx.strokeStyle='rgba(255,246,224,.9)';ctx.lineWidth=1.1;ctx.stroke();
  if(fresh&&e>=.65){const t=min(1,ageSec/1.35),a=(1-t*.72)*.84;ctx.strokeStyle=hero?`rgba(128,224,255,${a})`:`rgba(246,200,84,${a})`;ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(cx,cy,r+8+t*12,0,TAU);ctx.stroke();ctx.setLineDash([]);}
  if(e>.7){
    const q=pickBadgeAngle(slip,panel,allSlips),bx=cx+cos(q)*(r+3),by=cy+sin(q)*(r+3);
    ctx.fillStyle='#161210';ctx.strokeStyle=hero?'#F4B93B':'#F03D2D';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(bx,by,10.6,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#FFF7E2';ctx.font='800 11.5px "Cascadia Mono",Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(hero?'★':String(orderIndex),bx,by+.5);
    if(fresh&&panel.side==='B'){
      const ct=allSlips.some((o)=>o.id!==slip.id&&Math.abs(o.cx-slip.cx)<64&&o.cy<slip.cy&&slip.cy-o.cy<92);
      const py=ct?min(panel.y+panel.h-18,cy+r+20):max(panel.y+18,cy-r-20);
      drawStampBadge(ctx,max(panel.x+76,min(panel.x+panel.w-76,cx)),py,hero?'★ COLD GATE +1 WAX':`+${slip.timeBonus||4}s`,hero?'cold':'gold',false);
    }
  }
  ctx.restore();
}

export function drawHintBracket(ctx, panel, hint, nowSec) {
  if(!hint)return;const cx=panel.x+hint.cx,cy=panel.y+hint.cy,r=(hint.stage>=2?29:50)+sin(nowSec*4.5)*2.4;ctx.save();
  const w=ctx.createRadialGradient(cx,cy,4,cx,cy,r*1.16);w.addColorStop(0,'rgba(255,242,172,.38)');w.addColorStop(.72,'rgba(255,214,96,.18)');w.addColorStop(1,'rgba(255,212,92,0)');
  ctx.fillStyle=w;ctx.beginPath();ctx.arc(cx,cy,r*1.16,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(20,13,8,.62)';ctx.lineWidth=2.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(cx,cy,r+6.5,0,TAU);ctx.stroke();ctx.setLineDash([]);
  for(const[col,lw]of[['rgba(18,12,8,.94)',9.2],['#FFDA52',4.8],['rgba(255,252,230,.82)',1.4]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';for(let k=0;k<4;k++){const a0=k*PI*.5+.2;ctx.beginPath();ctx.arc(cx,cy,r,a0,a0+.74);ctx.stroke();}}
  for(let k=0;k<4;k++){
    const a=k*PI*.5,tx=cx+cos(a)*(r-1),ty=cy+sin(a)*(r-1);
    ctx.beginPath();ctx.moveTo(cx+cos(a)*(r-11),cy+sin(a)*(r-11));ctx.lineTo(tx-sin(a)*5,ty+cos(a)*5);ctx.lineTo(tx+sin(a)*5,ty-cos(a)*5);ctx.closePath();
    ctx.strokeStyle='rgba(18,12,8,.94)';ctx.lineWidth=3.2;ctx.stroke();ctx.fillStyle='#FFDC5E';ctx.fill();
  }
  if(panel.side==='B')drawStampBadge(ctx,max(panel.x+72,min(panel.x+panel.w-72,cx)),min(panel.y+panel.h-17,cy+r+18),hint.stage>=2?'EXACT SLIP':'INSPECT ZONE','gold',true);
  ctx.restore();
}

export function drawApertureFlicker(ctx, layout, plateA, plateB, flicker, nowSec) {
  if(!flicker||flicker.timer<=0)return;const r=52,sA=Math.floor(nowSec*9)%2===0,pb=layout.panelB,lx=pb.x+flicker.x,ly=pb.y+flicker.y;
  ctx.save();ctx.beginPath();ctx.rect(pb.x,pb.y,pb.w,pb.h);ctx.clip();
  ctx.save();ctx.beginPath();ctx.arc(lx,ly,r,0,TAU);ctx.clip();ctx.drawImage(sA?plateA:plateB,flicker.x-r,flicker.y-r,r*2,r*2,lx-r,ly-r,r*2,r*2);ctx.restore();
  ctx.beginPath();ctx.arc(lx,ly,r+2,0,TAU);ctx.strokeStyle='#18130F';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=sA?'#82DCFF':'#FFD04A';ctx.lineWidth=2.4;ctx.stroke();
  drawStampBadge(ctx,max(pb.x+68,min(pb.x+pb.w-68,lx)),ly-r-15<pb.y+14?ly+r+15:ly-r-15,sA?'FLICKER · TAKE A':'FLICKER · TAKE B',sA?'cold':'gold',false);
  ctx.restore();
}

export function drawMissSmudge(ctx, panel, miss) {
  if(!miss||miss.timer<=0)return;const a=min(1,miss.timer/.55),cx=panel.x+miss.x,cy=panel.y+miss.y,pri=miss.side===panel.side;
  ctx.save();ctx.globalAlpha=pri?a:a*.42;ctx.lineCap='round';
  for(const[col,lw]of[['rgba(20,14,12,.9)',6.6],['#EE4232',3.6],['rgba(255,156,136,.68)',1.2]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(cx-11,cy-10);ctx.quadraticCurveTo(cx+1,cy-1,cx+11,cy+10);ctx.moveTo(cx+10,cy-11);ctx.quadraticCurveTo(cx-1,cy+1,cx-11,cy+10);ctx.stroke();}
  if(pri)drawStampBadge(ctx,max(panel.x+108,min(panel.x+panel.w-108,cx)),max(panel.y+20,cy-31),miss.penalized===false?'CONTINUITY HOLDS':'CONTINUITY HOLDS · −4s','miss',true);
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
  if(!pointer.inside)return;const r=52,sw=52;
  for(const[panel,plate]of[[layout.panelA,plateA],[layout.panelB,plateB]]){
    const lx=panel.x+pointer.x,ly=panel.y+pointer.y;ctx.save();ctx.lineCap='round';
    ctx.strokeStyle='rgba(16,10,7,.42)';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(lx+r*.72+8,ly+r*.72+9);ctx.lineTo(lx+r*1.25+8,ly+r*1.25+9);ctx.stroke();
    ctx.fillStyle='rgba(16,10,7,.46)';ctx.beginPath();ctx.arc(lx+8,ly+10,r+5.5,0,TAU);ctx.fill();
    for(const[col,lw,a0,a1]of[['#18120E',13,.72,1.25],['#6E4627',9,.8,1.23],['#BD8B38',9.6,.71,.84],['#FBE5A4',2.4,.74,1.19]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(lx+r*a0,ly+r*a0);ctx.lineTo(lx+r*a1,ly+r*a1);ctx.stroke();}
    ctx.beginPath();ctx.arc(lx,ly,r,0,TAU);ctx.clip();ctx.fillStyle='#FAF5E8';ctx.fillRect(lx-r,ly-r,r*2,r*2);
    ctx.drawImage(plate,pointer.x-sw*.5,pointer.y-sw*.5,sw,sw,lx-r,ly-r,r*2,r*2);
    const gl=ctx.createLinearGradient(lx-r,ly-r,lx+r*.42,ly+r*.42);gl.addColorStop(0,'rgba(255,254,248,.38)');gl.addColorStop(.45,'rgba(255,254,246,0)');ctx.fillStyle=gl;ctx.fillRect(lx-r,ly-r,r*2,r*2);
    ctx.strokeStyle='rgba(255,254,248,.82)';ctx.lineWidth=3.4;ctx.beginPath();ctx.arc(lx,ly,r-6.5,-PI*.84,-PI*.42);ctx.stroke();
    ctx.strokeStyle='rgba(26,20,16,.38)';ctx.lineWidth=.9;for(let k=0;k<12;k++){const a=(k/12)*TAU,inn=k%3===0?r-9:r-5;ctx.beginPath();ctx.moveTo(lx+cos(a)*inn,ly+sin(a)*inn);ctx.lineTo(lx+cos(a)*(r-2),ly+sin(a)*(r-2));ctx.stroke();}
    for(const[col,lw]of[['rgba(255,252,240,.75)',2.6],['#E63B2E',1.2]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(lx-9,ly);ctx.lineTo(lx+9,ly);ctx.moveTo(lx,ly-9);ctx.lineTo(lx,ly+9);ctx.stroke();}
    ctx.restore();
    ctx.save();const br=ctx.createLinearGradient(lx-r,ly-r,lx+r,ly+r);br.addColorStop(0,'#FCE8AC');br.addColorStop(.45,'#C2913C');br.addColorStop(1,'#5E4315');
    ctx.beginPath();ctx.arc(lx,ly,r+3,0,TAU);ctx.strokeStyle='#19130E';ctx.lineWidth=8.4;ctx.stroke();ctx.strokeStyle=br;ctx.lineWidth=5.2;ctx.stroke();
    ctx.beginPath();ctx.arc(lx,ly,r+.5,0,TAU);ctx.strokeStyle='rgba(255,248,220,.88)';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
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

function drawStampBadge(ctx, cx, cy, text, kind = 'gold', lg = false) {
  ctx.save();ctx.font=lg?'800 12.5px "Cascadia Mono",Consolas,monospace':'800 11.5px "Cascadia Mono",Consolas,monospace';
  const pw=ctx.measureText(text).width+(lg?22:18),ph=lg?24:21;
  const[bg,brd,fg]=kind==='cold'?['rgba(12,36,50,.95)','#84E0FF','#EAFAFF']:kind==='miss'?['rgba(24,14,12,.95)','#F0543E','#FFE2D8']:['rgba(20,16,13,.95)','#E4BC62','#FFF6E0'];
  ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.roundRect(cx-pw*.5+1.8,cy-ph*.5+1.8,pw,ph,3.5);ctx.fill();
  ctx.fillStyle=bg;ctx.strokeStyle=brd;ctx.lineWidth=lg?1.7:1.5;ctx.beginPath();ctx.roundRect(cx-pw*.5,cy-ph*.5,pw,ph,3.5);ctx.fill();ctx.stroke();
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,cx,cy+.5);ctx.restore();
}