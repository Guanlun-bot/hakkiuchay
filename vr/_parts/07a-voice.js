// {% raw %}
/* ================= 語音：不經過畫面那條線 =================
   The picture of the house keeps the page's main thread busy; voice must not wait for it. So nothing of the voice runs there:
     hk-mic   (audio thread)  the microphone: a gate that opens when somebody speaks, down to 16 kHz
     VOICE_LINE (a Worker)    a connection of its own to the server (&voice=1), sends what hk-mic gives, hands on what comes in
     hk-play  (audio thread)  a buffer for each speaker, and the sum of them
   The filters, the gate and the loudness are those of 07; only where they run is new. hk-play holds .1 s of each voice. When the
   network is found to come in lumps it holds more, up to .6 s, and goes back slowly; what is too much is taken out of the pauses,
   not out of the words. The Worker's clock also drives the tick of 07: a page in the background is held to one timer a second or
   fewer, a Worker is not. Without AudioWorklet or Worker 07 does it all on the main thread, as before. */
const VOICE_AUDIO=`
class HkMic extends AudioWorkletProcessor{
  constructor(){ super(); this.b=new Float32Array(1024); this.n=0; this.ph=0; this.p1=0; this.p2=0; this.floor=.006; this.g=0; this.hold=0; this.sp=false; this.off=false; this.out=null;
    this.port.onmessage=e=>{ const m=e.data; if(m.port) this.out=m.port; if('off' in m){ this.off=m.off; if(m.off){ this.n=0; this.g=0; this.hold=0; this.say(false); } } }; }
  say(v){ if(v!==this.sp){ this.sp=v; this.port.postMessage({sp:v}); } }
  process(inp){ const x=inp[0]&&inp[0][0]; if(!x||this.off) return true;
    for(let i=0;i<x.length;i++){ this.b[this.n++]=x[i]; if(this.n===1024){ this.n=0; this.block(); } } return true; }
  block(){ const b=this.b, N=1024; let s=0; for(let i=0;i<N;i++) s+=b[i]*b[i]; const rms=Math.sqrt(s/N), was=this.sp;
    if(rms>Math.max(.012,this.floor*2.3)) this.hold=currentTime+.38; else if(currentTime>=this.hold) this.floor=Math.max(.003,Math.min(.025,this.floor*.975+rms*.025));
    const on=currentTime<this.hold; this.say(on);
    const step=Math.max(1,sampleRate/16000), at=i=>i<0?(i===-1?this.p1:this.p2):b[i], sm=i=>at(i-1)*.25+at(i)*.5+at(i+1<N?i+1:i)*.25;
    if(on||was){ const to=on?1.15:0, out=new Int16Array(Math.ceil((N-this.ph)/step)); let k=0, p=this.ph;
      for(;p<N;p+=step){ const i=Math.floor(p), f=p-i; this.g+=(to-this.g)*(on?.08:.04); const a=sm(i-1), v=Math.max(-1,Math.min(1,(a+(sm(i)-a)*f)*this.g)); out[k++]=v<0?v*32768:v*32767; }
      this.ph=p-N; if(this.out) this.out.postMessage(out.buffer,[out.buffer]); } else { this.g=0; this.ph=0; }
    this.p1=b[N-1]; this.p2=b[N-2]; } }
registerProcessor('hk-mic',HkMic);
class HkPlay extends AudioWorkletProcessor{
  constructor(){ super(); this.s=new Map(); this.told=0; const take=e=>{ const m=e.data; if(m.port){ m.port.onmessage=take; return; } if(m.drop!==undefined){ if(m.drop===null) this.s.clear(); else this.s.delete(m.drop); return; } this.add(m); }; this.port.onmessage=take; }
  add({id,sr,pcm}){ const x=new Int16Array(pcm), R=sampleRate, t=currentTime; if(x.length<2) return; let s=this.s.get(id);
    if(!s){ const n=R*3|0; this.s.set(id,s={b:new Float32Array(n),n,r:0,q:0,on:false,since:t,last:-9,jit:0,gap:0,sum:0,at:0,v:0,lev:0,quiet:0,cut:0,ph:0,pv:0}); }
    // how unevenly it comes: a wait followed at once by all that was held up is the network; a wait followed by one piece is a pause
    const dur=x.length/sr; if(s.gap&&t-s.at<.09) s.sum+=dur; else { s.gap=t-s.last>dur+.03?t-s.last:0; s.sum=dur; s.at=t; }
    if(s.gap&&t-s.at<.09){ const j=Math.min(s.gap,s.sum)-dur; if(j>.05) s.jit=Math.max(s.jit,Math.min(.5,j)); }
    if(!s.on&&!s.q) s.since=t; s.last=t;
    const step=sr/R; let p=s.ph; for(;p<x.length;p+=step){ const i=Math.floor(p), a=i?x[i-1]:s.pv, v=(a+(x[i]-a)*(p-i))/32768; if(s.q<s.n){ s.b[(s.r+s.q)%s.n]=v; s.q++; } } s.ph=p-x.length; s.pv=x[x.length-1]; }
  process(_,outs){ const o=outs[0][0], N=o.length, R=sampleRate, t=currentTime, tell=t-this.told>.5, L=[]; o.fill(0);
    for(const [id,s] of this.s){ s.jit*=1-N/R/25; const want=Math.min(.6,.1+1.1*s.jit);
      if(!s.on&&s.q&&(s.q>=want*R||t-s.since>=want)) s.on=true;
      if(s.on){
        // too much kept: leave out a quiet stretch; only when far behind, words too
        for(let k=0;k<3&&s.q>(want+.12)*R+N;k++){ let e=0; for(let i=0;i<N;i++){ const v=s.b[(s.r+i)%s.n]; e+=v*v; } if(Math.sqrt(e/N)>s.lev*.12) break; s.r=(s.r+N)%s.n; s.q-=N; }
        if(s.q>1.3*R){ const d=s.q-Math.round(want*R); s.r=(s.r+d)%s.n; s.q-=d; }
        let e=0; for(let i=0;i<N;i++){ if(s.q){ s.v=s.b[s.r]; s.r=(s.r+1)%s.n; s.q--; } else s.v*=.96; e+=s.v*s.v; o[i]+=s.v; }
        s.lev=Math.max(Math.sqrt(e/N),s.lev*.998); if(!s.q){ s.on=false; s.quiet=t; if(s.lev>.01&&Math.sqrt(e/N)>.012) s.cut++; } }
      if(tell) L.push([id,s.on?s.q/R:0,want,s.cut]); }
    for(let i=0;i<N;i++) o[i]=Math.max(-1,Math.min(1,o[i])); if(tell){ this.told=t; this.port.postMessage(L); } return true; } }
registerProcessor('hk-play',HkPlay);`;
const VOICE_LINE=`
let url='', ws=null, open=false, retry=0, rx=0, q=[], play=null, shut=false, wait=0;
const b64=u=>{ let s=''; for(let i=0;i<u.length;i+=16384) s+=String.fromCharCode.apply(null,u.subarray(i,i+16384)); return btoa(s); };
function later(){ if(!shut){ clearTimeout(wait); wait=setTimeout(connect,Math.min(8000,700*2**retry++)); } }
function connect(){ if(shut) return; let s; try{ s=ws=new WebSocket(url); }catch{ later(); return; } const slow=setTimeout(()=>{ if(s===ws&&s.readyState===0) s.close(); },8000);
  s.onopen=()=>{ clearTimeout(slow); if(s!==ws) return; open=true; retry=0; rx=Date.now(); };
  s.onmessage=e=>{ if(s!==ws) return; rx=Date.now(); let m; try{ m=JSON.parse(e.data); }catch{ return; } if(m&&m.t==='v'&&play&&Array.isArray(m.v)) for(const c of m.v){ try{ const b=atob(c.b64), u=new Uint8Array(b.length&~1); for(let i=0;i<u.length;i++) u[i]=b.charCodeAt(i); play.postMessage({id:m.id,sr:c.sr,pcm:u.buffer},[u.buffer]); }catch{} } };
  s.onclose=()=>{ clearTimeout(slow); if(s!==ws) return; open=false; later(); }; s.onerror=()=>{}; }
let n=0; setInterval(()=>{ if(open&&q.length){ try{ ws.send(JSON.stringify({t:'v',v:q.splice(0,8)})); }catch{} } if(++n%3===0) postMessage('tick');
  if(n%120===0&&open){ try{ ws.send('{"t":"ping"}'); }catch{} if(Date.now()-rx>10000){ const o=ws; ws=null; open=false; try{ o.close(); }catch{} retry=0; connect(); } } },33);
onmessage=e=>{ const m=e.data; if(m.url){ url=m.url; connect(); } if(m.play) play=m.play;
  if(m.mic) m.mic.onmessage=v=>{ q.push({sr:16000,b64:b64(new Uint8Array(v.data))}); if(q.length>40) q.splice(0,q.length-40); };
  if(m.quit){ shut=true; try{ ws&&ws.close(1000); }catch{} close(); } };`;
