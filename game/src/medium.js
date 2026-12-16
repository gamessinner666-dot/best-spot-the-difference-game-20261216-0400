// Level-3 Dip-Pen Ligne Claire + Cold-Press Watercolor & Gouache procedural medium.
const{cos,sin,max,min,ceil,floor,round,hypot,PI}=Math;

export function buildPaperSubstrate(width, height, seed = 1962) {
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d'),rng=mulberry32(hash32(seed,'cold-press-cotton-rag'));
  ctx.fillStyle='#F5EFE2';ctx.fillRect(0,0,width,height);
  const img=ctx.getImageData(0,0,width,height),d=img.data,gw=ceil(width/10)+2,gh=ceil(height/10)+2,coarse=new Float32Array(gw*gh);
  for(let i=0;i<coarse.length;i++)coarse[i]=rng()*2-1;
  for(let y=0;y<height;y++){
    const gy=y/10,y0=gy|0,fy=gy-y0,r0=y0*gw,r1=(y0+1)*gw;
    for(let x=0;x<width;x++){
      const gx=x/10,x0=gx|0,fx=gx-x0,top=coarse[r0+x0]*(1-fx)+coarse[r0+x0+1]*fx,bot=coarse[r1+x0]*(1-fx)+coarse[r1+x0+1]*fx,cVal=(top*(1-fy)+bot*fy)*6.5,delta=cVal+(rng()*2-1)*4.2,idx=(y*width+x)*4;
      d[idx]=clampByte(d[idx]+delta+(cVal>0?1.5:0));d[idx+1]=clampByte(d[idx+1]+delta);d[idx+2]=clampByte(d[idx+2]+delta-(cVal>0?1.8:0));
    }
  }
  ctx.putImageData(img,0,0);ctx.save();ctx.lineCap='round';
  for(let i=0;i<420;i++){const x=rng()*width,y=rng()*height,ang=rng()*PI*2,len=4+rng()*8,bend=(rng()-.5)*3;ctx.strokeStyle=rng()>.5?'rgba(122,102,78,.065)':'rgba(92,82,70,.05)';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+cos(ang)*len*.5-sin(ang)*bend,y+sin(ang)*len*.5+cos(ang)*bend,x+cos(ang)*len,y+sin(ang)*len);ctx.stroke();}
  const vig=ctx.createRadialGradient(width*.5,height*.5,min(width,height)*.34,width*.5,height*.5,max(width,height)*.74);
  vig.addColorStop(0,'rgba(255,250,240,0)');vig.addColorStop(1,'rgba(68,48,28,.13)');ctx.fillStyle=vig;ctx.fillRect(0,0,width,height);ctx.restore();
  return canvas;
}

export function fillGouacheWash(ctx, buildPath, bbox, hex, rng, opts = {}) {
  const{x,y,w,h}=bbox,ldx=opts.lightDx??-.7,ldy=opts.lightDy??-.7;ctx.save();buildPath(ctx);ctx.clip();
  const grad=ctx.createLinearGradient(x+w*(.5+ldx*.55),y+h*(.5+ldy*.55),x+w*(.5-ldx*.55),y+h*(.5-ldy*.55));
  grad.addColorStop(0,shiftColor(hex,opts.lightLift??13));grad.addColorStop(.55,hex);grad.addColorStop(1,shiftColor(hex,opts.shadowDrop??-16));
  ctx.globalAlpha=opts.alpha??.92;ctx.fillStyle=grad;ctx.fillRect(x-4,y-4,w+8,h+8);
  for(let i=0;i<(opts.blooms??2);i++){const bx=x+(.18+rng()*.64)*w,by=y+(.18+rng()*.64)*h,br=max(10,max(w,h)*(.32+rng()*.36)),rg=ctx.createRadialGradient(bx,by,1,bx,by,br);rg.addColorStop(0,shiftColor(hex,rng()>.48?10:-12));rg.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=.16+rng()*.1;ctx.fillStyle=rg;ctx.fillRect(x-4,y-4,w+8,h+8);}
  const streaks=opts.streaks??min(8,max(2,floor((w+h)/48)));
  for(let i=0;i<streaks;i++){const sy=y+rng()*h;ctx.strokeStyle=shiftColor(hex,rng()>.5?16:-14);ctx.globalAlpha=.08+rng()*.06;ctx.lineWidth=1.2+rng()*2.2;ctx.beginPath();ctx.moveTo(x-2,sy);ctx.lineTo(x+w+2,sy+(rng()-.5)*3);ctx.stroke();}
  if(opts.rim!==false){buildPath(ctx);ctx.strokeStyle=shiftColor(hex,-30);ctx.lineJoin='round';ctx.globalAlpha=.17;ctx.lineWidth=3.8;ctx.stroke();ctx.globalAlpha=.25;ctx.lineWidth=1.4;ctx.stroke();}
  ctx.restore();
}

