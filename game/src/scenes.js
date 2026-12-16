// 24 playable Technicolor film sets across 8 escalating reels (12 Matinee + 12 Director's Cut, 300 verified slips).
// Imported LAST in main.js so dossier-view/v1 highlights core engine modules first.

import { hash32, mulberry32 } from './medium.js';

export function buildEightReelCatalog() {
  const matinee = [
    setRivieraBistro(), setVenetianCanal(), setSeasideBoardwalk(),
    setPoolsideMotel(), setPlazaFountain(), setCanopyTreehouse(),
    setMedinaRooftop(), setCeramicCourtyard(), setTimberWoodshop(),
    setSlipwayDrydock(), setAlpineMeadow(), setBathysphereDeck(),
  ];
  return [...matinee, ...matinee.map((sc, i) => synthesizeDirectorsCutSet(sc, i))];
}

export function synthesizeDirectorsCutSet(base, idx) {
  const g=['golden','dusk','nocturne','dusk','golden','nocturne','dusk','golden','nocturne','dusk','golden','nocturne'][idx%12],lb={golden:'Golden Hour',dusk:'Dusk Cut',nocturne:'Nocturne'}[g];
  return{...base,id:`${base.id}-${g}`,reel:4+Math.floor(idx/3),name:`${base.name} · ${lb}`,subtitle:`Director's Cut (${lb}) · Take C splice armed`,seed:base.seed+500,timeLimit:Math.max(54,base.timeLimit-6),defaultCount:Math.min(base.slips.length-1,base.defaultCount+2),grade:g,coverPinned:undefined,slips:base.slips.map((s)=>({...s,id:`${s.id}-dc`})),tensionPinned:base.tensionPinned?.map((id)=>`${id}-dc`)};
}

export function dealContinuitySlips(scene, count, seed, pinnedIds = null) {
  if(pinnedIds?.length){const m=new Map(scene.slips.map((s)=>[s.id,{...s}]));return pinnedIds.map((id)=>m.get(id)).filter(Boolean);}
  const target=Math.min(count||scene.defaultCount,scene.slips.length),rng=mulberry32(hash32(seed,`deal:${scene.id}`)),heroes=scene.slips.filter((s)=>s.hero),normals=scene.slips.filter((s)=>!s.hero);
  shuf(heroes,rng);shuf(normals,rng);
  const out=[],add=(c,g)=>{for(const x of out)if(Math.hypot(c.cx-x.cx,c.cy-x.cy)<g)return false;out.push({...c});return true;};
  if(heroes.length)add(heroes[0],72);
  for(let q=0;q<4&&out.length<target;q++){const m=normals.find((s)=>((s.cx>=296?1:0)+(s.cy>=292?2:0))===q&&!out.some((c)=>c.id===s.id));if(m)add(m,72);}
  for(const c of[...heroes.slice(1),...normals]){if(out.length>=target)break;if(!out.some((x)=>x.id===c.id))add(c,68);}
  for(const c of scene.slips){if(out.length>=target)break;if(!out.some((x)=>x.id===c.id))out.push({...c});}
  return out;
}

const CAT={p:'pattern',i:'inscription',s:'structural',o:'orientation',m:'material',r:'reflection',c:'count',f:'fauna'};
const N=(id,type,props)=>({id,type,props});
const S=(id,nodeId,cx,cy,radius,tier,c,label,detail,patch,hero=false)=>({id,nodeId,cx,cy,radius,tier,category:CAT[c]||c,label,detail,patch,hero});
const mk=(id,reel,name,subtitle,seed,timeLimit,defaultCount,nodes,slips,ex={})=>({id,reel,name,subtitle,seed,timeLimit,defaultCount,nodes,slips,...ex});
const shuf=(a,rng)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}};
const R='#D14F38',W='#FAF1DE',T='#2B7E94',G='#E8B43C',E='#2B715E',B='#2B6278',K='#C95A3D';

const sky=(h,sunX,sunY,o={})=>N('sky','sky',{h,sunX,sunY,sunR:20,...o});
const cld=(l,o={})=>N('clouds','clouds',{list:l.map(([x,y,s=.9])=>({x,y,s})),...o});
const gnd=(id,y,color,pattern,o={})=>N(id,'ground',{x:0,y,w:592,h:584-y,color,pattern,...o});
const wtr=(id,x,y,w,h,o={})=>N(id,'water',{x,y,w,h,...o});
const fac=(id,x,y,w,h,color,o={})=>N(id,'facade',{x,y,w,h,color,...o});
const rf=(id,x,y,w,h,o={})=>N(id,'roof',{x,y,w,h,...o});
const win=(id,x,y,w,h,shutterColor,o={})=>N(id,'window',{x,y,w,h,shutterColor,...o});
const dr=(id,x,y,w,h,color,number,o={})=>N(id,'door',{x,y,w,h,color,number,...o});
const clk=(id,x,y,r,hour,min,o={})=>N(id,'clock',{x,y,r,hour,min,...o});
const sgn=(id,x,y,w,text,emblem,o={})=>N(id,'sign',{x,y,w,h:24,text,emblem,...o});
const pot=(id,x,y,a)=>N(id,'pottery',{x,y,pots:a.map(([dx,dy,r,h,color,band])=>({dx,dy,r,h,color,band}))});
const arc=(id,x,y,w,h,color,o={})=>N(id,'arch',{x,y,w,h,color,...o});
const cyp=(id,x,y,h,w,o={})=>N(id,'cypress',{x,y,h,w,...o});
const umb=(id,x,y,r,colorA,o={})=>N(id,'umbrella',{x,y,r,colorA,...o});
const bnt=(id,x0,y0,x1,y1,o={})=>N(id,'bunting',{x0,y0,x1,y1,...o});
const tbl=(id,x,y,o={})=>N(id,'bistroTable',{x,y,...o});
const prp=(id,x,y,kind,o={})=>N(id,'prop',{x,y,kind,...o});
const brd=(id,x,y,o={})=>N(id,'bird',{x,y,...o});
const cat=(id,x,y,o={})=>N(id,'cat',{x,y,...o});
const lmp=(id,x,y,h,o={})=>N(id,'lamp',{x,y,h,...o});
const sail=(id,x,y,s,hull,stripe,o={})=>N(id,'sailboat',{x,y,s,hull,stripe,...o});

