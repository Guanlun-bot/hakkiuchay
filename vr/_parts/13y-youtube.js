// {% raw %}
// ------------------------------------------------------------ YouTube 投影（教室、正廳共用）
// A YouTube video cannot be painted onto a texture (the site does not let its pictures out), so the real YouTube player is
// laid over the screen instead: a CSS 3D layer *behind* the canvas carries the player, turned and scaled to the screen each
// frame, and the screen's picture area is drawn into the canvas as a hole (alpha 0), so the player shows through it and
// anything standing in front of the screen still hides it. Everyone in the room may play, pause and skip; the state
// (video, playing, position) goes to everyone in the house and a newcomer gets it with the room's snapshot. Each viewer
// streams the video for themselves while inside the room (the player is made when they come in and taken away when they
// leave) and keeps their own volume. Not in a VR headset (the layer is not part of the headset's picture).
const YT_SCREENS=[];
const ytFmt=s=>{ s=Math.max(0,Math.floor(s||0)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'); };
function ytParse(u){ u=String(u||'').trim(); if(/^[\w-]{11}$/.test(u)) return {id:u,t:0};
  let x; try{ x=new URL(/^https?:\/\//.test(u)?u:'https://'+u); }catch{ return null; }
  const h=x.hostname.replace(/^(www|m|music)\./,''); let id='';
  if(h==='youtu.be') id=x.pathname.slice(1,12);
  else if(/^(youtube|youtube-nocookie)\.com$/.test(h)) id=x.searchParams.get('v')||(x.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/)||[])[1]||'';
  if(!/^[\w-]{11}$/.test(id)) return null;
  const tt=x.searchParams.get('t')||x.searchParams.get('start')||'', m=tt.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  return {id,t:m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}; }
const YTL={api:null,css:null,R:null,S:null,O:null};
function ytApi(){ return YTL.api||(YTL.api=new Promise((res,rej)=>{ if(window.YT&&window.YT.Player) return res(window.YT);
  const prev=window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady=()=>{ try{ prev&&prev(); }catch{} res(window.YT); };
  const s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; s.onerror=()=>{ YTL.api=null; rej(new Error('yt')); }; document.head.append(s); })); }
function ytCss(){ return YTL.css||(YTL.css=import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/renderers/CSS3DRenderer.js').then(m=>{
  YTL.O=m.CSS3DObject; YTL.R=new m.CSS3DRenderer(); const d=YTL.R.domElement; d.id='ytlayer';
  Object.assign(d.style,{position:'fixed',left:'0',top:'0',zIndex:'-1',pointerEvents:'none'});
  document.body.style.background='transparent';   // the page's own colour stays on <html>; the body's would paint over the layer
  document.body.prepend(d); YTL.R.setSize(innerWidth,innerHeight); addEventListener('resize',()=>YTL.R.setSize(innerWidth,innerHeight)); YTL.S=new THREE.Scene(); }).catch(e=>{ YTL.css=null; throw e; })); }
// after each picture of the house: move every player onto its screen
{ const draw=renderer.render.bind(renderer);
  renderer.render=function(s,c){ draw(s,c); if(s!==scene||c!==camera||renderer.getRenderTarget()!==null||renderer.xr.isPresenting||!YTL.R) return;
    let any=false; for(const Y of YT_SCREENS) any=Y.place()||any; YTL.R.domElement.style.display=any?'':'none'; if(any) YTL.R.render(YTL.S,camera); }; }
const YT_HOLE=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:0,blending:THREE.NoBlending,depthWrite:true});

/* one screen. o: { key (room code for messages), hole (a mesh centred on the picture, facing the room), w, h (its size in m),
   inRoom(), ready() (the screen is all the way down), send(d), start() (lower the screen) } */
