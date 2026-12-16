// Level-4 painterly gouache, weathered stucco & atmospheric dip-pen scene engine for MATCHCUT.
// Keyed-seed per-node isolation guarantees 100% pixel-identical Take A & Take B parity.

import {
  buildPaperSubstrate, fillGouacheWash, inkDipPenPath, inkDipPenRect, inkDipPenCircle,
  hatchShadowArea, drawContactAO, drawCastShadow, drawSpecularLift, hash32, mulberry32, shiftColor,
} from './medium.js';

export function renderFilmPlate(plateW, plateH, scene, variant, activeSlipMap, sharedPaper) {
  const canvas=document.createElement('canvas');canvas.width=plateW;canvas.height=plateH;
  const ctx=canvas.getContext('2d'),paper=sharedPaper||buildPaperSubstrate(plateW,plateH,scene.seed);ctx.drawImage(paper,0,0);
  for(const node of scene.nodes){const g=scene.grade?applyColorGradeTransform(node,scene.grade):node.props,sl=variant==='B'?activeSlipMap.get(node.id):null,pr=sl?{...g,...sl.patch}:g;if(pr.hidden)continue;ctx.save();drawSceneNode(ctx,node.type,pr,mulberry32(hash32(scene.seed,node.id)),plateW,plateH);ctx.restore();}
  ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.22;ctx.drawImage(paper,0,0);
  const vig=ctx.createRadialGradient(plateW*.5,plateH*.48,plateW*.34,plateW*.5,plateH*.5,plateW*.72);vig.addColorStop(0,'rgba(255,250,240,0)');vig.addColorStop(1,scene.grade==='dusk'||scene.grade==='nocturne'?'rgba(22,18,42,.24)':'rgba(68,44,26,.17)');
  ctx.globalAlpha=1;ctx.fillStyle=vig;ctx.fillRect(0,0,plateW,plateH);ctx.restore();ctx.strokeStyle='rgba(54,38,28,.38)';ctx.lineWidth=1.2;ctx.strokeRect(.6,.6,plateW-1.2,plateH-1.2);return canvas;
}

export function auditPlateParity(canvasA, canvasB, activeSlips) {
  const w=canvasA.width,h=canvasA.height,dA=canvasA.getContext('2d').getImageData(0,0,w,h).data,dB=canvasB.getContext('2d').getImageData(0,0,w,h).data;
  let leakPx=0;const per=activeSlips.map((s)=>({id:s.id,n:0,sx:0,sy:0,x0:w,y0:h,x1:0,y1:0}));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;if(abs(dA[i]-dB[i])+abs(dA[i+1]-dB[i+1])+abs(dA[i+2]-dB[i+2])<32)continue;
    let hit=-1,best=1e9;for(let k=0;k<activeSlips.length;k++){const s=activeSlips[k],d=Math.hypot(x-s.cx,y-s.cy);if(d<=max(48,(s.radius||22)*2.2)&&d<best){best=d;hit=k;}}
    if(hit>=0){const b=per[hit];b.n++;b.sx+=x;b.sy+=y;if(x<b.x0)b.x0=x;if(y<b.y0)b.y0=y;if(x>b.x1)b.x1=x;if(y>b.y1)b.y1=y;}else leakPx++;
  }
  const slips=per.map((b,i)=>{const s=activeSlips[i];if(b.n>=18){s.cx=round(b.sx/b.n);s.cy=round(b.sy/b.n);s.radius=max(16,min(29,round(max(b.x1-b.x0,b.y1-b.y0)*.56)));s.box=[b.x0,b.y0,b.x1,b.y1];}return{id:b.id,changedPx:b.n,span:b.n?max(b.x1-b.x0,b.y1-b.y0):0,cx:s.cx,cy:s.cy};});
  return{leakPx,slips};
}

export function applyColorGradeTransform(node, grade) {
  const p={...node.props},dk=grade==='nocturne'?-30:grade==='dusk'?-20:-10;
  if(node.type==='sky')return grade==='dusk'?{...p,top:'#1B2D56',mid:'#584B7A',low:'#C97B6B',horizon:'#F9C484',twilight:true,sunR:(p.sunR||20)+4}:grade==='nocturne'?{...p,top:'#111E3A',mid:'#233E64',low:'#4B6A86',horizon:'#D49468',twilight:true}:{...p,top:'#2E5B88',mid:'#B88472',low:'#E8A87E',horizon:'#FDE0A4',sunR:(p.sunR||20)+3};
  if(node.type==='clouds')return{...p,top:grade==='nocturne'?'#DFD4CE':'#FCE8CA',mid:grade==='nocturne'?'#A09CB4':'#E8B698',shade:grade==='nocturne'?'#58627E':'#9E7878'};
  if(node.type==='water')return{...p,color:shiftColor(p.color||'#247E9A',dk)};
  if(node.type==='ground')return{...p,color:shiftColor(p.color||'#E2C99E',dk+4),tileAlt:p.tileAlt?shiftColor(p.tileAlt,dk+6):undefined};
  if(node.type==='facade')return{...p,color:shiftColor(p.color||'#F3E3C2',dk+6),dadoColor:p.dadoColor?shiftColor(p.dadoColor,dk+4):undefined};
  if(node.type==='hills')return{...p,color:shiftColor(p.color||'#6B92A4',dk)};
  if(node.type==='window'&&(grade==='dusk'||grade==='nocturne'))return{...p,warmGlow:true};
  if(node.type==='bird'&&p.flying&&(grade==='dusk'||grade==='nocturne'))return{...p,color:'#EAE0C8'};
  return p;
}

export function drawSceneNode(ctx, type, p, rng, W, H) {
  const fn=PAINTERS[type];if(fn)fn(ctx,p,rng,W,H);
}

const INK='#3A281E',PI=Math.PI,TAU=PI*2,{cos,sin,abs,max,min,floor,round,pow}=Math;
const rp=(x,y,w,h)=>(c)=>{c.beginPath();c.rect(x,y,w,h);};
const pp=(pts)=>(c)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();};
const disc=(c,x,y,r,f,s,lw=1.1)=>{c.beginPath();c.arc(x,y,r,0,TAU);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke();}};
const ell=(c,x,y,rx,ry,f,s,lw=1.1,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke();}};
const seg=(c,pts,col,lw=1.5,cl=false)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);if(cl)c.closePath();c.stroke();};
const rct=(c,x,y,w,h,f,s,lw=1)=>{if(f){c.fillStyle=f;c.fillRect(x,y,w,h);}if(s){c.strokeStyle=s;c.lineWidth=lw;c.strokeRect(x,y,w,h);}};
const box=(c,x,y,w,h,col,rng,lw=1.15,o={blooms:1})=>{fillGouacheWash(c,rp(x,y,w,h),{x,y,w,h},col,rng,o);if(lw>0)inkDipPenRect(c,x,y,w,h,rng,{color:o.ink||INK,lineWidth:lw});};
const poly=(c,pts,col,rng,lw=1.2,o={blooms:1})=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[px,py]of pts){if(px<x0)x0=px;if(py<y0)y0=py;if(px>x1)x1=px;if(py>y1)y1=py;}fillGouacheWash(c,pp(pts),{x:x0,y:y0,w:max(2,x1-x0),h:max(2,y1-y0)},col,rng,o);if(lw>0)inkDipPenPath(c,pts,rng,{closed:true,color:o.ink||INK,lineWidth:lw});};
const fpoly=(c,pts,f,s,lw=1)=>{pp(pts)(c);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke();}};
const rg=(c,x,y,r0,r1,a,b)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
const lg=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[t,col]of stops)g.addColorStop(t,col);return g;};
const clip=(c,pathFn,fn)=>{c.save();pathFn(c);c.clip();fn();c.restore();};
const star=(c,cx,cy,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=(i/10)*TAU-PI*.5,rr=i%2?r*.45:r;if(i===0)c.moveTo(cx+cos(a)*rr,cy+sin(a)*rr);else c.lineTo(cx+cos(a)*rr,cy+sin(a)*rr);}c.closePath();c.fill();};

function paintStuccoFacade(ctx, x, y, w, h, col, rng) {
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.14; ell(ctx, x + rng() * w, y + rng() * h, 16 + rng() * 34, 10 + rng() * 20, shiftColor(col, i % 2 ? 15 : -16), null, 0, rng() * PI); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const cx = x + 16 + rng() * (w - 32), cy = y + 20 + rng() * (h - 45); seg(ctx, [[cx, cy], [cx + 6, cy + 8], [cx + 3, cy + 18]], 'rgba(72,48,32,.2)', 0.7); seg(ctx, [[cx + 0.7, cy + 0.6], [cx + 6.7, cy + 8.6], [cx + 3.7, cy + 18.6]], 'rgba(255,248,232,.26)', 0.5); }
}

function paintWaterReflection(c, p) {
  const { x, y, w = 64, h = 38, color = '#C94B38', stripeColor = '#FAF2DE', alpha = 0.46, shape = 'bars', dir = 1 } = p;
  c.globalAlpha = alpha;
  if (shape === 'sail') { for (let i = 0; i < 7; i++) { const t = i / 6, rw = w * (1 - t * .75), ox = dir * (rw * .28) + sin(i * 1.9) * 3; c.fillStyle = i === 0 ? '#2B5B78' : i === 3 ? color : stripeColor; c.beginPath(); c.roundRect(x + ox - rw * .2, y + t * h, rw, h / 7 - 1, 1.5); c.fill(); } }
  else if (shape === 'bell') { for (let i = 0; i < 8; i++) { const t = i / 7, rw = w * (1 - abs(t - .45) * .75); c.fillStyle = i === 3 ? stripeColor : color; c.beginPath(); c.roundRect(x - rw * .5 + sin(i * 1.8) * 4, y + t * h, rw, h / 8 - .8, 2); c.fill(); } }
  else { for (let i = 0; i < 7; i++) { const rw = w * (1 - i * .05); c.fillStyle = i % 2 === 0 ? color : stripeColor; c.beginPath(); c.roundRect(x - rw * .5 + sin(i * 1.7) * 5, y + (i / 7) * h, rw, h / 7 - 1.5, 2); c.fill(); } }
}