function setRivieraBistro() {
  return mk('riviera-bistro',0,'Riviera Bistro','Sunlit coastal terrace · 1962',196201,78,8,[
    sky(278,486,60,{top:'#438FBC',mid:'#8BC8DE',horizon:'#FCE8C2'}),cld([[118,54,.95],[356,72,.84],[522,98,.7]]),
    N('hills','hills',{baseY:222,bottomY:278,color:'#638C9E',peaks:[[364,174],[452,156],[542,182]],lighthouse:[548,180],village:[[398,199,11,9],[411,196,12,12],[424,193,11,15],[436,196,12,12],[449,192,12,16],[470,195,12,13],[484,197,11,11],[496,194,12,14],[509,198,11,10]]}),
    wtr('sea',336,218,256,170,{color:'#247E9A',ripples:28,sunGlintX:484,quay:true}),
    sail('boat-far',516,244,.72,R,T,{dir:-1,pennant:G}),sail('boat-near',432,294,1.05,'#2B5B78',R,{pennant:G}),
    N('boat-refl','reflection',{x:432,y:304,w:46,h:32,color:R,alpha:.48,shape:'sail',dir:1}),
    gnd('terrace',378,'#D8BC92','cobble',{castPoly:[[0,378],[366,378],[266,464],[0,464]],sunPool:[270,484,168],pergolaShade:true}),
    N('quay-rail','railing',{x:358,y:354,w:234,h:26}),N('bike','bicycle',{x:454,y:368}),
    fac('bistro-wall',0,122,362,264,'#F4E4C4',{dadoColor:'#CBB48E',dadoH:52,quoins:true,poster:[122,314]}),
    rf('bistro-roof',-4,82,372,46,{color:K,slope:14,chimney:true,chimneyX:.18,smoke:true}),
    N('festoon','festoon',{x0:356,y0:162,x1:546,y1:292,count:6,sag:28}),
    N('vine-tl','vine',{x:0,y:0,w:122,h:108}),N('vane','weathervane',{x:302,y:66}),
    brd('gull-1',410,124,{flying:true}),brd('gull-2',454,108,{flying:true,s:.82}),
    win('win-left',58,156,46,58,E),win('win-right',254,156,46,58,E),
    N('balcony-l','balcony',{x:38,y:204}),N('flowers-l','flowerbox',{x:54,y:204,w:54,h:13}),
    clk('clock',178,174,19,3,0),sgn('sign',118,234,120,'LE SOLEIL','star'),
    dr('door',152,292,54,92,B,'14',{arched:true}),win('win-shop',44,298,72,56,E,{panes:6,warmGlow:true}),
    N('awning','awning',{x:24,y:266,w:318,h:42,bulbs:true}),cyp('cypress',384,378,124,30),lmp('lamp',548,382,86),
    N('chalkboard','chalkboard',{x:256,y:344,w:44,h:60}),umb('umbrella',472,422,52,T),
    N('chair-1','chair',{x:96,y:466}),N('chair-2','chair',{x:196,y:466,dir:-1}),tbl('table-1',146,470,{r:38,cupColor:T,paper:true}),
    N('chair-3','chair',{x:418,y:486,color:T}),tbl('table-2',472,488,{r:36,stripe:T,moka:false,cupSide:'right',cupColor:R,croissant:false,bottle:true}),
    cyp('citrus-r',338,402,68,32,{style:'round',color:'#467848',fruit:5,fruitColor:'#F4C948',urn:true}),
    pot('pots-fg',48,554,[[0,0,15,28,K,W],[26,4,10,18,G,T]]),prp('crate-r',540,540,'ropeCoil',{s:1.2}),
    cat('cat',326,528),pot('pots',26,404,[[0,0,13,26,K,W],[24,4,10,18,T]]),brd('pigeon',256,518,{s:1.05}),
  ],[
    S('awning-finial','awning',199,288,24,1,'p','Awning Scallop','center panel patched teal',{patchStripe:5,patchColor:T}),
    S('chalkboard-lines','chalkboard',278,374,22,1,'i','Chalkboard Menu','header changed to CAFE',{header:'CAFE',lines:5,accent:'#7CD4E8'}),
    S('shutter-right','win-right',277,185,26,1,'s','Upper Shutters','closed on Take B',{open:false}),
    S('moka-pot','table-1',152,460,24,1,'s','Silver Moka Pot','missing on Take B',{moka:false,cupColor:R}),
    S('weathervane-dir','vane',302,60,22,2,'o','Roof Weathervane','pointing opposite wind',{dir:-1}),
    S('clock-hands','clock',178,174,22,2,'i','Wall Clock','reads 9:25 instead of 3:00',{hour:9,min:25}),
    S('balcony-flowers','flowers-l',81,198,24,2,'m','Balcony Geraniums','crimson swapped to gold',{flowerColor:'#F2C138',blooms:4}),
    S('bay-boat-flag','boat-near',434,274,26,2,'r','Bay Sailboat Tack','sail tack flipped vs reflection',{dir:-1,pennant:'#E0483A'},true),
    S('bike-basket','bike',466,356,22,2,'s','Bicycle Basket','wicker basket removed',{basket:false,color:'#E07A48'}),
    S('table-bottle','table-2',462,480,22,2,'s','Patio Bottle','missing on patio table',{bottle:false,croissant:true}),
    S('cat-tail','cat',334,526,22,2,'f','Terrace Cat','awake with lowered tail',{tailDir:-1,awake:true}),
    S('lamp-glow','lamp',548,288,20,2,'m','Quay Lamp','lamp extinguished',{lit:false,headStyle:'square'}),
    S('sign-emblem','sign',178,246,24,2,'i','Bistro Sign','anchor replaced star',{emblem:'anchor',bg:'#7D3B32'}),
    S('pigeon-dir','pigeon',256,516,20,3,'f','Cobble Pigeon','turned facing left',{dir:-1}),
  ],{coverPinned:['awning-finial','chalkboard-lines','shutter-right','moka-pot','weathervane-dir','clock-hands','balcony-flowers','bay-boat-flag']});
}