function ytScreen(o){
  const PX=1280, PY=Math.round(PX*o.h/o.w);
  const S={vid:'',play:false,t:0,at:performance.now(),rate:1,vol:(()=>{ try{ const v=+localStorage.getItem('hk-ytvol'); return v>=0&&v<=100&&localStorage.getItem('hk-ytvol')!=null?v:80; }catch{ return 80; } })(),
    pl:null,el:null,obj:null,ok:false,muted:false,making:false,cur:'',chk:0,err:''};
  o.hole.material=YT_HOLE; o.hole.visible=false; o.hole.renderOrder=-1; ZL_DYN.push(o.hole);
  const pos=()=>S.t+(S.play?(performance.now()-S.at)/1000*S.rate:0);
  const state=()=>({vid:S.vid,play:S.play,t:Math.round(pos()*10)/10,rate:S.rate});
  function take(d,from){ const nv=String(d.vid||''); const was=S.vid; S.vid=/^[\w-]{11}$/.test(nv)?nv:''; S.play=!!d.play&&!!S.vid; S.t=Math.max(0,+d.t||0); S.rate=+d.rate||1; S.at=performance.now();
    if(S.vid&&!was&&from&&o.inRoom()) toast(NT('yt.start',0),3500); push(); }
  function act(ch){ Object.assign(S,{t:pos(),at:performance.now()},ch); if(!S.vid) S.play=false; o.send(Object.assign({o:'yt'},state())); push(); }
  // bring the player in line with the shared state
  function push(){ const p=S.pl; if(!p||!S.ok) return; try{
    if(!S.vid) return; const want=pos();
    if(S.cur!==S.vid){ S.cur=S.vid; if(S.play) p.loadVideoById({videoId:S.vid,startSeconds:want}); else p.cueVideoById({videoId:S.vid,startSeconds:want}); return; }
    const st=p.getPlayerState(), at=p.getCurrentTime()||0;
    if(Math.abs(at-want)>1.5&&!(st===0&&!S.play)) p.seekTo(want,true);
    if(S.play&&st!==1&&st!==3) p.playVideo(); if(!S.play&&(st===1||st===3)) p.pauseVideo();
    p.setVolume(o.ready()?S.vol:0); }catch{} }   // silent while the screen is up
  async function make(){ if(S.making) return; S.making=true;
    try{ const [Y]=await Promise.all([ytApi(),ytCss()]); if(S.pl||!want()) return;
      const el=document.createElement('div'); el.style.cssText=`width:${PX}px;height:${PY}px;background:#000;overflow:hidden`; const inner=document.createElement('div'); el.append(inner);
      const obj=new YTL.O(el); obj.scale.setScalar(o.w/PX); YTL.S.add(obj); S.el=el; S.obj=obj; S.ok=false; S.cur=S.vid;
      S.pl=new Y.Player(inner,{width:PX,height:PY,videoId:S.vid,host:'https://www.youtube-nocookie.com',
        playerVars:{controls:0,disablekb:1,fs:0,rel:0,iv_load_policy:3,playsinline:1,modestbranding:1,start:Math.floor(pos()),autoplay:S.play?1:0,origin:location.origin},
        events:{ onReady:()=>{ S.ok=true; push(); if(S.play) setTimeout(checkSound,2500); },
          onError:e=>{ const c=e&&e.data; S.err=NT('yt.noembed',c===101||c===150?0:1); toast(S.err,6000); },
          onStateChange:()=>{ S.err=''; } } });
      const f=el.querySelector('iframe'); if(f){ f.style.cssText='width:100%;height:100%;border:0;display:block'; f.setAttribute('allow','autoplay; encrypted-media'); } }
    catch{ S.err=NT('yt.noembed',1); }
    finally{ S.making=false; } }
  // the browser may refuse sound until this page is clicked: play muted and give the sound back on the next click
  function checkSound(){ const p=S.pl; if(!p||!S.ok||!S.play) return; try{ const st=p.getPlayerState(); if(st!==1&&st!==3){ p.mute(); p.playVideo(); S.muted=true; toast(NT('yt.muted',0),6000); } }catch{} }
  addEventListener('pointerdown',()=>{ if(S.muted&&S.pl){ try{ S.pl.unMute(); }catch{} push(); S.muted=false; } },true);
  function drop(){ try{ S.pl&&S.pl.destroy(); }catch{} if(S.obj) YTL.S.remove(S.obj); if(S.el) S.el.remove(); S.pl=S.el=S.obj=null; S.ok=false; S.cur=''; S.muted=false; }
  const want=()=>!!S.vid&&o.inRoom()&&!renderer.xr.isPresenting;
  ZL_ANIM.push(dt=>{ const w=want(); if(w&&!S.pl) make(); else if(!w&&S.pl) drop(); const vis=!!S.obj&&o.ready(); if(vis!==o.hole.visible){ o.hole.visible=vis; push(); }
    if(S.pl&&S.ok&&(S.chk+=dt||.016)>2){ S.chk=0; try{ if(S.pl.getPlayerState()===0&&S.play){ const d=S.pl.getDuration(); if(d&&pos()>=d-.5){ S.t=d; S.play=false; S.at=performance.now(); } } }catch{} push(); } });
  const Y={S,state,take,act,on:()=>!!S.vid,clear:()=>act({vid:'',play:false,t:0}),
    place(){ if(!S.obj) return false; const show=o.hole.visible; S.el.style.display=show?'':'none'; if(!show) return false;
      o.hole.matrixWorld.decompose(S.obj.position,S.obj.quaternion,new THREE.Vector3()); return true; },
    // the panel's YouTube rows (btn: the panel's button maker); pv: the panel's preview, which shows the video's picture
    rows(btn,pv){ const wrap=document.createElement('div');
      const r1=document.createElement('div'); r1.className='row'; const lab=document.createElement('span'); lab.textContent=NT('yt.url',0);
      const url=document.createElement('input'); url.type='text'; url.placeholder='https://www.youtube.com/watch?v=…'; url.style.flex='1'; url.style.minWidth='14em';
      const go=btn(NT('yt.url',1),()=>{ const r=ytParse(url.value); if(!r){ note.textContent=NT('yt.bad',0); return; } note.textContent=''; url.value=''; o.start&&o.start(); act({vid:r.id,t:r.t,play:true,rate:1}); });
      url.onkeydown=e=>{ e.stopPropagation(); if(e.key==='Enter'&&!e.isComposing) go.click(); };
      const note=document.createElement('span'); note.className='note'; note.style.margin='0'; r1.append(lab,url,go,note);
      const r2=document.createElement('div'); r2.className='row';
      const pp=btn('',()=>act({play:!S.play})), bk=btn(NT('yt.skip',0),()=>act({t:Math.max(0,pos()-10)})), fw=btn(NT('yt.skip',1),()=>act({t:pos()+10}));
      const bar=document.createElement('input'); bar.type='range'; bar.min=0; bar.step=1; bar.style.flex='1'; bar.style.minWidth='8em'; let drag=false;
      bar.oninput=()=>{ drag=true; tm.textContent=ytFmt(+bar.value)+' / '+ytFmt(+bar.max); }; bar.onchange=()=>{ drag=false; act({t:+bar.value}); };
      const tm=document.createElement('span'); tm.style.cssText='font-variant-numeric:tabular-nums;min-width:7.5em';
      const vl=document.createElement('label'); const vr=document.createElement('input'); vr.type='range'; vr.min=0; vr.max=100; vr.value=S.vol; vr.style.width='6em';
      vr.oninput=()=>{ S.vol=+vr.value; try{ localStorage.setItem('hk-ytvol',S.vol); }catch{} push(); }; vl.append(NT('yt.vol',0)+' ',vr);
      const off=btn(NT('yt.stop',0),()=>Y.clear());
      r2.append(pp,bk,bar,fw,tm,vl,off); wrap.append(r1,r2);
      const th=document.createElement('img'); th.alt=''; th.style.cssText='position:absolute;object-fit:cover;background:#111;display:none'; if(pv){ pv.style.position='relative'; pv.append(th); }
      let seen=false; const tick=()=>{ if(!wrap.isConnected){ if(seen) clearInterval(iv); return; } seen=true; const on=!!S.vid; pp.textContent=NT('yt.play',S.play?1:0);
        for(const b of [pp,bk,fw,bar,off]) b.disabled=!on; let d=0; try{ d=S.pl&&S.ok?S.pl.getDuration()||0:0; }catch{}
        bar.max=Math.max(1,Math.ceil(d||pos()+1)); if(!drag){ bar.value=Math.floor(pos()); tm.textContent=on?ytFmt(pos())+(d?' / '+ytFmt(d):''):''; }
        if(S.err&&!note.textContent) note.textContent=S.err;
        const src=on?`https://i.ytimg.com/vi/${S.vid}/hqdefault.jpg`:''; if(th.dataset.v!==src){ th.dataset.v=src; if(src) th.src=src; } th.style.display=on?'':'none'; const cv=pv&&pv.querySelector('canvas'); if(on&&cv) Object.assign(th.style,{left:cv.offsetLeft+'px',top:cv.offsetTop+'px',width:cv.offsetWidth+'px',height:cv.offsetHeight+'px'}); };
      const iv=setInterval(tick,400); tick(); return wrap; } };
  YT_SCREENS.push(Y); return Y; }
// the classroom's screen (13-classroom.js): the hole sits on the screen cloth, which faces the room (−z)
{ const R=CLS_ROOM, C=window.__cls; if(C&&R.scr){ const hole=new THREE.Mesh(new THREE.PlaneGeometry(R.SW,R.SH)); hole.rotation.y=Math.PI; hole.position.set(R.XC,R.STOP-R.SH/2,R.SZ-.003); scene.add(hole);
  CLS_YT=ytScreen({hole,w:R.SW,h:R.SH,inRoom:()=>ME.x>CLS_PLAT.x0&&ME.x<CLS_PLAT.x1&&ME.z>15.6&&ME.z<CLS_PLAT.z1,ready:()=>C.PJ.k>.995,send:d=>C.send(d),start:()=>{ if(!C.PJ.down) C.setDown(true); }}); } }
// {% endraw %}
