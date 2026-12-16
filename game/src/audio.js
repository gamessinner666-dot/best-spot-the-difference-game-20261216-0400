// Procedural Web Audio foley: China-marker wax scratch, pentatonic marimba chimes, Cold-Gate swell & projector ticks.
export function playFindChime(streak = 1, isHero = false) {
  const c=ensureAudio();if(!c||st.muted)return;const t=c.currentTime,sc=[523.25,587.33,659.25,783.99,880,1046.5,1174.66],b=sc[Math.min(sc.length-1,Math.max(0,streak-1))];
  playNoise(c,t,.045,2200,.08);playTone(c,t+.02,b,.24,'triangle',.14);playTone(c,t+.02,b*2,.14,'sine',.045);if(isHero)playColdGateSwell();
}
export function playColdGateSwell() {
  const c=ensureAudio();if(!c||st.muted)return;[587.33,880,1174.66,1479.98].forEach((f,i)=>playTone(c,c.currentTime+i*.055,f,.55,'sine',.09));
}
export function playMissThud() {
  const c=ensureAudio();if(!c||st.muted)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='triangle';o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(72,t+.13);
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.16);playNoise(c,t,.04,650,.07);
}
export function playHintClick(stage = 1) {
  const c=ensureAudio();if(!c||st.muted)return;const t=c.currentTime,f=stage===1?740:988;playTone(c,t,f,.11,'sine',.08);playTone(c,t+.06,f*1.25,.14,'triangle',.06);
}
export function playReelComplete() {
  const c=ensureAudio();if(!c||st.muted)return;[523.25,659.25,783.99,1046.5].forEach((f,i)=>playTone(c,c.currentTime+i*.08,f,.42,'triangle',.12));
}
export function playEscapementTick(urgent = false) {
  const c=ensureAudio();if(!c||st.muted)return;playNoise(c,c.currentTime,.018,urgent?3400:2100,urgent?.055:.03);
}
export function toggleAudioMute(){st.muted=!st.muted;return st.muted;}
export function isAudioMuted(){return st.muted;}
const st={ctx:null,muted:false};
const ensureAudio=()=>{if(typeof window==='undefined')return null;if(!st.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;st.ctx=new C();}if(st.ctx.state==='suspended')st.ctx.resume().catch(()=>{});return st.ctx;};
const playTone=(c,t,f,d,ty,v)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02);};
const playNoise=(c,t,d,co,v)=>{const n=Math.max(1,Math.floor(c.sampleRate*d)),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=co;f.Q.value=1.6;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(c.destination);s.start(t);};