function setVenetianCanal() {
  return mk('venetian-canal',0,'Venetian Canal','Ochre palazzi & stone footbridge',196202,76,7,[
    sky(210,296,54),cld([[186,64,.85],[404,58,.9]]),wtr('canal',0,296,592,288,{ripples:30,sunGlintX:296}),
    fac('palazzo-l',0,94,192,246,'#E8B872',{dadoColor:'#C2945B',dadoH:40,quoins:true}),rf('roof-l',-4,60,198,38,{slope:12,chimney:true,chimneyX:.25}),
    fac('palazzo-r',400,80,192,262,'#E3A48F',{dadoColor:'#BE7F6D',dadoH:44,quoins:true}),rf('roof-r',398,46,198,38,{color:'#B84F38',slope:12,chimney:true,chimneyX:.72}),
    fac('far-wall',192,158,208,150,'#F0DEC0'),rf('far-roof',190,128,212,34,{slope:16}),N('bridge','bridge',{x:176,y:258,w:242,h:86}),
    win('win-l1',44,132,42,56,E),win('win-l2',124,132,42,56,E),N('balc-l','balcony',{x:32,y:180,w:66,h:26,bars:7}),N('flw-l','flowerbox',{x:42,y:180,w:46,h:12,blooms:5}),
    win('win-r1',432,124,44,58,'#36587A'),win('win-r2',514,124,44,58,'#36587A',{open:false}),
    arc('arch-l',70,234,64,102,'#263C4D'),arc('arch-r',460,230,66,108,'#293D4C'),clk('clock-mid',296,194,17,10,10),
    N('laundry','laundry',{x0:188,y0:112,x1:404,y1:110,items:[W,T,G,R,'#5A8C58']}),N('poles','mooringPoles',{poles:[[52,332,92],[134,344,86]]}),N('poles-r','mooringPoles',{poles:[[534,336,94]]}),
    N('gondola-refl','reflection',{x:292,y:492,w:86,h:28,color:R,stripeColor:'#23242A'}),N('gondola','gondola',{x:292,y:468,s:1.25}),
    lmp('lamp-l',168,318,66),brd('bird-b',248,254),cat('cat-r',432,334,{color:'#3E3A3C'}),
  ],[
    S('bridge-balusters','bridge',296,266,26,1,'c','Bridge Balusters','fewer stone posts',{balusters:5}),
    S('gondola-seat','gondola',292,462,24,1,'m','Gondola Velvet','crimson swapped to gold',{seatColor:G,ferro:false}),
    S('laundry-count','laundry',296,128,24,1,'c','Canal Wash','two garments missing',{items:[W,R,'#5A8C58']}),
    S('pole-stripe','poles',52,378,24,2,'m','Mooring Poles','blue stripes instead of red',{stripe:T}),
    S('win-r2-open','win-r2',536,152,24,2,'s','Palazzo Shutters','opened on Take B',{open:true}),
    S('canal-refl-hero','gondola-refl',292,506,26,2,'r','Canal Reflection','reflection vanishes',{hidden:true},true),
    S('clock-venice','clock-mid',296,194,20,2,'i','Canal Clock','reads 4:45',{hour:4,min:45}),
    S('flw-venice','flw-l',66,176,22,2,'m','Balcony Blossoms','gold flowers',{flowerColor:'#F2C138'}),
    S('arch-keystone','arch-r',493,234,20,2,'s','Arch Keystone','keystone removed',{keystone:false}),
    S('arch-l-key','arch-l',102,238,20,2,'s','West Arch','keystone removed',{keystone:false}),
    S('lamp-venice','lamp-l',168,248,20,3,'m','Quay Lamp','unlit globe',{lit:false}),
    S('cat-venice','cat-r',432,334,20,3,'f','Quayside Cat','awake & tail down',{tailDir:-1,awake:true}),
    S('bird-venice','bird-b',248,252,18,3,'f','Bridge Pigeon','facing left',{dir:-1}),
  ]);
}

function setSeasideBoardwalk() {
  return mk('seaside-boardwalk',0,'Seaside Boardwalk','Timber pier & striped cabanas',196203,75,7,[
    sky(256,112,64,{top:'#3B78A6',mid:'#8BBCD2',horizon:'#FDE2B2'}),cld([[274,68,1.05],[472,58,.85]]),wtr('sea',0,244,592,146,{ripples:26,sunGlintX:112}),
    sail('sail-1',164,278,.9,R,T),sail('sail-2',468,266,.72,'#2B5B78',G,{dir:-1,pennant:R}),
    gnd('boardwalk',382,'#D2AC7E','planks'),N('pier-rail','railing',{x:0,y:356,w:592,posts:16}),
    N('cabana-1','cabana',{x:34,y:294,w:74,h:92,colorA:R,flag:G}),N('cabana-2','cabana',{x:126,y:294,w:74,h:92,colorA:T,flag:R,doorOpen:false}),N('cabana-3','cabana',{x:218,y:294,w:74,h:92,colorA:G,flag:T}),
    N('pier-lights','festoon',{x0:24,y0:286,x1:564,y1:282,count:8,sag:24}),
    bnt('bunting',68,278,492,272,{count:9,sag:28}),sgn('sign-pier',346,318,112,'PIER NO. 4','anchor'),prp('lifering',322,372,'lifering'),
    umb('umbrella',492,422,52,R,{tilt:-.06}),N('lounger-1','lounger',{x:472,y:496}),tbl('table-p',162,486,{r:36,stripe:T,moka:false,bottle:true}),
    N('chair-p','chair',{x:108,y:484,color:T}),N('chalk-p','chalkboard',{x:274,y:454,w:44,h:58,header:'ICES',accent:'#7ED4E8'}),
    brd('gull-a',342,112,{flying:true,s:1.05}),brd('gull-b',386,132,{flying:true,s:.85}),prp('rope',56,534,'ropeCoil',{s:1.2}),brd('pigeon-p',368,528,{dir:-1}),
  ],[
    S('cabana-door','cabana-2',163,354,24,1,'s','Center Cabana','curtain opened',{doorOpen:true,flag:G}),
    S('bunting-cnt','bunting',280,298,26,1,'c','Pier Bunting','fewer pennants',{count:6}),
    S('lifering-col','lifering',322,372,22,1,'m','Life Preserver','blue bands',{color:T}),
    S('sign-num','sign-pier',402,330,24,2,'i','Pier Signboard','reads PIER NO. 7',{text:'PIER NO. 7',emblem:'star'}),
    S('sail-hero','sail-1',164,256,24,2,'o','Lead Sailboat','tack flipped vs wind',{dir:-1,hull:'#2E7858'},true),
    S('umbrella-col','umbrella',492,416,26,2,'p','Beach Umbrella','teal stripes',{colorA:T,panels:8}),
    S('lounger-towel','lounger-1',470,496,22,2,'s','Deck Towel','towel missing',{towel:null}),
    S('chalk-ices','chalk-p',296,482,22,2,'i','Gelato Board','reads SODA',{header:'SODA',lines:4}),
    S('table-crois','table-p',158,482,22,2,'s','Pier Bottle','bottle missing',{bottle:false,cupSide:'right'}),
    S('gull-gone','gull-b',386,132,20,3,'f','Soaring Gull','second gull missing',{hidden:true}),
    S('rope-miss','rope',56,534,20,3,'s','Rope Coil','coil removed',{hidden:true}),
    S('pigeon-turn','pigeon-p',368,528,20,3,'f','Boardwalk Bird','facing right',{dir:1}),
  ]);
}