const VOICE={node:null,stat:[],can:!!(window.AudioWorkletNode&&window.Worker&&window.MessageChannel&&window.isSecureContext)};
const voiceUrl=s=>URL.createObjectURL(new Blob([s],{type:'application/javascript'}));
let voiceAudioUrl='';
const voiceModule=ctx=>ctx.audioWorklet.addModule(voiceAudioUrl||(voiceAudioUrl=voiceUrl(VOICE_AUDIO)));
// the playing side, once in the life of the page; the filter, volume and compressor behind it are those of ensureVoicePlayCtx (07)
let voicePlayP=null;
function voicePlay(){ return voicePlayP||(voicePlayP=(async()=>{ const ctx=ensureVoicePlayCtx(); await voiceModule(ctx); const n=new AudioWorkletNode(ctx,'hk-play',{numberOfInputs:0,outputChannelCount:[1]}); n.port.onmessage=e=>{ VOICE.stat=e.data; }; n.connect(localVoiceState.playLp); VOICE.node=n; return n; })()); }
// a line for one stay in a room: null where it cannot be done
async function voiceLine(url,tick){ if(!VOICE.can) return null; let w=null;
  try{ const node=await voicePlay(); w=new Worker(voiceUrl(VOICE_LINE)); w.onmessage=tick; const ch=new MessageChannel(); node.port.postMessage({port:ch.port1},[ch.port1]); w.postMessage({play:ch.port2},[ch.port2]); w.postMessage({url});
    return { mic(p){ w.postMessage({mic:p},[p]); }, drop(id){ node.port.postMessage({drop:id}); }, close(){ w.postMessage({quit:1}); node.port.postMessage({drop:null}); VOICE.stat=[]; } }; }
  catch(e){ console.warn('voice',e); try{ w&&w.terminate(); }catch{} VOICE.can=false; return null; } }
// the microphone, from the last filter on
async function voiceMic(ctx,from,line,speaking){ await voiceModule(ctx); const n=new AudioWorkletNode(ctx,'hk-mic',{numberOfOutputs:1}), ch=new MessageChannel(); n.port.onmessage=e=>speaking(!!e.data.sp); n.port.postMessage({port:ch.port1},[ch.port1]); line.mic(ch.port2); from.connect(n); n.connect(ctx.destination); return n; }
// {% endraw %}