const PAINTERS = {
  sky(c,p,rng,W,H){
    const h=p.h??H*.52;
    rct(c,0,0,W,h,lg(c,0,0,0,h,[[0,p.top||'#2E7BB0'],[.45,p.mid||'#6FB6D8'],[.8,p.low||'#B8DFEA'],[1,p.horizon||'#FDE7BE']]));
    if(p.twilight){for(let i=0;i<22;i++)disc(c,rng()*W,rng()*h*.58,.9+rng()*.9,'rgba(255,246,216,.75)');}
    for(let i=0;i<6;i++)ell(c,W*(.12+rng()*.76),(.14+i*.13)*h,W*.44,12+rng()*14,i%2?'rgba(255,232,188,.11)':'rgba(255,248,232,.13)');
    if(p.sunX!==undefined){
      const sx=p.sunX,sy=p.sunY??58,sr=p.sunR??21;
      for(const dx of[-78,42])fpoly(c,[[sx,sy],[sx+dx-28,h],[sx+dx+28,h]],'rgba(255,244,206,.07)');
      disc(c,sx,sy,sr*4.4,rg(c,sx,sy,sr*.25,sr*4.4,'rgba(255,246,210,.88)','rgba(255,214,132,0)'));
      disc(c,sx,sy,sr,p.twilight?'#FFE4B2':'#FFF8DE');
    }
    if(p.kasbah){
      const b=p.kasbahY??132,mx=p.minaretX??396;
      fpoly(c,[[0,b],[84,b-46],[192,b-32],[310,b-52],[444,b-36],[592,b-48],[592,b]],'rgba(176,126,144,.42)');
      for(const[bx,bw,bh]of[[36,38,44],[112,50,38],[186,32,32],[340,44,36],[428,58,40],[504,38,34]]){
        rct(c,bx,b-bh,bw,bh+18,'#D4946E');rct(c,bx+bw-9,b-bh,9,bh+18,'#EEBD94');
        for(let kx=bx+3;kx<bx+bw-4;kx+=9)rct(c,kx,b-bh-4,5,4,'#C9845E');
        for(let wx=bx+8;wx<bx+bw-8;wx+=12)rct(c,wx,b-bh+10,4,7,'#5C3428');
      }
      rct(c,mx-11,b-72,22,78,'#C8805A');rct(c,mx+3,b-72,8,78,'#F0B68A');
      disc(c,mx,b-72,9,'#E6A478');disc(c,mx,b-84,2.8,'#FFD05A');rct(c,mx-3,b-58,6,9,'#4D2A20');
    }
    rct(c,0,h-36,W,36,lg(c,0,h-36,0,h,[[0,'rgba(253,234,200,0)'],[1,p.twilight?'rgba(232,162,108,.34)':'rgba(253,234,200,.42)']]));
  },
  clouds(c,p){
    for(const{x,y,s=1}of p.list||[]){
      const puffs=[[-26,4,13],[-12,-5,18],[6,-9,21],[24,-2,15],[34,5,10]];
      const path=(ct)=>{ct.beginPath();ct.moveTo(x-38*s,y+9*s);for(const[dx,dy,r]of puffs)ct.arc(x+dx*s,y+dy*s,r*s,PI,0,false);ct.lineTo(x+44*s,y+9*s);ct.closePath();};
      path(c);c.fillStyle=p.shade||'#B6C8DA';c.fill();
      clip(c,path,()=>{
        c.fillStyle=lg(c,x,y-28*s,x,y+8*s,[[0,p.top||'#FFFDF6'],[.75,p.mid||'#F7ECDA'],[1,p.shade||'#C4D3E2']]);
        c.beginPath();for(const[dx,dy,r]of puffs)c.arc(x+(dx+2.5)*s,y+(dy-3.5)*s,r*s,0,TAU);c.fill();
        rct(c,x-44*s,y+6*s,90*s,4*s,'rgba(255,228,182,.42)');
      });
    }
  },
  hills(c,p,rng,W){
    const bot=p.bottomY??p.baseY+84;
    const ridge=(yo,col,a,smooth=true)=>{
      const pts=[[0,p.baseY+yo],...p.peaks.map(([hx,hy])=>[hx,hy+yo]),[W,p.baseY+yo],[W,bot],[0,bot]];
      const fn=(ct)=>{ct.beginPath();ct.moveTo(pts[0][0],pts[0][1]);if(smooth){for(let i=1;i<pts.length-2;i++){const n=pts[i+1];ct.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+n[0])*.5,(pts[i][1]+n[1])*.5);}ct.lineTo(W,p.baseY+yo);ct.lineTo(W,bot);ct.lineTo(0,bot);}else for(let i=1;i<pts.length;i++)ct.lineTo(pts[i][0],pts[i][1]);ct.closePath();};
      c.save();c.globalAlpha=a;fillGouacheWash(c,fn,{x:0,y:80,w:W,h:bot-80},col,rng,{blooms:2,rim:false,streaks:4});c.restore();
    };
    ridge(-18,shiftColor(p.color||'#6E958C',34),.52,!p.snowCaps);
    ridge(0,p.color||'#6B92A4',.96,!p.snowCaps);
    if(p.village){
      rct(c,392,208,144,6,'#DECBA8');rct(c,392,214,144,2.5,'rgba(56,64,86,.26)');
      const cols=['#F6E4C6','#EBB89A','#E8C984','#F4DFBA','#E4A48E'];
      p.village.forEach(([vx,vy,vw=12,vh=9],i)=>{
        rct(c,vx,vy,vw,vh,cols[i%cols.length]);rct(c,vx,vy,vw*.36,vh,shiftColor(cols[i%cols.length],-18));
        rct(c,vx-1,vy-3.5,vw+2,3.8,'#C65A3E');rct(c,vx+vw*.55,vy+2.5,2,3.5,'#4B3A32');
      });
      rct(c,462,175,7,23,'#F6E8CC');fpoly(c,[[461,175],[465.5,168],[470,175]],'#C65A3E');
      for(const cx of[406,422,482,500,518])ell(c,cx,201,2.2,8,'#375C44');
      if(p.lighthouse){const[lx,ly]=p.lighthouse;rct(c,lx-3,ly-16,6,16,'#FAF4E6');rct(c,lx-3.5,ly-19,7,3,'#C94938');disc(c,lx,ly-18,4.5,rg(c,lx,ly-18,1,4.5,'rgba(255,238,150,.9)','rgba(255,220,110,0)'));}
      rct(c,336,bot-24,256,24,lg(c,0,bot-24,0,bot,[[0,'rgba(246,232,208,0)'],[1,'rgba(246,232,208,.36)']]));
    }
    if(p.snowCaps)for(const[hx,hy]of p.peaks){
      fpoly(c,[[hx,hy],[hx-26,hy+28],[hx-4,hy+22],[hx,hy+32]],'#B8D2E8');
      fpoly(c,[[hx,hy],[hx,hy+32],[hx+8,hy+24],[hx+26,hy+26]],'#FFFDF7');
    }
  },
  water(c,p,rng,W){
    const x=p.x??0,y=p.y,w=p.w??W,h=p.h,base=p.color||'#247E9A';
    const b=p.kidney?(ct)=>{ct.beginPath();ct.ellipse(x+w*.5,y+h*.5,w*.48,h*.44,-.08,0,TAU);}:rp(x,y,w,h);
    clip(c,b,()=>{
      rct(c,x,y,w,h,lg(c,x,y,x,y+h,[[0,shiftColor(base,-26)],[.48,base],[1,shiftColor(base,22)]]));
      if(p.sunGlintX!==undefined)for(let i=0;i<36;i++){const t=pow(i/36,1.32);ell(c,p.sunGlintX+(rng()-.5)*(12+t*46),y+5+t*(h-12),4.5+t*12+rng()*5,1.35,'rgba(255,246,204,.58)');}
      const n=p.ripples??26;
      for(let i=0;i<n;i++){const t=pow(i/n,1.45),ry=y+5+t*(h-10),rx=x+rng()*(w-24),rw=8+t*36+rng()*14;c.strokeStyle=i%3===0?'rgba(255,249,228,.56)':'rgba(14,48,68,.26)';c.lineWidth=i%3===0?1.35:.95;c.beginPath();c.moveTo(rx,ry);c.quadraticCurveTo(rx+rw*.5,ry+(rng()-.5)*2.4,rx+rw,ry);c.stroke();}
      if(p.blossoms)for(let i=0;i<p.blossoms;i++){const bx=x+22+rng()*(w-44),by=y+18+rng()*(h-36);disc(c,bx,by,2.8,'#FFF5DE');disc(c,bx+6,by-3,2.2,'#F29438');}
      if(p.quay){
        fpoly(c,[[x+w-78,y+h-30],[x+w-16,y+h-30],[x+w-24,y+h-19],[x+w-70,y+h-19]],'#F0E5CE',INK,1);
        rct(c,x+w-74,y+h-27,54,3,'#C94938');
        rct(c,x,y+h-14,w,6,'#E8D9BE');rct(c,x,y+h-8,w,8,'#AE9878');
        for(const bx of[x+52,x+188])rct(c,bx,y+h-18,7,8,'#5C412E',INK,.9);
      }
    });
    if(p.border){c.save();b(c);c.strokeStyle=p.border;c.lineWidth=p.borderW??6;c.stroke();c.strokeStyle=INK;c.lineWidth=1.1;c.stroke();c.restore();}
  },
  ground(c,p,rng,W,H){
    const x=p.x??0,y=p.y,w=p.w??W,h=p.h??(H-y);
    fillGouacheWash(c,rp(x,y,w,h),{x,y,w,h},p.color||'#E2C99E',rng,{lightLift:14,shadowDrop:-16,blooms:4,rim:false});
    clip(c,rp(x,y,w,h),()=>{
      if(p.pattern==='cobble'){
        const tones=['#DFC49B','#D4B589','#CAA67C','#D8B892','#C29B7B'];
        rct(c,x,y,w,7,'#EAE0CA');rct(c,x,y+7,w,5,'rgba(44,30,22,.3)');
        for(let ry=y+7,r=0;ry<y+h;r++){
          const rh=7.4+r*.72+r*r*.11,ps=.84+r*.11;let cx=x-((r%2)*14*ps);
          while(cx<x+w+14){
            const cw=(16+rng()*11)*ps,tc=tones[floor(rng()*tones.length)];
            c.fillStyle=tc;c.globalAlpha=.56;c.beginPath();c.roundRect(cx+1,ry+1,cw-2,rh-2,2.2);c.fill();
            if(ry>y+34)seg(c,[[cx+2,ry+1.5],[cx+cw-3,ry+1.5]],'rgba(255,248,228,.38)',.85);
            c.globalAlpha=.26;c.strokeStyle='#604632';c.lineWidth=.8;c.stroke();cx+=cw;
          }
          ry+=rh;
        }
        c.globalAlpha=1;
        rct(c,x,y,w,h,lg(c,0,y,0,y+h,[[0,'rgba(72,46,28,.04)'],[.55,'rgba(64,40,24,.06)'],[1,'rgba(56,34,20,.22)']]));
        for(let i=0;i<16;i++)ell(c,24+rng()*340,y+8+rng()*44,2.1,1.1,'#D63D6C',null,0,rng()*PI);
      }else if(p.pattern==='planks'){
        rct(c,x,y,w,h,lg(c,x,y,x,y+h,[[0,'rgba(255,232,184,.16)'],[1,'rgba(78,48,26,.14)']]));
        for(let py=y,r=0;py<y+h;r++){
          const ph=9.5+r*1.15;
          seg(c,[[x,py],[x+w,py]],'rgba(58,36,20,.34)',1.1);seg(c,[[x,py+1.3],[x+w,py+1.3]],'rgba(255,242,212,.22)',.75);
          for(let bx=x+28+((r%2)*42);bx<x+w;bx+=88){disc(c,bx,py+ph*.45,1.1,'rgba(48,30,18,.34)');disc(c,bx+5,py+ph*.45,1.1,'rgba(48,30,18,.34)');}
          py+=ph;
        }
      }else if(p.pattern==='tiles'){
        const alt=p.tileAlt||shiftColor(p.color||'#E2C99E',-24);
        for(let ry=y,r=0;ry<y+h;r++){
          const rh=(p.tileSize||24)*(.72+r*.08),cw=(p.tileSize||28)*(.86+r*.05);
          for(let col=0;col*cw<w+cw;col++){const tx=x+col*cw;if((r+col)%2){c.globalAlpha=.36;rct(c,tx,ry,cw,rh,alt);}c.globalAlpha=.17;rct(c,tx,ry,cw,rh,null,'#5E493A',.7);}
          ry+=rh;
        }
        c.globalAlpha=1;
      }else if(p.pattern==='meadow'){
        for(let i=0;i<82;i++){const gx=x+rng()*w,gy=y+8+rng()*(h-14);seg(c,[[gx-2.5,gy-6],[gx,gy],[gx+2.5,gy-5]],i%3?'#5C8E4B':'#3E6A3A',1.15);if(i%4===0)disc(c,gx,gy-6.5,2.2,i%12===0?'#4A86C8':i%8?'#F8F2E2':'#F6CB44');}
      }
      if(p.castPoly)drawCastShadow(c,p.castPoly,.32);
      if(p.sunPool)disc(c,p.sunPool[0],p.sunPool[1],p.sunPool[2],rg(c,p.sunPool[0],p.sunPool[1],10,p.sunPool[2],'rgba(255,244,198,.26)','rgba(255,244,198,0)'));
      if(p.pergolaShade){drawCastShadow(c,[[w-110,y+h],[w,y+h-90],[w,y+h]],.16);drawCastShadow(c,[[0,y+h-70],[95,y+h],[0,y+h]],.14);}
    });
    inkDipPenPath(c,[[x,y],[x+w,y]],rng,{color:'#584436',lineWidth:1.15,alpha:.68});
  },
  facade(c,p,rng){
    const{x,y,w,h,color='#F3E3C2'}=p;
    if(p.castShadow!==false)drawCastShadow(c,[[x,y+h],[x+w,y+h],[x+w-42,y+h+38],[x-42,y+h+38]],.22);
    fillGouacheWash(c,rp(x,y,w,h),{x,y,w,h},color,rng,{lightLift:16,shadowDrop:-16,blooms:4});
    clip(c,rp(x,y,w,h),()=>{
      rct(c,x,y,w,h,lg(c,x+w,y,x,y+h,[[0,'rgba(255,248,224,.24)'],[.52,'rgba(255,244,218,0)'],[1,'rgba(72,46,28,.16)']]));
      paintStuccoFacade(c,x,y,w,h,color,rng);
      if(p.dadoColor){
        const dh=p.dadoH??Math.min(46,h*.22);
        fillGouacheWash(c,rp(x,y+h-dh,w,dh),{x,y:y+h-dh,w,h:dh},p.dadoColor,rng,{blooms:1,rim:false});
        if(p.zellige){
          for(let zx=x+9;zx<x+w;zx+=18){
            fpoly(c,[[zx,y+h-dh+5],[zx+7,y+h-dh+12],[zx,y+h-dh+19],[zx-7,y+h-dh+12]],'#EAB844','#FAF1DF',.8);
            disc(c,zx,y+h-dh+12,2.4,'#2B7E74');
            rct(c,zx-9,y+h-dh+22,18,1.2,'rgba(250,241,223,.38)');
          }
        }else{
          c.strokeStyle='rgba(78,58,42,.22)';c.lineWidth=.8;
          for(let sy=y+h-dh+14;sy<y+h;sy+=14){seg(c,[[x,sy],[x+w,sy]],'rgba(78,58,42,.2)',.8);for(let sx=x+((sy%28)?14:0);sx<x+w;sx+=28)seg(c,[[sx,sy-14],[sx,sy]],'rgba(78,58,42,.18)',.7);}
        }
        rct(c,x,y+h-dh,w,2.5,'rgba(255,248,230,.5)');inkDipPenPath(c,[[x,y+h-dh],[x+w,y+h-dh]],rng,{color:INK,lineWidth:1.1,alpha:.68});
      }
      if(p.quoins){
        const qc=shiftColor(color,-12);
        for(let qy=y+10;qy<y+h-10;qy+=20){
          const qw=((qy/20)|0)%2?10:15;
          for(const qx of[x,x+w-qw]){rct(c,qx,qy,qw,16,qc,'rgba(72,52,36,.32)',.75);rct(c,qx+1,qy+1,qw-2,2,'rgba(255,252,240,.52)');rct(c,qx,qy+15,qw,2,'rgba(56,38,26,.22)');}
        }
      }
      if(p.merlons){for(let mx=x+8;mx<x+w-12;mx+=26){rct(c,mx,y-8,14,10,shiftColor(color,14));rct(c,mx-3,y+2,16,3,'rgba(52,32,24,.22)');}}
      if(p.corbels){for(let cx=x+16;cx<x+w-12;cx+=32){rct(c,cx,y+4,5,7,'#4E3122');rct(c,cx-2,y+11,6,3,'rgba(36,24,18,.26)');}}
      if(p.poster){const[px,py]=p.poster;rct(c,px,py,22,28,'#FAF1DC',INK,1);rct(c,px+3,py+3,16,13,'#4C96BE');disc(c,px+11,py+9,4,'#F4C44E');rct(c,px+3,py+17,16,8,'#C94938');}
      if(p.cornice!==false){
        rct(c,x,y,w,3,'rgba(255,248,230,.62)');rct(c,x,y+3,w,8,'rgba(38,28,24,.28)');
        for(let dx=x+6;dx<x+w-6;dx+=11)rct(c,dx,y+3,4,4,'rgba(248,236,214,.46)');
        drawSpecularLift(c,x+w-2,y+2,x+w-2,y+h-2,2.2,.58);
      }
    });
    inkDipPenRect(c,x,y,w,h,rng,{color:INK,lineWidth:1.35,wobble:.45});
  },
  roof(c,p,rng){
    const{x,y,w,h,color='#C95A3D',slope=18}=p;
    const pts=p.gable?[[x-8,y+h],[x+w*.5,y],[x+w+8,y+h]]:[[x+slope,y],[x+w-slope,y],[x+w+6,y+h],[x-6,y+h]];
    poly(c,pts,color,rng,0,{lightLift:18,shadowDrop:-22,blooms:2});
    clip(c,pp(pts),()=>{
      const rows=Math.max(3,Math.floor(h/10.5)),tcols=[color,shiftColor(color,14),shiftColor(color,-16),'#D97852'];
      for(let r=0;r<rows;r++){
        const ry=y+(r+1)*(h/rows);seg(c,[[x-10,ry],[x+w+10,ry]],'rgba(54,28,20,.34)',.9);
        for(let tx=x-6+(r%2)*7;tx<x+w+8;tx+=14){c.globalAlpha=.42;rct(c,tx,ry-h/rows,13,h/rows,tcols[Math.floor(rng()*tcols.length)]);c.globalAlpha=.4;c.strokeStyle='#482218';c.beginPath();c.arc(tx+7,ry,6.5,PI,0);c.stroke();}
      }
      c.globalAlpha=1;
    });
    for(let tx=x-2;tx<x+w+2;tx+=12)disc(c,tx+6,y+h,4.5,'#422218');
    drawSpecularLift(c,x+slope+4,y+2,x+w-slope-4,y+2,2,.62);
    inkDipPenPath(c,pts,rng,{closed:true,color:INK,lineWidth:1.45});
    if(p.chimney){
      const cx=x+w*(p.chimneyX??.78),cy=y-18;box(c,cx,cy,20,26,'#DFCEB4',rng,1.2);
      if(p.chimneyCap!==false){box(c,cx-3,cy-5,26,6,'#A64D38',rng,1.1);rct(c,cx+4,cy-10,4,5,'#B8563A',INK,.8);rct(c,cx+12,cy-10,4,5,'#B8563A',INK,.8);}
      if(p.smoke){for(let i=0;i<3;i++)ell(c,cx+14+i*11,cy-14-i*6,6+i*3,4+i*2,'rgba(255,250,242,.38)');}
    }
  },
  arch(c,p,rng){
    const{x,y,w,h,color='#4A3128',rimColor='#F3DFC2',horseshoe=false}=p,r=w*.5,ay=y+r;
    const b=(ct)=>{ct.beginPath();if(horseshoe){ct.arc(x+r,ay,r,PI*.85,PI*2.15,false);ct.lineTo(x+w*.84,y+h);ct.lineTo(x+w*.16,y+h);}else{ct.moveTo(x,y+h);ct.lineTo(x,ay);ct.arc(x+r,ay,r,PI,0,false);ct.lineTo(x+w,y+h);}ct.closePath();};
    c.save();c.strokeStyle=rimColor;c.lineWidth=7.5;b(c);c.stroke();c.restore();
    fillGouacheWash(c,b,{x,y,w,h},color,rng,{lightLift:12,shadowDrop:-24,blooms:2});
    hatchShadowArea(c,b,{x,y,w,h},rng,{spacing:5.5,alpha:.22});
    if(p.recess){
      clip(c,b,()=>{
        for(let ly=y+18;ly<y+h*.54;ly+=10)seg(c,[[x+12,ly],[x+w-12,ly]],'rgba(232,184,116,.4)',1);
        for(let lx=x+16;lx<x+w-12;lx+=10)seg(c,[[lx,y+14],[lx,y+h*.54]],'rgba(232,184,116,.4)',1);
        if(p.lantern!==false){
          const lx=x+r,ly=y+h*.44,lit=p.lanternLit!==false;
          if(lit){
            disc(c,lx,ly+16,58,rg(c,lx,ly,4,58,'rgba(255,214,116,.78)','rgba(255,176,68,0)'));
            ell(c,lx,y+h-6,w*.34,12,'rgba(255,212,118,.34)');
          }
          seg(c,[[lx,y+4],[lx,ly-10]],'#D4A142',1.5);
          fpoly(c,[[lx,ly-13],[lx+10,ly],[lx,ly+14],[lx-10,ly]],lit?'#FFF0AE':'#5C6D78',INK,1.1);
        }
      });
    }
    if(p.keystone!==false)poly(c,[[x+r-6,y-4],[x+r+6,y-4],[x+r+4,y+7],[x+r-4,y+7]],p.keystoneColor||'#DF9F42',rng,1.05);
    c.save();b(c);c.strokeStyle=INK;c.lineWidth=1.4;c.stroke();c.restore();
  },
  window(c,p,rng){
    const{x,y,w=44,h=58,shutterColor='#2E705C',glassColor='#3A5E7A',open=true,panes=4}=p,sw=Math.round(w*.44);
    box(c,x,y,w,h,p.warmGlow?'#8F5B32':glassColor,rng,0,{lightLift:18,shadowDrop:-20,blooms:1});
    clip(c,rp(x,y,w,h),()=>{
      if(p.warmGlow){
        rct(c,x,y,w,h,rg(c,x+w*.5,y+h*.4,4,w*.78,'rgba(255,232,148,.96)','rgba(124,62,26,.14)'));
        seg(c,[[x+w*.5,y],[x+w*.5,y+11]],INK,1.2);disc(c,x+w*.5,y+14,6.5,'#FFF5C8',INK,.9);
        for(const[dx,bh,bw]of[[9,20,6],[19,24,6],[29,17,5],[w-18,19,8]])rct(c,x+dx,y+h-bh,bw,bh-2,'rgba(52,30,20,.62)');
        seg(c,[[x+6,y+h*.62],[x+w*.46,y+6]],'rgba(255,250,234,.28)',3.2);
      }else{
        c.fillStyle='rgba(250,242,226,.44)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.3,y+h*.45,x+4,y+h);c.lineTo(x,y+h);c.fill();
        c.beginPath();c.moveTo(x+w,y);c.quadraticCurveTo(x+w*.7,y+h*.45,x+w-4,y+h);c.lineTo(x+w,y+h);c.fill();
        seg(c,[[x+5,y+h*.55],[x+w*.58,y+4]],'rgba(222,244,254,.44)',4);
      }
      rct(c,x,y,w,4,'rgba(32,38,64,.3)');rct(c,x,y,4,h,'rgba(32,38,64,.24)');
    });
    seg(c,[[x+w*.5,y],[x+w*.5,y+h]],'#F6EFE0',2.2);if(panes>=4)seg(c,[[x,y+h*.48],[x+w,y+h*.48]],'#F6EFE0',2.2);
    inkDipPenRect(c,x,y,w,h,rng,{color:INK,lineWidth:1.3});
    const sh=(sx,width)=>{drawCastShadow(c,[[sx-5,y+4],[sx,y],[sx,y+h],[sx-5,y+h+4]],.2);box(c,sx,y,width,h,shutterColor,rng,1.15);for(let i=1;i<8;i++)seg(c,[[sx+2,y+(i/8)*h],[sx+width-2,y+(i/8)*h]],'rgba(34,24,18,.34)',.85);};
    if(open){sh(x-sw-2,sw);sh(x+w+2,sw);}else{sh(x,w*.5);sh(x+w*.5,w*.5);}
    box(c,x-5,y+h,w+10,7,'#E7DBC5',rng,1.1);
  },
  door(c,p,rng){
    const{x,y,w=52,h=92,color='#2A6378',arched=false,knobSide='right'}=p;
    const b=arched?(ct)=>{ct.beginPath();ct.moveTo(x,y+h);ct.lineTo(x,y+w*.5);ct.arc(x+w*.5,y+w*.5,w*.5,PI,0,false);ct.lineTo(x+w,y+h);ct.closePath();}:rp(x,y,w,h);
    box(c,x-5,y-5,w+10,h+6,'#E4D4B8',rng,1.2);fillGouacheWash(c,b,{x,y,w,h},color,rng,{lightLift:12,shadowDrop:-22,blooms:2});
    inkDipPenRect(c,x+8,y+(arched?w*.48:12),w-16,h*.34,rng,{color:INK,lineWidth:.95,alpha:.52});
    inkDipPenRect(c,x+8,y+h*.58,w-16,h*.32,rng,{color:INK,lineWidth:.95,alpha:.52});
    disc(c,knobSide==='left'?x+10:x+w-10,y+h*.55,3.6,'#E8B84A',INK,1);
    if(p.number){rct(c,x+w*.5-11,y+6,22,13,'#F7EFE0',INK,1);c.fillStyle=INK;c.font='700 9.5px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(p.number),x+w*.5,y+13);}
  },
  awning(c,p,rng){
    const{x,y,w,h=40,stripes=10,colorA='#D14F38',colorB='#FAF1DE',invert=false,patchStripe=-1,patchColor='#2B7E94',finial=true,bulbs=false}=p,sw=w/stripes;
    drawCastShadow(c,[[x,y+h],[x+w,y+h],[x+w-22,y+h+32],[x-22,y+h+32]],.34);
    for(let i=0;i<stripes;i++){
      const sx=x+i*sw,col=i===patchStripe?patchColor:((invert?i%2===1:i%2===0)?colorA:colorB);
      poly(c,[[x+6+(i/stripes)*(w-12),y],[x+6+((i+1)/stripes)*(w-12),y],[sx+sw,y+h-8],[sx,y+h-8]],col,rng,0,{blooms:1,rim:false});
      drawSpecularLift(c,x+6+((i+.5)/stripes)*(w-12),y+2,sx+sw*.5,y+h-10,1.2,.24);
      c.fillStyle=shiftColor(col,-12);c.beginPath();c.moveTo(sx,y+h-8);c.lineTo(sx+sw,y+h-8);c.arc(sx+sw*.5,y+h-8,sw*.5,0,PI);c.closePath();
      c.fill();c.strokeStyle=INK;c.lineWidth=1;c.stroke();
      if(i===patchStripe)disc(c,sx+sw*.5,y+h-1,3.6,'#F4C44E',INK,.9);
    }
    inkDipPenPath(c,[[x+6,y],[x+w-6,y],[x+w,y+h-8],[x,y+h-8]],rng,{closed:true,color:INK,lineWidth:1.35});
    drawSpecularLift(c,x+8,y+1.5,x+w-8,y+1.5,1.6,.5);
    if(bulbs)for(let i=1;i<stripes;i++){const bx=x+i*sw,by=y+h+4;disc(c,bx,by,9.5,rg(c,bx,by,1,9.5,'rgba(255,240,170,.92)','rgba(255,220,110,0)'));disc(c,bx,by,2.4,'#FFF6CE','#946B2E',.6);}
    if(finial)for(const fx of[x-3,x+w+3])disc(c,fx,y+h-8,4.5,'#E5B24A',INK,1);
  },
  festoon(c,p){
    const{x0,y0,x1,y1,count=7,sag=26}=p;
    c.strokeStyle='rgba(44,34,26,.65)';c.lineWidth=1.1;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)*.5,(y0+y1)*.5+sag,x1,y1);c.stroke();
    for(let i=1;i<=count;i++){const t=i/(count+1),bx=x0+(x1-x0)*t,by=(1-t)*(1-t)*y0+2*(1-t)*t*((y0+y1)*.5+sag)+t*t*y1;disc(c,bx,by+3,10,rg(c,bx,by+3,1,10,'rgba(255,232,148,.85)','rgba(255,212,98,0)'));disc(c,bx,by+3,2.5,'#FFF6CE','#946B2E',.6);}
  },
  balcony(c,p,rng){const{x,y,w=86,h=30,bars=9,color='#2E2A2B'}=p;drawCastShadow(c,[[x,y+h],[x+w,y+h],[x+w-8,y+h+13],[x-8,y+h+13]],.22);box(c,x-4,y+h-6,w+8,8,'#D8C9AE',rng,1.1);seg(c,[[x,y],[x+w,y]],color,1.7);seg(c,[[x,y+6],[x+w,y+6]],color,1.7);for(let i=0;i<=bars;i++)seg(c,[[x+(i/bars)*w,y],[x+(i/bars)*w,y+h-6]],color,1.7);if(p.medallion!==false)disc(c,x+w*.5,y+h*.44,6.5,null,color,1.7);},
  flowerbox(c,p,rng){const{x,y,w=50,h=14,flowerColor='#E24C3B',blooms=6,boxColor='#B85A3A'}=p;for(let i=0;i<blooms*2;i++)disc(c,x+4+(i/(blooms*2-1))*(w-8),y-2-(i%3)*3.5,6.5,i%2?'#588C51':'#3E6E42');for(let i=0;i<blooms;i++){const bx=x+6+(i/Math.max(1,blooms-1))*(w-12),by=y-6-(i%2)*4;disc(c,bx,by,4.2,flowerColor,INK,.75);disc(c,bx-1,by-1,1.3,'#FFF3C4');}box(c,x,y,w,h,boxColor,rng,1.1);},
  vine(c,p,rng){
    const{x,y,w=135,h=115,flower='#D63D6C'}=p;
    seg(c,[[x+2,y+6],[x+w*.45,y+h*.34],[x+w*.86,y+h*.14]],'#5A3C28',2.4);seg(c,[[x+8,y+24],[x+w*.34,y+h*.68]],'#5A3C28',1.8);
    for(let i=0;i<36;i++){const t=i/35,lx=x+t*w*(.38+.62*rng()),ly=y+(1-t*.64)*h*rng();ell(c,lx,ly,7.5+rng()*5,4.2+rng()*3,i%3===0?'#284F32':i%3===1?'#447948':'#76A858',null,0,rng()*PI);}
    for(let i=0;i<28;i++){const t=i/27,fx=x+4+t*w*.88*(.45+.55*rng()),fy=y+4+(1-t*.68)*h*.85*rng();disc(c,fx,fy,4.2+rng()*2.4,i%3===0?'#F4789C':i%3===1?flower:'#B62450','#5B1A30',.5);disc(c,fx-.8,fy-.8,1,'#FFF3CC');}
  },
  bicycle(c,p,rng){const{x,y,color='#58A89C',basket=true}=p;drawCastShadow(c,[[x-24,y+16],[x+22,y+16],[x+8,y+24],[x-34,y+24]],.22);drawContactAO(c,x,y+18,30,5);for(const wx of[x-20,x+20]){disc(c,wx,y+6,12,null,'#2B2420',2.6);disc(c,wx,y+6,9,null,'rgba(245,238,224,.7)',.8);}seg(c,[[x-20,y+6],[x-4,y-10],[x+14,y-8],[x+20,y+6]],color,2.5);seg(c,[[x-4,y-10],[x-2,y+6],[x+14,y-8],[x+11,y-18],[x+4,y-19]],color,2.5);rct(c,x-10,y-14,10,4,'#7A4628');if(basket)box(c,x+13,y-18,12,10,'#D8A866',rng,1);},
  bistroTable(c,p,rng){
    const{x,y,r=34,cloth='#FAF2E1',stripe='#C94938',moka=true,cup=true,cupSide='left',croissant=true,bottle=false,paper=false}=p;
    drawCastShadow(c,[[x-r,y+40],[x+r*.6,y+40],[x-r*1.4,y+58],[x-r*.2,y+58]],.22);drawContactAO(c,x,y+44,r*.9,8);
    seg(c,[[x,y+14],[x,y+43]],'#2B2420',3);c.strokeStyle='#2B2420';c.lineWidth=3;c.beginPath();c.moveTo(x-16,y+44);c.quadraticCurveTo(x,y+36,x+16,y+44);c.stroke();
    const sk=(ct)=>{ct.beginPath();ct.moveTo(x-r,y);ct.lineTo(x-r*.92,y+21);ct.quadraticCurveTo(x-r*.45,y+27,x,y+21);ct.quadraticCurveTo(x+r*.45,y+27,x+r*.92,y+21);ct.lineTo(x+r,y);ct.closePath();};
    fillGouacheWash(c,sk,{x:x-r,y,w:r*2,h:28},shiftColor(cloth,-10),rng,{blooms:1});
    clip(c,sk,()=>{for(const fx of[-r*.48,0,r*.48])rct(c,x+fx-2,y,4,26,'rgba(64,46,32,.1)');if(stripe)seg(c,[[x-r,y+15],[x+r,y+15]],stripe,2.4);});
    c.save();sk(c);c.strokeStyle=INK;c.lineWidth=1.2;c.stroke();c.restore();
    fillGouacheWash(c,(ct)=>{ct.beginPath();ct.ellipse(x,y,r,r*.36,0,0,TAU);},{x:x-r,y:y-r*.36,w:r*2,h:r*.72},cloth,rng,{blooms:1});
    ell(c,x,y,r,r*.36,null,INK,1.25);
    if(paper){fpoly(c,[[x-24,y+2],[x-8,y-2],[x-4,y+5],[x-20,y+9]],'#F4EAD0',INK,.8);seg(c,[[x-19,y+3],[x-10,y+1]],'rgba(60,44,34,.45)',.8);}
    if(moka){
      const mx=x+6,my=y-1;drawContactAO(c,mx,my+2,7,3,.8);
      poly(c,[[mx-6,my+1],[mx-4,my-8],[mx-6,my-17],[mx+6,my-17],[mx+4,my-8],[mx+6,my+1]],'#C9D2D8',rng,1.1);
      c.strokeStyle='#241C17';c.lineWidth=2;c.beginPath();c.moveTo(mx+5,my-14);c.quadraticCurveTo(mx+12,my-12,mx+6,my-5);c.stroke();
      disc(c,mx,my-19,2.2,'#241C17');drawSpecularLift(c,mx-3,my-15,mx-2,my-2,1.2,.85);
    }
    if(cup){const cx=cupSide==='left'?x-14:x+15,cy=y+1;ell(c,cx,cy+2,7,2.6,'#FAF5EA',INK,1);rct(c,cx-4.5,cy-6,9,7.5,p.cupColor||'#2C7288',INK,1);}
    if(croissant)ell(c,x-1,y+4,7,3.6,'#DF963F',INK,1,-.15);
    if(bottle){box(c,x-16,y-17,8,17,p.bottleColor||'#3D6E48',rng,1);rct(c,x-15,y-12,6,6,'#F7EBD2');disc(c,x+2,y-4,2.6,'#A82834',INK,.8);}
  },
  chair(c,p,rng){const{x,y,dir=1,color='#C8593E'}=p,bx=x-dir*11;drawCastShadow(c,[[x-12,y+34],[x+12,y+34],[x-6,y+44],[x-26,y+44]],.22);drawContactAO(c,x,y+36,15,5);seg(c,[[x-10,y+14],[x-12,y+36]],'#3C2A1E',2.2);seg(c,[[x+10,y+14],[x+12,y+36]],'#3C2A1E',2.2);seg(c,[[bx,y+14],[bx-dir*2,y-16]],'#3C2A1E',2.2);box(c,x-13,y+11,26,5.5,'#DFB97A',rng,1);ell(c,bx-dir,y-8,5.5,11,color,INK,1.3,dir*-.1);ell(c,bx-dir,y-8,2.6,6,'#FAF0DA',null,0,dir*-.1);},
  chalkboard(c,p,rng){const{x,y,w=42,h=58,header='MENU',lines=3,accent='#E5B44A'}=p;drawCastShadow(c,[[x,y+h+5],[x+w,y+h+5],[x+w-18,y+h+18],[x-18,y+h+18]],.24);drawContactAO(c,x+w*.5,y+h+4,w*.48,6);box(c,x,y,w,h,'#8C5835',rng,1.25);box(c,x+4,y+4,w-8,h-12,'#283130',rng,0,{blooms:1,rim:false});c.fillStyle=accent;c.font='700 9px Georgia,serif';c.textAlign='center';c.fillText(header,x+w*.5,y+16);for(let i=0;i<lines;i++)seg(c,[[x+9,y+24+i*8],[x+w-9-(i%2)*5,y+24+i*8]],'rgba(248,242,228,.78)',1.35);seg(c,[[x+3,y+h],[x+1,y+h+7]],INK,2);seg(c,[[x+w-3,y+h],[x+w-1,y+h+7]],INK,2);},
  clock(c,p,rng){
    const{x,y,r=18,hour=3,min=0,rimColor='#C7923E',numeral='XII',style='classic'}=p,z=style==='zellige';
    drawContactAO(c,x-2,y+3,r*.95,r*.95,.45);
    if(z){const oct=[];for(let i=0;i<8;i++){const a=(i/8)*TAU+PI/8;oct.push([x+cos(a)*(r+5),y+sin(a)*(r+5)]);}fpoly(c,oct,'#D8A23C',INK,1.3);disc(c,x,y,r,'#1F5468','#F2C964',1.5);}
    else{disc(c,x,y,r+3,rimColor);inkDipPenCircle(c,x,y,r+3,rng,{color:INK,lineWidth:1.2});disc(c,x,y,r,'#FAF4E6',INK,1);}
    const tk=z?'#F4CA64':INK,hd=z?'#FFF4D4':INK;
    for(let i=0;i<12;i++){const a=(i/12)*TAU-PI*.5;seg(c,[[x+cos(a)*(r-4),y+sin(a)*(r-4)],[x+cos(a)*(r-1.5),y+sin(a)*(r-1.5)]],tk,1.1);}
    if(!z){c.fillStyle=INK;c.font='700 7.5px Georgia,serif';c.textAlign='center';c.fillText(numeral,x,y-r+10);}else star(c,x,y,4.5,'#E8B848');
    const ha=((hour%12)/12+min/720)*TAU-PI*.5,ma=(min/60)*TAU-PI*.5;
    seg(c,[[x,y],[x+cos(ha)*r*.52,y+sin(ha)*r*.52]],hd,2.3);seg(c,[[x,y],[x+cos(ma)*r*.76,y+sin(ma)*r*.76]],hd,1.6);disc(c,x,y,2.1,z?'#F4C44E':'#C94432');
  },
  sign(c,p,rng){
    const{x,y,w=84,h=24,text='CAFE',bg='#244A5E',fg='#F6E8C6',emblem=null}=p;
    drawCastShadow(c,[[x,y+h],[x+w,y+h],[x+w-4,y+h+5],[x-4,y+h+5]],.24);
    for(const sx of[x+10,x+w-10])seg(c,[[sx,y-6],[sx,y]],'#2B2420',1.6);
    box(c,x,y,w,h,bg,rng,1.3);rct(c,x+3,y+3,w-6,h-6,null,fg,.9);
    c.fillStyle=fg;c.font='700 11.5px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x+w*.5+(emblem?7:0),y+h*.54);
    if(emblem==='star')star(c,x+13,y+h*.5,5.2,'#F2C354');
    else if(emblem==='anchor'){seg(c,[[x+13,y+7],[x+13,y+h-7]],'#F2C354',1.4);c.beginPath();c.arc(x+13,y+h-10,4.5,.2,PI-.2);c.stroke();}
    else if(emblem==='cup')rct(c,x+9,y+8,8,8,'#F2C354');
  },
  weathervane(c,p){const{x,y,dir=1,color=INK}=p;seg(c,[[x,y+22],[x,y-16]],color,2);seg(c,[[x-18,y-6],[x+18,y-6]],color,2);fpoly(c,[[x+dir*21,y-6],[x+dir*11,y-11],[x+dir*11,y-1]],color);fpoly(c,[[x-dir*18,y-6],[x-dir*10,y-12],[x-dir*13,y-6],[x-dir*10,y]],color);},
  sailboat(c,p,rng){
    const{x,y,s=1,hull='#C74938',sail='#FAF3E2',stripe='#2E6982',dir=1,pennant='#F2C14E'}=p;
    seg(c,[[x-28*s,y+4*s],[x+28*s,y+4*s]],'rgba(255,250,236,.72)',1.4);
    seg(c,[[x-dir*18*s,y+6*s],[x-dir*38*s,y+9*s]],'rgba(255,248,228,.44)',1);
    poly(c,[[x-22*s,y-4*s],[x+22*s,y-4*s],[x+15*s,y+4*s],[x-16*s,y+4*s]],hull,rng,1.15,{blooms:1,ink:'#1F3A4C'});
    seg(c,[[x,y-4*s],[x,y-46*s]],'#1F3A4C',1.5);
    const sp=[[x+dir*2*s,y-42*s],[x+dir*24*s,y-8*s],[x+dir*2*s,y-8*s]];poly(c,sp,sail,rng,0);
    if(stripe)clip(c,pp(sp),()=>rct(c,x-26*s,y-22*s,52*s,5*s,stripe));
    inkDipPenPath(c,sp,rng,{closed:true,color:'#2B4454',lineWidth:1.1});
    poly(c,[[x-dir*2*s,y-36*s],[x-dir*16*s,y-8*s],[x-dir*2*s,y-8*s]],shiftColor(sail,-8),rng,1,{blooms:1,ink:'#2B4454'});
    if(pennant)fpoly(c,[[x,y-46*s],[x+dir*12*s,y-43*s],[x,y-40*s]],pennant);
  },
  bridge(c,p,rng){
    const{x,y,w=220,h=76,color='#E4D4B7',balusters=9}=p;
    const b=(ct)=>{ct.beginPath();ct.moveTo(x,y+h);ct.lineTo(x,y+26);ct.quadraticCurveTo(x+w*.5,y,x+w,y+26);ct.lineTo(x+w,y+h);ct.lineTo(x+w*.78,y+h);ct.arc(x+w*.5,y+h,w*.28,0,PI,true);ct.closePath();};
    fillGouacheWash(c,b,{x,y,w,h},color,rng,{blooms:2});hatchShadowArea(c,b,{x,y:y+h*.5,w,h:h*.5},rng,{alpha:.16});
    c.save();b(c);c.strokeStyle=INK;c.lineWidth=1.4;c.stroke();c.lineWidth=1.8;c.beginPath();c.moveTo(x,y+14);c.quadraticCurveTo(x+w*.5,y-12,x+w,y+14);c.stroke();
    for(let i=1;i<balusters;i++){const t=i/balusters,bx=x+t*w,ty=(1-t)*(1-t)*(y+14)+2*(1-t)*t*(y-12)+t*t*(y+14);rct(c,bx-2.5,ty+1,5,13,'#EFE3CB',INK,1.4);}
    c.restore();
  },
  gondola(c,p,rng){const{x,y,s=1,seatColor='#C94435',dir=1,ferro=true}=p;c.translate(x,y);c.scale(dir*s,s);poly(c,[[-46,-6],[-32,6],[30,6],[48,-10],[42,-16],[32,-2],[-30,-2],[-42,-12]],'#23242A',rng,1.25);box(c,-12,-10,22,9,seatColor,rng,1);if(ferro){c.strokeStyle='#DCE2E6';c.lineWidth=2.1;c.beginPath();c.moveTo(45,-14);c.quadraticCurveTo(54,-24,44,-26);c.stroke();}},
  mooringPoles(c,p,rng){for(const[px,py,ph]of p.poles||[]){box(c,px-4.5,py,9,ph,p.base||'#FAF2E1',rng,0);clip(c,rp(px-4.5,py,9,ph),()=>{for(let sy=py;sy<py+ph+16;sy+=14)seg(c,[[px-6,sy],[px+6,sy-8]],p.stripe||'#C94738',4.2);});inkDipPenRect(c,px-4.5,py,9,ph,rng,{color:INK,lineWidth:1.1});disc(c,px,py,4.4,'#E5B44A',INK,1);}},
  palm(c,p){
    const{x,y,h=130,lean=16,fronds=7,coconuts=2}=p,tx=x+lean,ty=y-h;
    drawCastShadow(c,[[x,y],[x-52,y+28],[x-36,y+36],[x+8,y+4]],.2);drawContactAO(c,x,y,14,5);
    c.strokeStyle='#7E593E';c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+lean*.35,y-h*.55,tx,ty);c.stroke();c.strokeStyle=INK;c.lineWidth=1.2;c.stroke();
    for(let i=0;i<fronds;i++){const a=-PI*1.15+(i/max(1,fronds-1))*PI*1.45,len=42+(i%3)*8,ex=tx+cos(a)*len,ey=ty+sin(a)*len+16,mx=tx+cos(a)*len*.55,my=ty+sin(a)*len*.55-8;c.fillStyle=i%2?'#649854':'#467642';c.strokeStyle='#253824';c.lineWidth=1;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(mx,my-7,ex,ey);c.quadraticCurveTo(mx,my+7,tx,ty);c.fill();c.stroke();}
    for(let k=0;k<coconuts;k++)disc(c,tx-4+k*6,ty+6,3.6,'#5B3A24');
  },
  cypress(c,p,rng){
    const{x,y,h=92,w=26,style='cypress',color='#3C6944',fruit=0}=p;
    drawCastShadow(c,[[x-4,y],[x+8,y],[x-32,y+26],[x-44,y+22]],.22);drawContactAO(c,x,y,w*.65,5);
    box(c,x-4,y-22,8,22,'#6F4E37',rng,0);
    if(p.urn)box(c,x-12,y-18,24,18,'#C85E3C',rng,1.1);
    const b=style==='cypress'?(ct)=>{ct.beginPath();ct.moveTo(x,y-h);ct.quadraticCurveTo(x+w*.6,y-h*.55,x+w*.45,y-16);ct.quadraticCurveTo(x,y-10,x-w*.45,y-16);ct.quadraticCurveTo(x-w*.6,y-h*.55,x,y-h);ct.closePath();}:(ct)=>{ct.beginPath();ct.arc(x-w*.34,y-h*.52,w*.42,0,TAU);ct.arc(x+w*.34,y-h*.5,w*.4,0,TAU);ct.arc(x,y-h*.72,w*.48,0,TAU);};
    fillGouacheWash(c,b,{x:x-w,y:y-h,w:w*2,h},color,rng,{lightLift:18,shadowDrop:-20,blooms:2});
    clip(c,b,()=>{for(let i=0;i<14;i++)disc(c,x+(rng()-.45)*w*.85,y-22-rng()*(h-26),4+rng()*5,i%3===0?shiftColor(color,22):shiftColor(color,-16));});
    hatchShadowArea(c,b,{x:x-w,y:y-h,w,h},rng,{alpha:.18});
    c.save();b(c);c.strokeStyle='#243826';c.lineWidth=1.15;c.stroke();
    for(let i=0;i<fruit;i++)disc(c,x-w*.3+(i%3)*w*.3,y-h*.45-Math.floor(i/3)*14,3.6,p.fruitColor||'#F2B830',INK,.8);
    c.restore();
  },
  fountain(c,p,rng){const{x,y,r=56,waterColor='#46A4B8',jets=3,finial=true}=p;drawContactAO(c,x,y+18,r*1.05,16);fillGouacheWash(c,(ct)=>{ct.beginPath();ct.ellipse(x,y+10,r,r*.34,0,0,TAU);},{x:x-r,y:y-10,w:r*2,h:42},'#E2D4BA',rng,{blooms:2});ell(c,x,y+10,r,r*.34,null,INK,1.3);ell(c,x,y+7,r*.84,r*.25,waterColor);ell(c,x,y+7,r*.64,r*.18,null,'rgba(255,248,224,.45)',1.1);ell(c,x,y+7,r*.42,r*.11,null,'rgba(255,248,224,.38)',.95);box(c,x-8,y-34,16,40,'#D8C9AD',rng,1.1);ell(c,x,y-32,24,7.5,'#EAE0CB',INK,1.15);if(finial)disc(c,x,y-42,5.5,'#D9B97C',INK,1.1);c.strokeStyle='rgba(252,250,242,.9)';c.lineWidth=1.8;for(let i=0;i<jets;i++){const sp=(i-(jets-1)*.5)*20;c.beginPath();c.moveTo(x,y-45);c.quadraticCurveTo(x+sp*.5,y-64,x+sp,y+6);c.stroke();}},
  umbrella(c,p,rng){const{x,y,r=46,colorA='#E55A3C',colorB='#FAF2DE',panels=6,tilt=0}=p;drawCastShadow(c,[[x-r*.8,y+66],[x+r*.4,y+66],[x-r*.3,y+84],[x-r*1.2,y+80]],.22);c.translate(x,y);c.rotate(tilt);seg(c,[[0,0],[0,68]],'#69472C',3.2);for(let i=0;i<panels;i++)poly(c,[[0,-24],[-r+((i+1)/panels)*r*2,4],[-r+(i/panels)*r*2,4]],i%2===0?colorA:colorB,rng,1,{blooms:1,rim:false});disc(c,0,-26,3.5,'#E5B44A',INK,.9);},
  lounger(c,p,rng){const{x,y,color='#2F8B9C',towel='#E8A938',dir=1}=p;drawContactAO(c,x,y+14,34,6);c.translate(x,y);c.scale(dir,1);seg(c,[[-30,12],[-26,4],[14,4],[30,-14]],'#3B3A3C',2.2);seg(c,[[16,4],[22,12]],'#3B3A3C',2.2);poly(c,[[-28,3],[14,3],[28,-13],[24,-17],[11,-2],[-28,-2]],color,rng,1.1);if(towel)box(c,-14,-3,20,7,towel,rng,.95);},
  rug(c,p,rng){const{x,y,w=44,h=64,bg='#B83D32',border='#E6B348',motif='diamond',fringe=true}=p,cx=x+w*.5,cy=y+h*.5;drawCastShadow(c,[[x-4,y+4],[x+w,y+4],[x+w,y+h+5],[x-4,y+h+5]],.22);box(c,x,y,w,h,bg,rng,1.2,{blooms:2});rct(c,x+5,y+5,w-10,h-10,null,border,3);if(motif==='diamond')fpoly(c,[[cx,cy-14],[cx+11,cy],[cx,cy+14],[cx-11,cy]],border);else for(let k=-1;k<=1;k++)seg(c,[[x+9,cy+k*12],[cx,cy+k*12-6],[x+w-9,cy+k*12]],border,2.8);if(fringe)for(let fx=x+4;fx<=x+w-4;fx+=5)seg(c,[[fx,y+h],[fx,y+h+6]],'#F5EAD2',1.4);},
  laundry(c,p,rng){const{x0,y0,x1,y1,items=['#F7EFE0','#3C7E96','#E5A83B','#D4523E'],sag=16}=p;c.strokeStyle='#4B3A2E';c.lineWidth=1.1;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)*.5,(y0+y1)*.5+sag,x1,y1);c.stroke();items.forEach((col,i)=>{const t=(i+1)/(items.length+1),ix=x0+(x1-x0)*t,iy=(1-t)*(1-t)*y0+2*(1-t)*t*((y0+y1)*.5+sag)+t*t*y1;box(c,ix-(15+(i%2)*5)*.5,iy+1,15+(i%2)*5,19+(i%3)*4,col,rng,1);});},
  pottery(c,p,rng){for(const raw of p.pots||[]){const pot=Array.isArray(raw)?{dx:raw[0],dy:raw[1],r:raw[2],h:raw[3],color:raw[4],band:raw[5]}:raw,px=p.x+pot.dx,py=p.y+(pot.dy||0),r=pot.r||12,h=pot.h||24;drawCastShadow(c,[[px-r*.5,py],[px+r*.6,py],[px-r*.5,py+8],[px-r*1.4,py+7]],.22);drawContactAO(c,px,py+2,r*.85,4);const b=(ct)=>{ct.beginPath();ct.moveTo(px-r*.55,py);ct.quadraticCurveTo(px-r*1.15,py-h*.45,px-r*.45,py-h);ct.lineTo(px+r*.45,py-h);ct.quadraticCurveTo(px+r*1.15,py-h*.45,px+r*.55,py);ct.closePath();};fillGouacheWash(c,b,{x:px-r,y:py-h,w:r*2,h},pot.color||'#C8603C',rng,{blooms:1});if(pot.band)clip(c,b,()=>rct(c,px-r,py-h*.62,r*2,4.5,pot.band));c.save();b(c);c.strokeStyle=INK;c.lineWidth=1.15;c.stroke();drawSpecularLift(c,px+r*.38,py-h*.78,px+r*.46,py-h*.25,1.3,.75);c.restore();}},
  lamp(c,p){const{x,y,h=76,lit=true,headStyle='globe'}=p,ly=y-h-8,col=lit?'#FFF1B8':'#7D8B94';drawContactAO(c,x,y,8,3);seg(c,[[x,y],[x,y-h]],'#2B2420',3.1);if(lit)disc(c,x,ly,24,rg(c,x,ly,2,24,'rgba(255,232,138,.88)','rgba(255,212,98,0)'));if(headStyle==='globe')disc(c,x,ly,8.5,col,INK,1.2);else rct(c,x-7,ly-8,14,16,col,INK,1.2);},
  bird(c,p){const{x,y,dir=1,flying=false,color='#4D5C6E',s=1}=p;c.translate(x,y);c.scale(dir*s,s);if(flying){c.strokeStyle=color;c.lineWidth=1.9;c.lineCap='round';c.beginPath();c.moveTo(-12,2);c.quadraticCurveTo(-5,-7,0,0);c.quadraticCurveTo(5,-7,12,2);c.stroke();}else{drawContactAO(c,-2,7.5,9,3,.85);ell(c,0,0,8,5,color,INK,1,-.2);disc(c,6.5,-5.5,3.8,color,INK,1);fpoly(c,[[-7,1],[-14,4],[-7,4]],color);fpoly(c,[[10,-6],[14.5,-4.5],[10,-3.5]],'#E5A23C');}},
  cat(c,p){const{x,y,color='#D47B38',tailDir=1,awake=false}=p;drawCastShadow(c,[[x-12,y+5],[x+12,y+5],[x+2,y+12],[x-22,y+12]],.22);drawContactAO(c,x,y+6,15,4.5);c.translate(x,y);ell(c,0,0,12,7.5,color,INK,1.15);disc(c,-8,-5,6.2,color,INK,1.15);fpoly(c,[[-13,-9],[-11,-15],[-8,-10]],color,INK,1.15);fpoly(c,[[-7,-10],[-4,-15],[-3,-9]],color,INK,1.15);if(awake){disc(c,-10,-5,1.5,'#58A65C');disc(c,-6,-5,1.5,'#58A65C');}else{seg(c,[[-11,-5],[-8.5,-5]],INK,1.1);seg(c,[[-7,-5],[-4.5,-5]],INK,1.1);}c.strokeStyle=color;c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(10,2);c.quadraticCurveTo(18,tailDir>0?-9:11,22,tailDir>0?-4:6);c.stroke();c.strokeStyle=INK;c.lineWidth=.9;c.stroke();},
  bunting(c,p){const{x0,y0,x1,y1,count=7,colors=['#D94C38','#F2C14E','#3A8396','#FAF1DC'],sag=16}=p;c.strokeStyle='#4A3A2E';c.lineWidth=1.1;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)*.5,(y0+y1)*.5+sag,x1,y1);c.stroke();for(let i=0;i<count;i++){const t=(i+.5)/count,px=x0+(x1-x0)*t,py=(1-t)*(1-t)*y0+2*(1-t)*t*((y0+y1)*.5+sag)+t*t*y1;fpoly(c,[[px-7,py],[px+7,py],[px,py+15]],colors[i%colors.length],INK,.95);}},
  cabana(c,p,rng){const{x,y,w=68,h=84,colorA='#2E7C92',colorB='#FAF1DC',flag='#E04B3A',doorOpen=true}=p,sw=w/6;drawCastShadow(c,[[x,y+h],[x+w,y+h],[x+w-22,y+h+18],[x-22,y+h+18]],.24);drawContactAO(c,x+w*.5,y+h+2,w*.54,7);for(let i=0;i<6;i++)box(c,x+i*sw,y+22,sw,h-22,i%2===0?colorA:colorB,rng,0,{blooms:1,rim:false});inkDipPenRect(c,x,y+22,w,h-22,rng,{color:INK,lineWidth:1.3});poly(c,[[x-4,y+22],[x+w*.5,y],[x+w+4,y+22]],colorA,rng,1.3);if(doorOpen)box(c,x+w*.28,y+36,w*.44,h-36,'#263844',rng,1.1);if(flag){seg(c,[[x+w*.5,y],[x+w*.5,y-18]],INK,1.4);fpoly(c,[[x+w*.5,y-18],[x+w*.5+16,y-13],[x+w*.5,y-8]],flag,INK,.9);}},
  breezeblock(c,p,rng){const{x,y,cols=6,rows=3,size=22,color='#EFE5CF',gapCol=-1}=p;for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){const bx=x+col*size,by=y+r*size;box(c,bx,by,size,size,color,rng,0,{blooms:1,rim:false});rct(c,bx,by,size,size,null,'#4B3C32',1);if(col!==gapCol||r!==1)fpoly(c,[[bx+size*.5,by+4],[bx+size-4,by+size*.5],[bx+size*.5,by+size-4],[bx+4,by+size*.5]],'#4B7D8E');}},
  reflection(c,p){paintWaterReflection(c,p);},
  crane(c,p){
    const{x,y,w=88,h=148,color='#C85236',hookLen=36,flood=false}=p;
    if(flood){fpoly(c,[[x+w,y+18],[x+w-58,y+18+hookLen+72],[x+w+58,y+18+hookLen+72]],lg(c,x+w,y+18,x+w,y+18+hookLen+72,[[0,'rgba(255,232,148,.34)'],[1,'rgba(255,220,124,0)']]));}
    seg(c,[[x,y+h],[x+22,y],[x+w,y+18]],color,7);seg(c,[[x+48,y+h],[x+22,y]],color,7);
    seg(c,[[x,y+h],[x+22,y],[x+w,y+18]],INK,1.3);seg(c,[[x+w,y+18],[x+w,y+18+hookLen]],'#2D2A29',2.2);
    disc(c,x+w,y+18,6.5,'#F4C852',INK,1.1);
  },
  bathysphere(c,p,rng){
    const{x,y,r=44,color='#E8B63A',stripe='#C94432',portholes=3,hatchOpen=false}=p,body=(ct)=>{ct.beginPath();ct.arc(x,y,r,0,TAU);};
    disc(c,x,y,r*1.45,rg(c,x,y,r*.4,r*1.45,'rgba(255,226,128,.22)','rgba(255,212,98,0)'));
    drawContactAO(c,x,y+r+8,r*.8,10);fillGouacheWash(c,body,{x:x-r,y:y-r,w:r*2,h:r*2},color,rng,{lightLift:26,shadowDrop:-24,blooms:2});
    clip(c,body,()=>{rct(c,x-r,y-6,r*2,12,stripe);for(let i=0;i<12;i++){const a=(i/12)*TAU;disc(c,x+Math.cos(a)*(r-5),y+Math.sin(a)*(r-5),1.5,'#6B4A14');}});
    inkDipPenCircle(c,x,y,r,rng,{color:INK,lineWidth:1.6});
    drawSpecularLift(c,x-r*.55,y-r*.55,x-r*.2,y-r*.72,3,.65);
    for(let i=0;i<portholes;i++){const px=x+(i-(portholes-1)*.5)*24;disc(c,px,y,9.2,'#FFE694',INK,2.2);disc(c,px,y,6,'#52B6CE');drawSpecularLift(c,px-3,y-4,px+2,y-2,1.5,.9);}
    box(c,x-14,y-r-8,28,10,'#C99636',rng,1.2);if(hatchOpen)seg(c,[[x+14,y-r-8],[x+28,y-r-24]],'#8A6424',3.4);
  },
  boatHull(c,p,rng){const{x,y,w=220,h=92,hull='#C94836',trim='#FAF1DC',portholes=4,cabin=true}=p;drawContactAO(c,x+w*.5,y+h+8,w*.45,11);for(const cx of[x+46,x+w-52])box(c,cx,y+h-10,14,24,'#7A5436',rng,1.1);const pts=[[x,y+26],[x+w,y+18],[x+w-26,y+h],[x+24,y+h]];poly(c,pts,hull,rng,0,{blooms:2});clip(c,pp(pts),()=>rct(c,x,y+20,w,16,trim));inkDipPenPath(c,pts,rng,{closed:true,color:INK,lineWidth:1.5});for(let i=0;i<portholes;i++)disc(c,x+46+i*36,y+48,7,'#2B4A5E','#E8B84A',2);if(cabin){box(c,x+62,y-28,76,48,trim,rng,1.3);box(c,x+72,y-16,56,18,'#3A627A',rng,1);}},
  workbench(c,p,rng){const{x,y,w=280,h=86,vise=true,planeColor='#C94836',drawers=3}=p,dw=(w-44)/drawers;drawContactAO(c,x+w*.5,y+h+4,w*.48,10);box(c,x,y,w,18,'#D6A468',rng,1.4,{blooms:2});box(c,x+12,y+18,w-24,h-18,'#9A6B42',rng,1.3,{blooms:2});for(let i=0;i<drawers;i++){const dx=x+22+i*dw;inkDipPenRect(c,dx+3,y+26,dw-6,28,rng,{color:INK,lineWidth:1});disc(c,dx+dw*.5,y+40,3,'#E5B44A');}if(vise){box(c,x-14,y+4,16,22,'#3D5D6E',rng,1.2);seg(c,[[x-24,y+15],[x-4,y+15]],INK,2.4);}box(c,x+66,y-12,34,12,planeColor,rng,1.1);},
  pegboard(c,p,rng){const{x,y,w=180,h=94,saws=2,squareDir=1,chisels=4}=p;box(c,x,y,w,h,'#C8A575',rng,1.3,{blooms:2});for(let i=0;i<saws;i++){const sx=x+22+i*32;box(c,sx,y+26,12,48,'#BFC9CE',rng,1);box(c,sx-3,y+12,18,14,'#8C4B2C',rng,1);}seg(c,[[x+98,y+18],[x+98,y+72],[x+98+squareDir*32,y+72]],'#364A5C',6);for(let i=0;i<chisels;i++){rct(c,x+130+i*11,y+18,5,16,'#C94A38');rct(c,x+131+i*11,y+34,3,24,'#CFD8DC');}},
  chalet(c,p,rng){const{x,y,w=176,h=132,timber='#8A5634',plaster='#F5ECD8',logs=4}=p;box(c,x+12,y+48,w-24,h-48,plaster,rng,1.3,{blooms:2});box(c,x+8,y+44,w-16,40,timber,rng,1.2);poly(c,[[x-14,y+52],[x+w*.5,y],[x+w+14,y+52]],'#5A4136',rng,1.6,{blooms:2});for(let i=0;i<logs;i++)disc(c,x+24+i*10,y+h-7,4.5,'#DFC394','#3B281B',1);},
  tent(c,p,rng){const{x,y,w=86,h=58,colorA='#E58A32',colorB='#FAF1DC',open=true}=p;drawContactAO(c,x+w*.5,y+h+2,w*.55,8);poly(c,[[x,y+h],[x+w*.5,y],[x+w,y+h]],colorA,rng,0);poly(c,[[x+w*.25,y+h],[x+w*.5,y],[x+w*.75,y+h]],colorB,rng,0,{blooms:1,rim:false});inkDipPenPath(c,[[x,y+h],[x+w*.5,y],[x+w,y+h]],rng,{closed:true,color:INK,lineWidth:1.35});if(open)poly(c,[[x+w*.36,y+h],[x+w*.5,y+h*.36],[x+w*.64,y+h]],'#24313C',rng,0);},
  kiln(c,p,rng){const{x,y,w=104,h=112,glow=true}=p;drawContactAO(c,x+w*.5,y+h+2,w*.52,9);const d=(ct)=>{ct.beginPath();ct.moveTo(x,y+h);ct.lineTo(x,y+h*.45);ct.arc(x+w*.5,y+h*.45,w*.5,PI,0,false);ct.lineTo(x+w,y+h);ct.closePath();};fillGouacheWash(c,d,{x,y,w,h},'#C66644',rng,{blooms:2});c.save();d(c);c.strokeStyle=INK;c.lineWidth=1.4;c.stroke();c.restore();box(c,x+w*.36,y-34,w*.28,38,'#B35538',rng,1.2);const m=(ct)=>{ct.beginPath();ct.moveTo(x+30,y+h);ct.lineTo(x+30,y+h-22);ct.arc(x+w*.5,y+h-22,w*.5-30,PI,0,false);ct.lineTo(x+w-30,y+h);ct.closePath();};fillGouacheWash(c,m,{x:x+28,y:y+h-42,w:w-56,h:42},glow?'#F29A38':'#2E292A',rng,{blooms:1});},
  treehouse(c,p,rng){const{x,y,w=160,h=110,wall='#B67B48',roofColor='#3F6E54',ladderRungs=5}=p,lx=x+12;box(c,x+w*.36,y+h,46,150,'#6B4830',rng,1.4,{blooms:2});box(c,x-12,y+h-8,w+24,12,'#875534',rng,1.2);box(c,x,y+26,w,h-34,wall,rng,1.4,{blooms:2});poly(c,[[x-14,y+32],[x+w*.5,y-10],[x+w+14,y+32]],roofColor,rng,1.5,{blooms:2});seg(c,[[lx,y+h+4],[lx,y+h+96]],'#5A4430',1.6);seg(c,[[lx+24,y+h+4],[lx+24,y+h+96]],'#5A4430',1.6);for(let i=0;i<ladderRungs;i++)seg(c,[[lx,y+h+16+i*16],[lx+24,y+h+16+i*16]],'#8A5B36',2.5);},
  railing(c,p,rng){const{x,y,w,h=28,posts=8,color='#FAF2E1'}=p;box(c,x,y,w,6,color,rng,1.1,{blooms:1,ink:'#3B4854'});for(let i=0;i<=posts;i++)box(c,x+(i/posts)*w-3,y+6,6,h,color,rng,.95,{blooms:1,rim:false,ink:'#3B4854'});},
  prop(c,p,rng){
    const{x,y,kind='lifering',color='#D94938',color2='#FAF2E0',s=1}=p;c.translate(x,y);c.scale(s,s);
    if(kind==='lifering'){disc(c,0,0,14,null,color2,7);c.strokeStyle=color;c.lineWidth=7;for(let k=0;k<4;k++){c.beginPath();c.arc(0,0,14,k*PI*.5-.22,k*PI*.5+.22);c.stroke();}inkDipPenCircle(c,0,0,17.5,rng,{color:INK,lineWidth:1});inkDipPenCircle(c,0,0,10.5,rng,{color:INK,lineWidth:1});}
    else if(kind==='float'){drawContactAO(c,0,4,18,8,.5);ell(c,0,0,16,9,null,color,7);ell(c,0,0,16,9,null,INK,1);}
    else if(kind==='teapot'){drawContactAO(c,0,6,11,3.5);disc(c,0,-3,10,color,INK,1.1);seg(c,[[9,-4],[17,-11]],INK,2.1);seg(c,[[-9,-6],[-15,-2],[-9,2]],INK,1.7);}
    else if(kind==='ropeCoil'){drawContactAO(c,0,5,16,5);for(let k=3;k>=1;k--){ell(c,0,0,k*5,k*2.4,null,'#C9A46B',3.5);ell(c,0,0,k*5,k*2.4,null,'#4B3723',.8);}}
    else if(kind==='helmet'){drawContactAO(c,0,12,13,4);disc(c,0,0,12,color,INK,1.2);disc(c,0,-1,5.5,'#3B6F84',INK,1.1);}
    else if(kind==='basket'){box(c,-11,-8,22,16,color,rng,1.1);seg(c,[[0,-8],[0,-34]],INK,1.2);}
    else if(kind==='flag'){seg(c,[[0,16],[0,-18]],INK,1.7);fpoly(c,[[0,-18],[(p.dir??1)*20,-12],[0,-6]],color,INK,1);}
  },
};