function setPoolsideMotel() {
  return mk('poolside-motel',1,'Poolside Motel','1962 Palm Springs boomerang deck',196204,72,8,[
    sky(264,492,56),N('hills','hills',{baseY:238,bottomY:274,color:'#B8846C',peaks:[[110,176],[260,162],[440,182],[556,168]]}),
    gnd('deck',318,'#F0E3CA','tiles',{tileSize:32,tileAlt:'#DFCCA8'}),N('breeze-r','breezeblock',{x:432,y:254,cols:7}),
    fac('motel-wall',18,174,400,148,'#F6E8CC',{dadoColor:'#E38464',dadoH:34}),rf('motel-roof',8,142,422,36,{color:T,slope:6}),
    sgn('motel-sign',132,108,158,'SUNSET PALMS','star',{h:28,bg:R}),
    dr('door-1',64,228,46,92,T,'04'),dr('door-2',204,228,46,92,G,'05'),dr('door-3',340,228,46,92,R,'06'),
    win('win-m1',130,232,50,48,T,{open:false}),win('win-m2',270,232,50,48,G),clk('clock-m',392,196,15,2,30,{rimColor:T}),
    N('palm-l','palm',{x:34,y:318,h:186,lean:-14}),N('palm-r','palm',{x:544,y:318,h:174,lean:14,coconuts:3}),
    wtr('pool',74,386,356,156,{color:'#32A8BE',kidney:true,border:W,borderW:7,ripples:18}),prp('float',248,464,'float',{color:'#EE6248',s:1.25}),
    N('pool-refl','reflection',{x:162,y:454,w:54,h:24,color:R,alpha:.34}),umb('umb-l',108,376,44,R),umb('umb-r',492,394,48,G),
    N('lounger-a','lounger',{x:484,y:468,towel:R,dir:-1}),N('lounger-b','lounger',{x:484,y:528,color:G,towel:T,dir:-1}),
    pot('pots-m',422,340,[[0,0,12,22,R,W],[24,0,9,16,T]]),
  ],[
    S('motel-sign-txt','motel-sign',211,122,26,1,'i','Motel Marquee','reads GOLDEN PALMS',{text:'GOLDEN PALMS',bg:T}),
    S('float-color','float',248,464,22,1,'m','Pool Float','coral swapped to gold',{color:G}),
    S('door-2-num','door-2',227,268,24,1,'i','Room 05 Door','numbered 08 & green',{number:'08',knobSide:'left',color:'#4E825A'}),
    S('breeze-gap','breeze-r',498,286,22,2,'s','Breezeblock','filled center diamond',{gapCol:3}),
    S('pool-refl-hero','pool-refl',162,464,24,2,'r','Pool Reflection','reflection missing',{hidden:true},true),
    S('umb-r-col','umb-r',492,386,24,2,'p','Patio Umbrella','teal stripes',{colorA:T,panels:8}),
    S('lounger-a-dir','lounger-a',484,466,24,2,'o','Pool Lounger','reversed direction',{dir:1}),
    S('clock-pool','clock-m',392,196,18,2,'i','Deck Clock','reads 8:05',{hour:8,min:5}),
    S('palm-coconuts','palm-r',556,156,22,2,'c','Palm Fronds','fewer fronds',{fronds:4,coconuts:0}),
    S('win-m1-open','win-m1',155,256,22,2,'s','Suite Window','shutters opened',{open:true}),
    S('lounger-b-towel','lounger-b',484,528,22,3,'s','Blue Towel','towel missing',{towel:null}),
    S('pots-pool','pots-m',432,330,20,3,'c','Planters','blue pot missing',{pots:[[0,0,12,22,R,W]]}),
  ]);
}

function setPlazaFountain() {
  return mk('plaza-fountain',1,'Plaza Fountain','Sunlit travertine colonnade & piazza',196205,72,9,[
    sky(190,98,56),cld([[252,58,.9],[472,66,.85]]),gnd('piazza',334,'#E4D2B0','tiles',{tileSize:34,tileAlt:'#CFAF82'}),
    fac('colonnade',0,128,592,214,'#F0DEC0',{dadoColor:'#CBB692',dadoH:38,quoins:true}),rf('roof-p',-4,92,600,40,{slope:14}),N('vane-p','weathervane',{x:296,y:74}),
    arc('arch-1',52,236,68,106,'#2B4254'),arc('arch-2',150,236,68,106,'#2B4254'),arc('arch-3',374,236,68,106,'#2B4254'),arc('arch-4',472,236,68,106,'#2B4254'),
    clk('clock-p',296,172,22,11,15),win('win-p1',74,150,44,52,'#3E6E4E'),win('win-p2',472,150,44,52,'#3E6E4E'),
    sgn('sign-p',238,212,116,'PIAZZA ROMA','star'),N('fountain','fountain',{x:296,y:422,r:74}),
    cyp('cyp-l',30,344,132,28),cyp('cyp-r',562,344,132,28),umb('umb-p',104,428,48,R),tbl('table-p1',104,492),
    N('chair-p1','chair',{x:56,y:492}),lmp('lamp-p',492,468,86),pot('pots-p',488,534,[[0,0,15,30,K,W],[28,4,11,20,T]]),
    brd('pigeon-1',214,518),brd('pigeon-2',388,522,{dir:-1}),cat('cat-p',176,354),
  ],[
    S('fountain-jets','fountain',296,386,26,1,'c','Fountain Spray','five jets & no finial',{jets:5,finial:false}),
    S('clock-piazza','clock-p',296,172,24,1,'i','Pediment Clock','reads 5:45',{hour:5,min:45,numeral:'VI'}),
    S('umb-piazza','umb-p',104,422,26,1,'m','Gelato Umbrella','cobalt blue',{colorA:T}),
    S('vane-piazza','vane-p',296,70,22,2,'o','Roof Weathervane','opposing breeze',{dir:-1},true),
    S('win-p2-shut','win-p2',494,176,24,2,'s','East Shutters','closed on Take B',{open:false}),
    S('arch-key-2','arch-2',184,240,20,2,'s','Colonnade Arch','keystone removed',{keystone:false}),
    S('sign-piazza','sign-p',296,224,24,2,'i','Piazza Plaque','reads PIAZZA LUNA',{text:'PIAZZA LUNA',bg:'#7D3B32'}),
    S('table-moka-p','table-p1',106,486,22,2,'s','Espresso Pot','moka pot removed',{moka:false,bottle:true}),
    S('lamp-piazza','lamp-p',492,378,22,2,'m','Piazza Lamp','unlit square head',{lit:false,headStyle:'square'}),
    S('pots-piazza','pots-p',500,520,22,2,'m','Terracotta Urns','green glazed swap',{pots:[[0,0,15,30,'#3E7A56',W],[28,4,11,20,G]]}),
    S('pigeon-p1','pigeon-1',214,518,18,3,'f','Piazza Pigeon','facing left',{dir:-1}),
    S('cat-piazza','cat-p',176,354,20,3,'f','Archway Cat','awake & tail down',{awake:true,tailDir:-1}),
  ]);
}