export function inkDipPenPath(ctx, pts, rng, opts = {}) {
  if(!pts||pts.length<2)return;
  const closed=opts.closed??false,wobble=opts.wobble??.55,baseW=opts.lineWidth??1.45,color=opts.color??'#3A281E',alpha=opts.alpha??.92,sub=[],segs=closed?pts.length:pts.length-1;
  for(let i=0;i<segs;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy);if(len<.5)continue;
    const nx=-dy/len,ny=dx/len,steps=max(2,min(18,round(len/11)));
    for(let s=0;s<steps;s++){const t=s/steps,off=(rng()-.5)*2*sin(PI*t)*wobble;sub.push([a[0]+dx*t+nx*off,a[1]+dy*t+ny*off,nx,ny]);}
    if(!closed&&i===segs-1)sub.push([b[0],b[1],nx,ny]);
  }
  if(sub.length<2)return;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=baseW;ctx.beginPath();
  if(closed){const last=sub[sub.length-1];ctx.moveTo((last[0]+sub[0][0])*.5,(last[1]+sub[0][1])*.5);for(let i=0;i<sub.length;i++){const p=sub[i],q=sub[(i+1)%sub.length];ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])*.5,(p[1]+q[1])*.5);}ctx.closePath();}
  else{ctx.moveTo(sub[0][0],sub[0][1]);for(let i=1;i<sub.length-1;i++)ctx.quadraticCurveTo(sub[i][0],sub[i][1],(sub[i][0]+sub[i+1][0])*.5,(sub[i][1]+sub[i+1][1])*.5);ctx.lineTo(sub[sub.length-1][0],sub[sub.length-1][1]);}
  ctx.stroke();ctx.globalAlpha=alpha*.68;ctx.lineWidth=baseW*.68;ctx.beginPath();
  for(let i=0;i<sub.length-1;i++)if(sub[i][2]*.7+sub[i][3]*.7>-.05){ctx.moveTo(sub[i][0]+.45,sub[i][1]+.45);ctx.lineTo(sub[i+1][0]+.45,sub[i+1][1]+.45);}
  ctx.stroke();ctx.restore();
}

export function hatchShadowArea(ctx, buildPath, bbox, rng, opts = {}) {
  const step=opts.spacing??4.8,ang=opts.angle??.73;ctx.save();buildPath(ctx);ctx.clip();
  const cx=bbox.x+bbox.w*.5,cy=bbox.y+bbox.h*.5,diag=hypot(bbox.w,bbox.h)*.65,ca=cos(ang),sa=sin(ang);
  ctx.strokeStyle=opts.color??'#2D2736';ctx.globalAlpha=opts.alpha??.24;ctx.lineWidth=.72;ctx.lineCap='round';ctx.beginPath();
  for(let d=-diag;d<=diag;d+=step){const mx=cx-sa*d,my=cy+ca*d,j=(rng()-.5)*.8;ctx.moveTo(mx-ca*diag,my-sa*diag+j);ctx.lineTo(mx+ca*diag,my+sa*diag-j);}
  ctx.stroke();ctx.restore();
}

export function drawContactAO(ctx, cx, by, rx, ry, alpha = 1) {
  ctx.save();ctx.globalCompositeOperation='multiply';
  ctx.fillStyle='#2A2C46';ctx.globalAlpha=.17*alpha;ctx.beginPath();ctx.ellipse(cx+2.2,by+1.2,rx*1.14,ry*1.28,0,0,PI*2);ctx.fill();
  ctx.fillStyle='#1E2036';ctx.globalAlpha=.32*alpha;ctx.beginPath();ctx.ellipse(cx+.6,by+.5,rx*.88,ry*.66,0,0,PI*2);ctx.fill();ctx.restore();
}

export function drawCastShadow(ctx, pts, alpha = 0.22) {
  if(!pts||pts.length<3)return;ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='#2C3454';ctx.globalAlpha=alpha;
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fill();ctx.restore();
}

export function inkDipPenRect(ctx, x, y, w, h, rng, opts = {}) {
  inkDipPenPath(ctx,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],rng,{closed:true,...opts});
}

export function inkDipPenCircle(ctx, cx, cy, r, rng, opts = {}) {
  const n=max(12,min(28,round(r*.9))),pts=[];for(let i=0;i<n;i++){const a=(i/n)*PI*2,j=(rng()-.5)*(opts.wobble??.6);pts.push([cx+cos(a)*(r+j),cy+sin(a)*(r+j)]);}
  inkDipPenPath(ctx,pts,rng,{closed:true,wobble:.25,...opts});
}

export function drawSpecularLift(ctx, x0, y0, x1, y1, width = 1.4, alpha = 0.78) {
  ctx.save();ctx.strokeStyle='#FFF9EC';ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();
}

export function hash32(seed, str) {
  let h=(seed^0x811c9dc5)>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h>>>0;
}

export function mulberry32(a) {
  let s=a>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
}

export function shiftColor(hex, delta) {
  let r,g,b;if(hex.startsWith('rgb')){const m=hex.match(/\d+/g);r=+m[0];g=+m[1];b=+m[2];}else{const c=hex.replace('#',''),n=parseInt(c.length===3?c.replace(/(.)/g,'$1$1'):c,16);r=(n>>16)&255;g=(n>>8)&255;b=n&255;}
  const h=(v)=>clampByte(v).toString(16).padStart(2,'0');return`#${h(r+delta)}${h(g+delta)}${h(b+delta)}`;
}

const clampByte=(v)=>(v<0?0:v>255?255:v|0);