function setCanopyTreehouse() {
  return mk('canopy-treehouse',1,'Canopy Treehouse','Golden cedar boughs & pulley basket',196206,72,9,[
    sky(380,488,66),cld([[118,66,.95],[356,58,.8]]),N('hills','hills',{baseY:344,bottomY:420,color:'#648C68',peaks:[[120,294],[296,274],[472,292]]}),
    gnd('meadow',406,'#7EA464','meadow'),cyp('tree-l',96,422,248,92,{style:'round',color:'#457648',fruit:4,fruitColor:'#E8623C'}),
    cyp('tree-r',492,428,236,88,{style:'round',color:'#3E6E44',fruit:3,fruitColor:G}),N('cabin','treehouse',{x:214,y:174,w:164,h:112}),
    win('win-t',240,218,44,46,R),dr('door-t',314,214,42,66,B,'07',{knobSide:'left'}),clk('clock-t',296,188,13,4,0),
    bnt('bunting-t',84,234,218,204,{count:6,sag:22}),bnt('bunting-t2',374,206,504,238,{count:6,sag:22}),
    prp('basket',406,326,'basket',{color:'#C88D48',s:1.25}),prp('flag-t',296,152,'flag',{color:R,s:1.1}),
    N('tent-t','tent',{x:432,y:454,w:102,h:66}),tbl('table-t',146,492,{r:36,stripe:'#3B6F56',cupSide:'right'}),
    brd('bird-t1',152,154,{flying:true,color:'#2E5E84'}),brd('bird-t2',442,144,{dir:-1,flying:true,color:'#2E5E84',s:.9}),
    cat('cat-t',296,502),pot('pots-t',64,520,[[0,0,12,22,K,W],[24,0,10,18,G]]),
  ],[
    S('ladder-rungs','cabin',238,344,26,1,'c','Rope Ladder','only 3 rungs',{ladderRungs:3}),
    S('tent-flap','tent-t',483,492,26,1,'s','Camp Tent','flap closed & teal',{open:false,colorA:T}),
    S('basket-miss','basket',406,324,22,1,'s','Pulley Basket','basket hoisted away',{hidden:true}),
    S('flag-hero','flag-t',304,142,22,2,'o','Roof Pennant','opposing tree breeze',{dir:-1,color:T},true),
    S('win-t-shut','win-t',262,241,22,2,'s','Cabin Shutters','shutters shut',{open:false}),
    S('bunting-l-cnt','bunting-t',152,232,24,2,'c','Left Bunting','two pennants missing',{count:4}),
    S('tree-fruit','tree-l',94,286,26,2,'m','Orchard Fruit','gold apples',{fruitColor:G,fruit:6}),
    S('door-t-num','door-t',335,246,22,2,'i','Treehouse Door','numbered 12 & red',{number:'12',color:R}),
    S('table-t-moka','table-t',150,486,22,2,'s','Picnic Pot','moka pot removed',{moka:false,bottle:true}),
    S('cat-t-wake','cat-t',296,502,20,2,'f','Meadow Cat','awake & tail down',{awake:true,tailDir:-1}),
    S('bird-t2-miss','bird-t2',442,144,20,3,'f','Blue Jay','missing in sky',{hidden:true}),
    S('clock-t-time','clock-t',296,188,18,3,'i','Gable Clock','reads 9:20',{hour:9,min:20}),
  ]);
}

function setMedinaRooftop() {
  return mk('medina-rooftop',2,'Medina Rooftop','Golden-hour Marrakech riad & tiled pool',196207,68,10,[
    sky(206,484,60,{top:'#2C4A76',mid:'#C87E68',low:'#EFA97E',horizon:'#FDE0A6',sunR:25,kasbah:true,kasbahY:132,minaretX:396}),
    cld([[146,60,.9],[320,50,.78]],{top:'#FFF5E0',mid:'#F9DAB4',shade:'#C49A8E'}),
    gnd('courtyard',344,'#E4C396','tiles',{tileSize:28,tileAlt:T,castPoly:[[0,344],[592,344],[540,390],[0,390]]}),
    fac('wall-main',0,132,592,218,'#D9885D',{dadoColor:'#25627A',dadoH:46,zellige:true,corbels:true}),fac('wall-top',0,112,592,22,'#E69F74',{merlons:true}),
    N('vine-m','vine',{x:0,y:106,w:78,h:68,flower:'#E45276'}),
    arc('arch-l',38,196,98,152,'#543025',{horseshoe:true,recess:true}),arc('arch-r',454,196,98,152,'#543025',{horseshoe:true,recess:true}),
    dr('door-mid',264,234,64,114,'#245B82','27',{arched:true}),win('win-m7',164,148,42,46,T),clk('clock-m7',296,170,18,2,15,{style:'zellige'}),
    N('rug-l','rug',{x:162,y:232,w:54,h:78,bg:'#B93A2E'}),N('rug-r','rug',{x:374,y:232,w:54,h:78,bg:'#286C7E',motif:'chevron'}),
    N('laundry-m','laundry',{x0:46,y0:98,x1:234,y1:102,items:[W,G,T],sag:12}),N('palm-m','palm',{x:562,y:350,h:222,lean:-22}),
    wtr('pool-m',156,404,280,122,{color:'#288C9E',border:W,borderW:7,ripples:16,blossoms:5}),N('fountain-m','fountain',{x:296,y:468,r:44}),
    pot('pots-l',52,462,[[0,0,16,34,K,T],[30,6,12,22,G,W],[54,10,9,16,T]]),
    tbl('table-m',498,478,{cloth:'#B93A2E',stripe:G,moka:false,cupColor:G,croissant:false}),prp('teapot',506,468,'teapot',{color:G,s:1.35}),
    cat('cat-m',86,536,{color:'#E8B86A'}),brd('bird-m',424,106,{dir:-1}),
  ],[
    S('rug-left','rug-l',189,270,24,1,'p','Crimson Tapestry','chevron weave & no fringe',{motif:'chevron',fringe:false}),
    S('door-cobalt','door-mid',296,288,26,1,'i','Cobalt Doorway','numbered 41 & emerald',{number:'41',color:'#2E7858'}),
    S('fountain-m','fountain-m',296,444,24,1,'c','Courtyard Jets','five jets & no finial',{jets:5,finial:false}),
    S('clock-m7','clock-m7',296,170,20,1,'i','Riad Clock','reads 7:50 instead of 2:15',{hour:7,min:50}),
    S('arch-lantern-hero','arch-l',87,260,24,2,'m','Brass Arch Lantern','glowing pendant extinguished',{lanternLit:false,keystone:false},true),
    S('pots-m7','pots-l',82,448,24,2,'c','Amphora Trio','small blue vase removed',{pots:[[0,0,16,34,K,T],[30,6,12,22,G,W]]}),
    S('teapot-m','teapot',506,464,22,2,'s','Inlaid Brass Teapot','mint-tea pot removed',{hidden:true}),
    S('palm-m','palm-m',538,152,24,2,'c','Date Palm','fewer fronds & no coconuts',{fronds:4,coconuts:0}),
    S('rug-right','rug-r',401,270,24,2,'p','Teal Kilim Rug','diamond motif & plum dye',{motif:'diamond',bg:'#7A3B54'}),
    S('bird-m7','bird-m',424,104,18,2,'f','Parapet Dove','turned facing right',{dir:1}),
    S('cat-m7','cat-m',86,536,20,3,'f','Courtyard Cat','awake & tail lowered',{awake:true,tailDir:-1}),
    S('win-m7-shut','win-m7',185,170,22,3,'s','Upper Window','shutters pulled shut',{open:false}),
  ],{tensionPinned:['rug-left','door-cobalt','fountain-m','clock-m7','arch-lantern-hero','pots-m7','teapot-m','palm-m','rug-right','bird-m7']});
}

function setCeramicCourtyard() {
  return mk('ceramic-courtyard',2,'Ceramic Courtyard','Brick kiln, drying amphorae & vines',196208,68,10,[
    sky(204,112,62),cld([[312,58,.95],[492,74,.78]]),gnd('patio',356,'#DEC49C','cobble'),
    fac('studio',0,142,372,222,'#F3E3C2',{quoins:true}),rf('studio-roof',-4,102,380,44,{slope:14,chimney:true,chimneyX:.78}),
    N('kiln','kiln',{x:424,y:246,w:124,h:126}),sgn('sign-k',132,164,136,'TERRA KILN','cup'),
    dr('door-k',168,266,54,96,K,'09',{arched:true}),win('win-k1',56,214,46,52,T),win('win-k2',282,214,46,52,T,{open:false}),
    N('awning-k','awning',{x:44,y:274,w:108,h:34,stripes:6,colorA:G}),cyp('cyp-k',396,368,142,34),
    N('bench-k','workbench',{x:52,y:444,w:230,h:74,vise:false,planeColor:T}),
    pot('pots-top',76,444,[[0,0,13,28,T,W],[34,0,15,34,K,G],[68,0,11,22,'#4E7A52',W],[100,0,14,30,G,T]]),
    pot('pots-floor',382,522,[[0,0,18,38,K,W],[40,4,14,28,T,G],[74,6,12,22,G]]),
    clk('clock-k',318,164,16,1,45,{rimColor:K}),cat('cat-k',326,524,{color:'#4A4648'}),N('vane-k','weathervane',{x:96,y:84}),bnt('bunting-k',368,146,544,182,{count:6}),
  ],[
    S('kiln-glow','kiln',486,344,24,1,'m','Kiln Fire','fire extinguished',{glow:false},true),
    S('pots-top-swap','pots-top',144,426,26,1,'c','Drying Vases','green vase removed',{pots:[[0,0,13,28,T,W],[34,0,15,34,K,G],[100,0,14,30,G,T]]}),
    S('sign-k-txt','sign-k',200,176,24,1,'i','Studio Sign','reads CLAY WORKS',{text:'CLAY WORKS',emblem:'star'}),
    S('awning-k-inv','awning-k',90,292,24,1,'p','Side Awning','center scallop patched teal',{patchStripe:2,patchColor:T}),
    S('win-k2-open','win-k2',305,240,22,2,'s','East Window','shutters opened',{open:true}),
    S('door-k-num','door-k',195,314,24,2,'i','Studio Door','numbered 15 & blue',{number:'15',color:T}),
    S('bench-drawers','bench-k',168,482,24,2,'c','Potter Bench','2 drawers & vise',{drawers:2,vise:true}),
    S('pots-floor-col','pots-floor',422,504,24,2,'m','Floor Amphorae','center urn crimson',{pots:[[0,0,18,38,K,W],[40,4,14,28,'#B83A2E',G],[74,6,12,22,G]]}),
    S('clock-k-time','clock-k',318,164,18,2,'i','Studio Clock','reads 8:10',{hour:8,min:10}),
    S('vane-k-dir','vane-k',96,78,20,2,'o','Roof Vane','pointing left',{dir:-1}),
    S('bunting-k-cnt','bunting-k',456,174,22,3,'c','Yard Pennants','two removed',{count:4}),
    S('cat-k-wake','cat-k',326,524,20,3,'f','Studio Cat','awake & tail down',{awake:true,tailDir:-1}),
  ]);
}

function setTimberWoodshop() {
  return mk('timber-woodshop',2,'Timber Woodshop','Sunlit joinery bench & hanging tools',196209,68,10,[
    fac('wall-bg',0,0,592,396,'#EFE2C6',{dadoColor:'#B58A5B',dadoH:96,cornice:false}),gnd('floor',394,'#C59562','planks'),
    win('win-w1',46,58,94,122,'#8A5634',{glassColor:'#86C3D8',panes:6}),win('win-w2',452,58,94,122,'#8A5634',{glassColor:'#86C3D8',panes:6}),
    N('pegboard','pegboard',{x:198,y:112,w:196,h:104}),clk('clock-w',296,58,22,10,20,{rimColor:'#8A5634'}),
    sgn('sign-w',196,234,200,'JOINERY & PLANES','star'),N('bench-w','workbench',{x:128,y:354,w:336,h:102,drawers:4}),
    N('chalk-w','chalkboard',{x:34,y:356,w:52,h:74,header:'CUTS',lines:4}),N('rug-w','rug',{x:488,y:236,w:62,h:92,bg:T}),
    pot('pots-w',488,454,[[0,0,13,26,K,W],[30,0,10,20,G]]),N('chair-w','chair',{x:86,y:482,color:'#8A5634'}),
    tbl('table-w',162,492,{stripe:T,cupSide:'right',croissant:false}),lmp('lamp-w',544,520,102),cat('cat-w',368,518),prp('rope-w',288,522,'ropeCoil',{s:1.15}),
  ],[
    S('peg-square','pegboard',312,168,24,1,'o','Carpenter Square','flipped left & 3 saws',{squareDir:-1,saws:3},true),
    S('bench-vise','bench-w',142,368,26,1,'s','Bench Vise & Plane','vise removed & teal plane',{vise:false,planeColor:T,drawers:3}),
    S('pots-w-swap','pots-w',502,442,22,1,'m','Glue Crockery','teal glaze & missing jar',{pots:[[0,0,13,26,T,G]]}),
    S('clock-w-time','clock-w',296,58,22,1,'i','Shop Clock','reads 3:50',{hour:3,min:50}),
    S('win-w1-shut','win-w1',93,118,26,2,'s','West Window','shutters closed',{open:false}),
    S('chalk-w-txt','chalk-w',60,392,22,2,'i','Cut List','reads MILL',{header:'MILL',lines:2}),
    S('sign-w-txt','sign-w',296,246,24,2,'i','Shop Plaque','reads OAK & TIMBER',{text:'OAK & TIMBER',bg:'#7D3B32'}),
    S('rug-w-motif','rug-w',519,282,24,2,'p','Wall Banner','chevron & crimson',{motif:'chevron',bg:'#B93A2E'}),
    S('table-w-moka','table-w',164,486,22,2,'s','Coffee Pot','moka pot removed',{moka:false,croissant:true}),
    S('lamp-w-off','lamp-w',544,414,20,2,'m','Floor Lamp','switched off',{lit:false}),
    S('cat-w-wake','cat-w',368,518,20,3,'f','Shop Cat','awake & tail down',{awake:true,tailDir:-1}),
    S('rope-w-miss','rope-w',288,522,20,3,'s','Rope Coil','removed from floor',{hidden:true}),
  ]);
}

function setSlipwayDrydock() {
  return mk('slipway-drydock',3,'Slipway Drydock','Coastal boatyard, trawler & timber gantry',196210,66,11,[
    sky(224,486,62),cld([[146,64,1],[356,54,.85]]),wtr('sea',0,214,592,112,{ripples:20,sunGlintX:486}),
    sail('sail-d',340,248,.85,G,R,{dir:-1,pennant:T}),gnd('slipway',322,'#D6BF99','planks'),
    fac('shed',0,174,180,168,'#E8D5B4',{dadoColor:B,dadoH:42}),rf('shed-roof',-4,138,188,40,{slope:12,chimney:true,chimneyX:.25}),
    sgn('sign-d',42,202,118,'SLIPWAY 02','anchor'),win('win-d',44,246,42,48,K),dr('door-d',110,254,44,86,B,'02'),
    N('crane-d','crane',{x:442,y:186,w:96,h:162,hookLen:42}),N('hull','boatHull',{x:204,y:318,w:238,h:98}),
    bnt('bunting-d',174,168,458,192,{count:8,sag:24}),clk('clock-d',100,164,14,6,15),
    prp('lifering-d',178,472,'lifering',{s:1.05}),prp('rope-d1',88,504,'ropeCoil',{s:1.2}),prp('rope-d2',492,494,'ropeCoil',{s:1.15}),
    N('chalk-d','chalkboard',{x:32,y:404,w:44,h:58,header:'TIDE',accent:'#7CD4E8'}),prp('flag-d',544,332,'flag',{color:G,s:1.15}),
    brd('gull-d',312,108,{flying:true,s:1.05}),cat('cat-d',316,516),pot('pots-d',404,522,[[0,0,13,24,T,W],[28,0,10,18,K]]),
  ],[
    S('hull-ports','hull',322,366,26,1,'c','Trawler Portholes','2 portholes & blue hull',{portholes:2,hull:B}),
    S('sign-d-txt','sign-d',101,214,24,1,'i','Boatyard Sign','reads SLIPWAY 08',{text:'SLIPWAY 08',emblem:'star'}),
    S('bunting-d-cnt','bunting-d',316,194,26,1,'c','Signal Flags','fewer pennants',{count:5}),
    S('crane-col','crane-d',486,246,26,1,'m','Gantry Crane','yellow crane & short hook',{color:G,hookLen:16}),
    S('flag-d-hero','flag-d',552,322,22,2,'o','Dock Signal Flag','opposing bay sailboat',{dir:-1,color:R},true),
    S('lifering-d-col','lifering-d',178,472,22,2,'m','Deck Lifering','navy bands',{color:'#2B5B78'}),
    S('chalk-d-txt','chalk-d',54,432,22,2,'i','Tide Board','reads WIND',{header:'WIND',lines:5}),
    S('win-d-shut','win-d',65,270,22,2,'s','Shed Shutters','pulled closed',{open:false}),
    S('sail-d-flip','sail-d',340,230,22,2,'o','Offshore Sloop','sailing right',{dir:1,hull:T}),
    S('rope-d2-miss','rope-d2',492,494,20,2,'s','East Rope','coil removed',{hidden:true}),
    S('cat-d-wake','cat-d',316,516,20,2,'f','Yard Cat','awake & tail down',{awake:true,tailDir:-1}),
    S('gull-d-miss','gull-d',312,108,18,3,'f','Overhead Gull','missing in sky',{hidden:true}),
    S('clock-d-time','clock-d',100,164,18,3,'i','Shed Clock','reads 11:40',{hour:11,min:40}),
  ]);
}

function setAlpineMeadow() {
  return mk('alpine-meadow',3,'Alpine Meadow','Snow peaks, carved chalet & wildflower camp',196211,66,11,[
    sky(256,486,64),cld([[132,66,.95],[332,54,.85]]),
    N('peaks','hills',{baseY:266,bottomY:344,color:'#6E859A',snowCaps:true,peaks:[[96,134],[242,114],[398,128],[526,146]]}),
    gnd('meadow',318,'#78A25E','meadow'),wtr('stream',0,462,592,52,{color:'#3992AA',ripples:18}),
    N('bridge-a','bridge',{x:206,y:432,w:184,h:72,color:'#C69B66',balusters:7}),N('chalet','chalet',{x:56,y:214,w:186,h:144,logs:5}),
    win('win-a1',84,264,38,42,R),win('win-a2',174,264,38,42,R,{open:false}),clk('clock-a',148,238,14,8,0),N('vane-a','weathervane',{x:148,y:196}),
    cyp('pine-1',304,346,128,34,{color:'#315E3C'}),cyp('pine-2',348,348,106,28),cyp('pine-3',544,356,138,36,{color:'#315E3C'}),
    N('tent-a','tent',{x:398,y:304,w:108,h:68}),bnt('bunting-a',232,248,424,294,{sag:20}),prp('flag-a',452,286,'flag',{s:1.05}),
    tbl('table-a',104,526),sgn('sign-a',416,526,122,'PASS 2400M','star',{bg:'#2B5B4A'}),
    brd('bird-a1',282,92,{flying:true}),brd('bird-a2',396,422,{dir:-1}),cat('cat-a',256,366),
  ],[
    S('tent-a-col','tent-a',452,338,26,1,'m','Hiker Tent','teal tent & flap closed',{colorA:T,open:false}),
    S('bridge-a-cnt','bridge-a',298,446,26,1,'c','Creek Footbridge','fewer posts',{balusters:4}),
    S('chalet-logs','chalet',100,350,24,1,'c','Firewood Stack','only 2 logs',{logs:2}),
    S('vane-a-hero','vane-a',148,192,22,2,'o','Chalet Vane','opposing wind flag',{dir:-1},true),
    S('sign-a-alt','sign-a',477,538,24,2,'i','Trail Marker','reads PASS 1850M',{text:'PASS 1850M',bg:'#7D3B32'}),
    S('win-a2-open','win-a2',193,285,22,2,'s','Chalet Shutters','opened on Take B',{open:true}),
    S('bunting-a-cnt','bunting-a',328,282,24,2,'c','Meadow Pennants','three removed',{count:4}),
    S('table-a-moka','table-a',108,520,22,2,'s','Camp Moka','moka pot removed',{moka:false,bottle:true}),
    S('flag-a-col','flag-a',460,276,20,2,'m','Tent Pennant','gold flag',{color:G}),
    S('clock-a-time','clock-a',148,238,18,2,'i','Chalet Clock','reads 2:45',{hour:2,min:45}),
    S('bird-a2-dir','bird-a2',396,422,18,3,'f','Bridge Bird','facing right',{dir:1}),
    S('cat-a-wake','cat-a',256,366,20,3,'f','Chalet Cat','awake & tail down',{awake:true,tailDir:-1}),
    S('bird-a1-miss','bird-a1',282,92,18,3,'f','Alpine Eagle','missing above peaks',{hidden:true}),
  ]);
}

function setBathysphereDeck() {
  return mk('bathysphere-deck',3,'Bathysphere Deck','1962 ocean research vessel aft deck',196212,64,12,[
    sky(214,102,158,{top:'#132A46',mid:'#1F4E70',low:'#4B7A8C',horizon:'#E8A26A',sunR:25,twilight:true}),
    cld([[268,62,1],[472,54,.85]],{top:'#F8E6CE',mid:'#D6B8A6',shade:'#6B7F96'}),
    wtr('ocean',0,206,592,152,{color:'#164E6B',ripples:28,sunGlintX:102}),
    sail('sail-b',486,248,.78,W,R,{dir:-1}),gnd('deck-b',356,'#BA8E5E','planks',{castPoly:[[0,356],[220,356],[174,412],[0,412]]}),
    N('rail-b','railing',{x:0,y:328,w:592,posts:14}),
    fac('cabin-b',0,156,190,198,'#E9DCC4',{dadoColor:'#214B66',dadoH:46}),rf('cabin-roof',-4,132,198,28,{color:R,slope:6}),
    sgn('sign-b',34,176,138,'RV TRITON IV','anchor'),dr('door-b',112,246,48,98,R,'04',{knobSide:'left'}),
    win('win-b',38,226,48,52,'#2B5B78',{open:true,warmGlow:true}),clk('clock-b',102,146,13,9,30),
    N('crane-b','crane',{x:256,y:144,w:128,h:218,hookLen:48,flood:true}),N('bathy','bathysphere',{x:384,y:282,r:48}),
    N('bathy-refl','reflection',{x:384,y:334,w:66,h:26,color:G,stripeColor:R,alpha:.56,shape:'bell'}),bnt('bunting-b',184,144,552,162,{count:9,sag:24}),
    prp('helmet-1',256,454,'helmet',{color:G,s:1.25}),prp('helmet-2',304,462,'helmet',{color:'#C97A3E',s:1.15}),
    prp('lifering-b',524,342,'lifering',{s:1.05}),prp('rope-b',468,482,'ropeCoil',{s:1.3}),
    N('chalk-b','chalkboard',{x:48,y:448,w:48,h:64,header:'DEPTH',lines:4,accent:'#7CD4E8'}),
    tbl('table-b',164,492,{stripe:'#2B5B78',cupSide:'right',croissant:false,bottle:true,paper:true}),prp('flag-b',548,494,'flag',{color:G,s:1.2}),brd('gull-b1',204,98,{flying:true}),
  ],[
    S('bathy-ports','bathy',384,282,28,1,'c','Bathysphere Hull','2 portholes & hatch open',{portholes:2,hatchOpen:true}),
    S('sign-b-txt','sign-b',103,188,24,1,'i','Vessel Nameplate','reads RV NEREUS',{text:'RV NEREUS',emblem:'star'}),
    S('helmet-2-miss','helmet-2',304,462,22,1,'s','Copper Helmet','second helmet missing',{hidden:true}),
    S('chalk-b-txt','chalk-b',72,480,24,1,'i','Dive Log Board','reads LOGS',{header:'LOGS',lines:2}),
    S('bathy-refl-hero','bathy-refl',384,342,24,2,'r','Ocean Reflection','diving bell reflection missing',{hidden:true},true),
    S('bunting-b-cnt','bunting-b',368,168,26,2,'c','Signal Pennants','fewer flags overhead',{count:6}),
    S('lifering-b-col','lifering-b',524,342,22,2,'m','Stern Lifering','teal bands',{color:T}),
    S('door-b-num','door-b',136,294,24,2,'i','Deckhouse Door','numbered 09 & teal',{number:'09',color:T}),
    S('table-b-moka','table-b',164,486,22,2,'s','Deck Coffee Pot','moka pot removed',{moka:false,croissant:true}),
    S('flag-b-dir','flag-b',554,484,20,2,'o','Aft Pennant','flipped left',{dir:-1,color:R}),
    S('rope-b-miss','rope-b',468,482,20,2,'s','Hawser Coil','coil missing',{hidden:true}),
    S('sail-b-dir','sail-b',486,230,22,3,'o','Horizon Sloop','sailing right',{dir:1,stripe:T}),
    S('gull-b1-miss','gull-b1',204,98,18,3,'f','Sea Gull','missing in sky',{hidden:true}),
  ]);
}