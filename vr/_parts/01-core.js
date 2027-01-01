// {% raw %}
import * as THREE from 'three';
const libraryData = fetch('./vr-library.json').then(response => { if(!response.ok) throw Error('館藏載入失敗'); return response.text(); });
libraryData.catch(()=>{});
const musicList = fetch('/api/music').then(r=>r.ok?r.json():[]).catch(()=>[]);   // asked for now, used in 06: building the house need not wait for the answer
// what is still on its way when the house is built (pictures, the two scanned statues): 22-boot waits a moment for it, so it does not drop in during the walk
const LATE=[]; { const m=THREE.DefaultLoadingManager; let done; m.onStart=()=>{ if(!done) LATE.push(new Promise(r=>{ done=r; })); }; m.onLoad=()=>{ done?.(); done=null; }; }
// ---- 載入進度：做完一段就記一段 ----
// The house is built in pieces (LOAD, in order, each with the milliseconds it takes on an ordinary computer). `await __step('x')`
// says that x is finished; `await __part(.4)` that the piece now in hand is two fifths done. The bar on the loading screen
// (index.html) is the finished pieces' share of the whole. The times this computer took last time are kept (hk-load) and used
// instead of the ones below, so the bar keeps an even pace from the second visit on. Both let the page draw and answer the
// mouse before going on, so no piece should run much longer than a tenth of a second. A piece without a line here counts 60 ms.
const LOAD=new Map(Object.entries({
  'data':400, 'cloth':30, '01-core':115, '02-compound-lights':100, '02a-bodhi-tree':85, '02b-incense-smoke':2, 'shelves':15, '03-xuejiu-furniture':10, '03z-teaware':20,
  'zl1':55, 'zl2':120, '04-zhiliao':20, '04a-rainforest-tank':400, '04b-tea-brew':55, '05-looks-plan':5, '06-gate-controls-ui':2,
  '07-network-voice':2, '07a-voice':2, '07b-motion':1, '07c-creatures':1, '08-chat-map-gestures':2, '09-vr-loop-perf':2, '10-eaves-windows-beds':35, '11a-npc-hands':2, '11c-npc-habits':2,
  '11b-npc-body':2, '11d-npc-wardrobe':2, '11-npc':120, '12-kitchen-dining':125, '12a-dishes':15, '12b-dishes-menu':10, '12c-in-hand':8, '13-classroom':2, '13a-classroom-decor':30,
  '13y-youtube':35, '14-cinema':40, '14a-laundry':10, '14b-cinema-play':5, '15-staff-pages':5, '15b-npc-dress':60, '15c-almanac':2, '16-talk':5, '16a-drama':2, '16b-drama-ui':2,
  '16c-drama-daily':2, '16d-drama-names':5, '16e-doctor':2, '16f-drama-hearth':5, '16g-drama-hall':5, '16h-drama-night':2, '17-steward':2, '17a-menu':1, '17b-news':2, '17b-page-work':2, '17c-house-group':1,
  '18-snacks-gramophone':2, '18a-guoting-hall':75, '18b-guoting-play':5, '18c-guoting-poker':2, '18d-zhengting':90, '18e-house-lights':35,
  '18f-light-panel':2, '18g-chantang':5, '18gk-koi':5, '18h-viet-garden':685, '18i-macaws':155, '18j-rooms':125, '18k-staff-rooms':70,
  '18l-nanting':175, '18la-guoshui':380, '18m-music':45, '18n-kitchen-pro':10, '18n-cats':10, '18o-cooking':20, '18p-yard':25, '18q-chores':2, '18qa-bar':10, '18qc-herb-work':5,
  '18r-rain':10, '18s-coop':15, '18t-fowl':10, '18u-tea-company':2, '18v-tea-tray':2, '18z-township':2, '19-land':150, '19d-near':120, '19e-town':1, '19a-zhang-phone':10, '19b-smoking':5, '19c-mac':10, '19y-batch':2, '20-blinds':365, '20a-solid':145, '20b-light-plan':15,
  '20c-occlude':2, '20d-sharp':2, '21-tmap-fly':2, '21a-household-sync':1, '21b-phone':2, 'fonts':100, 'writing':900, 'pictures':300, 'merge':2000, 'shaders':3000, 'upload':1800, 'first':900}));
const __load=(()=>{ let mine={}; try{ mine=JSON.parse(localStorage.getItem('hk-load')||'{}')||{}; }catch{} const took={}, gone=new Set(); let t0=performance.now(), done=0, drawn=t0;
  const cost=k=>Math.max(1,+mine[k]>0?+mine[k]:LOAD.get(k)??60); let all=0; for(const k of LOAD.keys()) all+=cost(k);
  const tell=(f,k)=>{ const next=[...LOAD.keys()].find(q=>!gone.has(q)); try{ window.__loadStep&&window.__loadStep(Math.min(1,(done+(next?cost(next)*f:0))/all),k); }catch{} };
  const breathe=async must=>{ if(!must&&performance.now()-drawn<40) return;   // a hidden tab draws nothing: do not wait for it there
    await (document.hidden?new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }):Promise.race([new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))),new Promise(r=>setTimeout(r,120))])); drawn=performance.now(); };
  return {async step(k){ window.__cool?.(k); const t=performance.now(); took[k]=Math.round(t-t0); t0=t; if(!gone.has(k)){ gone.add(k); if(LOAD.has(k)) done+=cost(k); } tell(0,k); await window.__sweep?.(); await breathe(); window.__swept?.(); },
    async part(f){ tell(Math.max(0,Math.min(1,f)),''); await window.__sweep?.(); await breathe(); window.__swept?.(); }, took, end(){ try{ localStorage.setItem('hk-load',JSON.stringify(took)); }catch{} }}; })();
const __step=__load.step, __part=__load.part; window.__loadTook=__load.took;
// ---- back-office data (vr/data.json, made by Jekyll from _data/vr.yml); empty when there is none
// a phone has no keys: 「按 E 或點圓凳」 reads 「點圓凳」 there
function keyless(o){ if(o&&typeof o==='object') for(const k in o){ if(typeof o[k]==='string') o[k]=o[k].replace(/按 (?:[A-Z]|Tab|Enter) (?:或)?/g,''); else keyless(o[k]); } }
const VRD=await (async()=>{ try{ const c=new AbortController(), t=setTimeout(()=>c.abort(),2500); const r=await fetch('data.json',{signal:c.signal}); clearTimeout(t); if(!r.ok) return {}; const j=await r.json(); if(window.__phone) keyless(j); return j&&typeof j==='object'?j:{}; }catch{ return {}; } })();
const VRT={}; for(const e of (Array.isArray(VRD.texts)?VRD.texts:[])) if(e&&e.key) VRT[e.key]=e;
const vrParas=t=>String(t||'').trim().split(/\n\s*\n/).map(p=>'<p style="line-height:2">'+p.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/\n/g,'<br>')+'</p>').join('');
function vrTex(key,fallback,aspect){ const url=VRD.images&&VRD.images[key]; const tex=new THREE.TextureLoader().load(url||fallback,t=>{ if(!url) return; const a=t.image.width/t.image.height; if(a>aspect){ t.repeat.set(aspect/a,1); t.offset.set((1-aspect/a)/2,0); } else { t.repeat.set(1,a/aspect); t.offset.set(0,(1-a/aspect)/2); } t.needsUpdate=true; }); tex.colorSpace=THREE.SRGBColorSpace; return tex; }

/* ---------------- data ---------------- */
const rawData = await libraryData;
const preview = rawData === '__DA'+'TA__' || rawData === '';
const D = preview ? {
  books: [], posts: [], hou: [],
  quote: '應無所住而生其心', quote_src: '金剛經',
  intro: '學鳩齋位於左護龍，與右護龍知了間隔著天井相望。前大廳與後大廳居於中軸，四棟由轉角廊道相連。你可以到書架前看看，也可以坐在藤椅上望向庭院。'
} : JSON.parse(rawData);
const BOOKS = D.books; // [title, author, year, publisher, top, sub, kind, lang]
const POSTS = D.posts;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = { get(k){ try{return localStorage.getItem(k)}catch{return null} }, set(k,v){ try{localStorage.setItem(k,v)}catch{} } };
// a phone or a tablet (index.html decides): the same house, with smaller pictures, fewer lamps and hairs, and its own controls (17d-phone.js)
const POCKET = !!window.__phone;
const LITE = POCKET&&!!window.__lite&&localStorage.getItem('hk-quality')!=='best';   // this phone once ran out of room (index.html): smaller pictures, no shadows, half the leaves
const S = POCKET?.5:1;           // texture scale
function hash(s){ let h=2166136261; for (const ch of String(s)) h=Math.imul(h^ch.codePointAt(0),16777619); return h>>>0; }
function rnd(seed){ let s=seed>>>0||1; return ()=>{ s^=s<<13; s^=s>>>17; s^=s<<5; return ((s>>>0)%100000)/100000; }; }

/* Taipei time, day/night like the website (06–18 day) */
const now = new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Taipei'}));
const NIGHT = location.hash==='#night' ? true : location.hash==='#day' ? false : (now.getHours()<6 || now.getHours()>=18);
const CN = '〇一二三四五六七八九十';
const cnNum = n => n<=10?CN[n]:(n<20?'十'+(n%10?CN[n%10]:''):CN[Math.floor(n/10)]+'十'+(n%10?CN[n%10]:''));
const HOU = (()=>{ const m=now.getMonth()+1,d=now.getDate(); let cur=D.hou[D.hou.length-1] || [0,0,'','','節候資料待匯入'];
  for (const h of D.hou){ if (h[0]<m || (h[0]===m && h[1]<=d)) cur=h; } return {term:cur[2],hou:cur[3],yu:cur[4]}; })();
$('#today').textContent = `${cnNum(now.getMonth()+1)}月${cnNum(now.getDate())}日・${HOU.term}${HOU.hou}・${HOU.yu}`;

/* ---------------- renderer / scene ---------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'});   // a laptop with two graphics cards: ask for the fast one
  renderer.setClearAlpha(1); renderer.localClippingEnabled=true;   // alpha: a YouTube screen (13y) is a see-through hole onto the player behind the canvas   // seated figures are cut at the hip
// how much this computer is asked to draw. mode is the visitor's own choice (menu › 設定): auto, best (all there is, however slow) or
// light. Under auto the house opens as it was left here last time (hk-quality-auto, only for this card and this screen), and tickFPS (08) goes
// on from there. px: points to a CSS pixel, from low to full. lamps: how many light the house at once; every shader is written for that number, so
// it is settled here, before the first one is made, and a change waits for the next visit.
const QUALITY=(()=>{ const D=devicePixelRatio||1, gl=renderer.getContext(), w=gl.getExtension('WEBGL_debug_renderer_info'), here=[gl.getParameter(w?w.UNMASKED_RENDERER_WEBGL:gl.RENDERER),screen.width,screen.height,D].join('|');
  const Q={mode:LS.get('hk-quality'),low:Math.min(D,1.5),full:Math.min(D,2),k:1,lamps:7}; if(!['best','light'].includes(Q.mode)) Q.mode='auto'; if(POCKET){ Q.low=Math.min(D,1.25); Q.full=Math.min(D,1.75); Q.lamps=5; if(LITE) Q.low=Q.full=Math.min(D,1); }
  let was={}; try{ was=JSON.parse(LS.get('hk-quality-auto')||'{}')||{}; }catch{} if(was.here!==here) was={};
  Q.last={here,px:+was.px>Q.low?Q.full:Q.low,k:Math.max(.3,Math.min(1,+was.k||1)),lamps:LITE?3:POCKET?5:+was.lamps===12?12:7};
  Q.keep=o=>{ const n={...Q.last,...o}; if(Object.keys(n).every(k=>n[k]===Q.last[k])) return; Q.last=n; LS.set('hk-quality-auto',JSON.stringify(n)); };
  Q.start=()=>Q.mode==='best'?{px:Q.full,k:1,lamps:POCKET?7:12}:Q.mode==='light'?{px:Q.low,k:1,lamps:5}:Q.last;
  Q.lamps=Q.start().lamps; renderer.setPixelRatio(Q.start().px); return Q; })();
// points (rain, steam, stars) are sized in pixels of the screen; when the picture is drawn smaller and enlarged (20d-sharp.js) they shrink with it
const PX_SCALE={value:1};
THREE.PointsMaterial.prototype.onBeforeCompile=sh=>{ sh.uniforms.pxScale=PX_SCALE; sh.vertexShader='uniform float pxScale;\n'+sh.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*pxScale;'); };
// lamps: three.js writes the light sum out once for every lamp, 19 times over in every shader, which is slow to compile and to run.
// None of the point or spot lights casts a shadow or a picture, so a plain loop does the same, and skips the lamps that do not reach.
{ const cut=(s,n)=>{ const i=s.indexOf('for ( int i = 0; i < '+n+';'), a=s.lastIndexOf('#pragma unroll_loop_start',i), e='#pragma unroll_loop_end', b=s.indexOf(e,i)+e.length, info=n==='NUM_POINT_LIGHTS'?'getPointLightInfo( pointLights[ i ]':'getSpotLightInfo( spotLights[ i ]';
    return s.slice(0,a)+'for ( int i = 0; i < '+n+'; i ++ ) { '+info+', geometryPosition, directLight ); if ( directLight.visible ) { RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); } }'+s.slice(b); };
  THREE.ShaderChunk.lights_fragment_begin=cut(cut(THREE.ShaderChunk.lights_fragment_begin,'NUM_POINT_LIGHTS'),'NUM_SPOT_LIGHTS');
  // the sun the same way: a face turned from it (or any face at night) takes nothing from it, so its shadow (17 looks at the shadow map) and its shine need not be worked out
  { const c=THREE.ShaderChunk, a='getDirectionalLightInfo( directionalLight, directLight );', t=c.lights_fragment_begin, i=t.indexOf(a), j=t.indexOf('RE_Direct( directLight',i); if(i>0&&j>0) c.lights_fragment_begin=t.slice(0,i+a.length)+`
		#ifndef USE_CLEARCOAT
		if( dot( geometryNormal, directLight.direction ) > 0.0 && directLight.color != vec3( 0.0 ) ){
		#else
		{
		#endif`+t.slice(i+a.length,j)+t.slice(j).replace(/RE_Direct\([^;]*;/,m=>m+' }'); } }
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = NIGHT ? 1.05 : 1.0;
const MAXANI = Math.min(POCKET?4:99,renderer.capabilities.getMaxAnisotropy());
if(POCKET) renderer.capabilities.maxTextureSize=Math.min(LITE?512:768,renderer.capabilities.maxTextureSize);   // three.js makes any larger picture this size as it hands it to the card

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(NIGHT?0x1a2236:0xd8d7d0, 500, 24000);
const fovFor=a=>a<1?82:68;
const camera = new THREE.PerspectiveCamera(fovFor(innerWidth/innerHeight), innerWidth/innerHeight, 0.05, 60000);
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);

await __step('data');
/* ---------------- procedural textures ---------------- */
// a canvas to draw a picture on. On a phone the big ones are made smaller, with the pen scaled to match, so whoever draws (then or later) goes on
// counting in w and h; not where the drawing sets single pixels
function drawnOn(w,h,draw,most){ if(LITE) most*=.67; const c=document.createElement('canvas'), big=Math.max(w,h), k=POCKET&&big>most&&!/ImageData|etTransform|\.canvas/.test(draw)?Math.max(.3,most/big):1;
  c.width=Math.round(w*k); c.height=Math.round(h*k); const g=c.getContext('2d'); if(k<1) g.scale(c.width/w,c.height/h); draw(g,w,h); return c; }
function ctex(w,h,draw,{rep=[1,1],color=true}={}){
  const c=drawnOn(w,h,draw,384), t=new THREE.CanvasTexture(c); if(color) t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep[0],rep[1]); t.anisotropy=MAXANI; return t;
}
function speck(g,w,h,n,cols,a,r=[1,3]){ const R=rnd(n*7+w); for(let i=0;i<n;i++){ g.globalAlpha=a*R(); g.fillStyle=cols[Math.floor(R()*cols.length)]; const s=r[0]+R()*(r[1]-r[0]); g.fillRect(R()*w,R()*h,s,s);} g.globalAlpha=1; }
const shade = (hex,f)=>{ const c=new THREE.Color(hex); c.offsetHSL(0,0,f); return '#'+c.getHexString(); };

const T = {};
/* 紅磚牆：一張 3.84 × 3.9 公尺的砌磚面，英式砌法（一皮順磚、一皮丁磚），磚長 24、高 6.5 公分（含灰縫）。
   每塊磚的燒色、斑點、缺角都不同，灰縫凹進去（BRICK_N 是凹凸）。牆上怎麼鋪由 layBricks() 統一算，不看各片自己的 repeat */
const BRICK={W:3.84,H:3.9,half:.12,rows:60};
let BRICK_N=null;
T.brick = ctex(...(QUALITY.mode==='light'||POCKET?[1024,1024]:[2048,2048]),(g,w,h)=>{
  const R=rnd(11), N=256, grain=()=>{ const a=new Float32Array(N*N); for(let i=0;i<a.length;i++) a[i]=R(); return a; }, A=grain(), B=grain();
  const nz=(a,x,y)=>{ const x0=Math.floor(x), y0=Math.floor(y), fx=x-x0, fy=y-y0, i=x0&255, k=(x0+1)&255, r=(y0&255)*N, q=((y0+1)&255)*N; return (a[r+i]*(1-fx)+a[r+k]*fx)*(1-fy)+(a[q+i]*(1-fx)+a[q+k]*fx)*fy; };   // 週期 256 格，接縫對得上
  const tone=['#b8654a','#ae5c43','#bf6d50','#a55a45','#c47659','#b26850','#9c5341'].map(c=>{ const n=parseInt(c.slice(1),16); return [n>>16,n>>8&255,n&255]; }), rows=[];
  for(let r=0;r<BRICK.rows;r++){ const n=r%2?32:16; rows.push(Array.from({length:n},()=>{ const t=tone[Math.floor(R()*tone.length)], l=.93+R()*.14; return {c:t.map(v=>v*l),lift:.75+R()*.25,burn:R()<.1?(R()<.5?-1:1):0,dx:(R()-.5)*1.6,dy:(R()-.5)*1.2,p:R()*200}; })); }
  const img=g.createImageData(w,h), D=img.data, Z=new Float32Array(w*h), mmX=BRICK.W*1000/w, mmY=BRICK.H*1000/h, rh=65, sm=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
  for(let y=0;y<h;y++){ const Y=(h-y-.5)*mmY, r=Math.min(BRICK.rows-1,Math.floor(Y/rh)), y0=Y-r*rh, len=r%2?120:240, off=r%2?60:0;
    for(let x=0;x<w;x++){ const X=(x+.5)*mmX+off, c=Math.floor(X/len), b=rows[r][c%rows[r].length], x0=X-c*len, u=x/w*256, v=y/h*256, i=y*w+x;
      const f=nz(A,u*4,v*4), m=nz(B,u*.5,v*.5), k=nz(B,u*1.5+b.p,v*3), e=Math.min(x0-b.dx,len-x0+b.dx,y0-b.dy,rh-y0+b.dy)-4.4-(nz(A,u*2,v*2)-.5)*3.4;
      const s=sm(e/2.6), pit=A[((y*3&255)*N+(x*5+y&255))]>.985?1:0, wear=.94+.12*nz(A,u/32,v/32);   // wear：整片牆淡淡的深淺，像雨水和日曬
      let q=(.86+.17*f+.13*k)*wear*(1-.28*pit); if(b.burn){ const t=b.burn>0?x0/len:1-x0/len; q*=1-.34*sm((t-.35)/.65); } q*=.86+.14*sm(e/9);
      const j=(.74+.3*f)*(.9+.2*m)*wear*(e>-3?.86:1), o=i*4;
      D[o]=b.c[0]*q*s+176*j*(1-s); D[o+1]=b.c[1]*q*s+156*j*(1-s); D[o+2]=b.c[2]*q*s+134*j*(1-s); D[o+3]=255;
      Z[i]=s*(b.lift+.12*sm(e/8))+.16*f+.1*k*s-.35*pit*s; } }
  g.putImageData(img,0,0);
  BRICK_N=ctex(w,h,(g2)=>{ const im=g2.createImageData(w,h), E=im.data; for(let y=0;y<h;y++){ const up=(y+h-1)%h*w, dn=(y+1)%h*w, ro=y*w; for(let x=0;x<w;x++){ const nx=(Z[ro+(x+w-1)%w]-Z[ro+(x+1)%w])*.9, ny=(Z[dn+x]-Z[up+x])*.9, l=1/Math.sqrt(nx*nx+ny*ny+1), o=(ro+x)*4; E[o]=(nx*l*.5+.5)*255; E[o+1]=(ny*l*.5+.5)*255; E[o+2]=(l*.5+.5)*255; E[o+3]=255; } } g2.putImageData(im,0,0); },{color:false});
});
T.white = ctex(512,512,(g,w,h)=>{ g.fillStyle='#e8e2d4'; g.fillRect(0,0,w,h); const R=rnd(5);
  for(let i=0;i<60;i++){ const x=R()*w,y=R()*h,r=20+R()*90; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(150,135,110,.08)'); gr.addColorStop(1,'rgba(150,135,110,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r);} speck(g,w,h,1500,['#b9ae98','#fffaf0'],.25); });
T.tile = ctex(512,512,(g,w,h)=>{ g.fillStyle='#7c3a2b'; g.fillRect(0,0,w,h); const R=rnd(3);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){ g.fillStyle=shade('#b05a40',(R()-.5)*.1); g.fillRect(i*256+4,j*256+4,248,248);
    for(let k=0;k<14;k++){ const x=i*256+10+R()*236,y=j*256+10+R()*236,r=10+R()*50; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,`rgba(${R()<.5?'90,40,28':'210,140,110'},.18)`); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r);} }
  speck(g,w,h,3000,['#5c2a1f','#d79a7c'],.3); });
T.yard = ctex(512,512,(g,w,h)=>{ g.fillStyle='#8a4a38'; g.fillRect(0,0,w,h); const R=rnd(9);
  for(let r=0;r<8;r++)for(let c=0;c<4;c++){ const off=(r%2)*64; g.fillStyle=shade('#a75a42',(R()-.5)*.14); g.fillRect(c*128+off+3-((c*128+off)>=w?w:0),r*64+3,122,58);}
  speck(g,w,h,3500,['#4e261c','#c98a70','#6b6b55'],.35); });
T.wood = ctex(256,512,(g,w,h)=>{ g.fillStyle='#5a3825'; g.fillRect(0,0,w,h); const R=rnd(21);
  for(let i=0;i<90;i++){ g.strokeStyle=`rgba(${R()<.5?'30,16,8':'120,80,50'},${.1+R()*.2})`; g.lineWidth=1+R()*2; g.beginPath(); let x=R()*w; g.moveTo(x,0); for(let y=0;y<=h;y+=32){ x+=(R()-.5)*3; g.lineTo(x,y);} g.stroke(); } });
T.woodDark = ctex(256,512,(g,w,h)=>{ g.fillStyle='#3a2418'; g.fillRect(0,0,w,h); const R=rnd(23);
  for(let i=0;i<80;i++){ g.strokeStyle=`rgba(${R()<.5?'12,6,3':'90,60,40'},${.12+R()*.2})`; g.lineWidth=1+R()*2; g.beginPath(); let x=R()*w; g.moveTo(x,0); for(let y=0;y<=h;y+=32){ x+=(R()-.5)*3; g.lineTo(x,y);} g.stroke(); } });
T.doorWood = ctex(512,1024,(g,w,h)=>{ const R=rnd(57), P=4, pw=w/P;
  for(let p=0;p<P;p++){ g.fillStyle=shade('#6c4a30',(R()-.5)*.1); g.fillRect(p*pw,0,pw,h);
    for(let i=0;i<34;i++){ g.strokeStyle=`rgba(${R()<.55?'40,22,10':'150,110,75'},${.14+R()*.24})`; g.lineWidth=.8+R()*1.8; g.beginPath(); let x=p*pw+R()*pw; g.moveTo(x,0); for(let y=0;y<=h;y+=24){ x+=(R()-.5)*2.4; x=Math.max(p*pw+2,Math.min((p+1)*pw-2,x)); g.lineTo(x,y);} g.stroke(); }
    for(let k=0;k<2;k++){ const kx=p*pw+pw*(.25+R()*.5), ky=R()*h; for(let r=3;r<16;r+=3){ g.strokeStyle=`rgba(45,26,12,${.4-r*.015})`; g.lineWidth=1.2; g.beginPath(); g.ellipse(kx,ky,r*.55,r*1.6,0,0,Math.PI*2); g.stroke(); } }
    g.fillStyle='rgba(45,26,14,.75)'; g.fillRect(p*pw,0,2,h); }
  speck(g,w,h,900,['#3a2414','#9a7a58'],.18); });
// 觀音山石 / granite: cool pale grey, fine dark and light grains, a few pits; the same picture drives the bump map
function graniteDraw(g,w,h){ g.fillStyle='#d9d8d4'; g.fillRect(0,0,w,h); const R=rnd(91);
  for(let i=0;i<7000;i++){ const v=R(); g.fillStyle=v<.45?'rgba(90,90,92,.55)':v<.8?'rgba(140,138,134,.5)':v<.95?'rgba(245,244,240,.7)':'rgba(30,30,32,.7)'; const s=.6+R()*1.8; g.fillRect(R()*w,R()*h,s,s); }
  for(let i=0;i<60;i++){ g.fillStyle=`rgba(70,70,72,${.15+R()*.25})`; g.beginPath(); g.arc(R()*w,R()*h,1+R()*2.2,0,Math.PI*2); g.fill(); }
  for(let i=0;i<14;i++){ g.strokeStyle=`rgba(120,118,112,${.08+R()*.1})`; g.lineWidth=6+R()*14; g.beginPath(); g.moveTo(R()*w,R()*h); g.lineTo(R()*w,R()*h); g.stroke(); } }
T.granite=ctex(256,256,graniteDraw); T.graniteBump=ctex(256,256,graniteDraw,{color:false});
// wood with a straight vertical grain: fine lines, slow colour drift, a few flecks; bump from the same lines
function grainDraw(base,dark,light,seed,{planks=1,wear=false,lines=150}={}){ return (g,w,h)=>{ const R=rnd(seed), pw=w/planks;
  g.fillStyle=base; g.fillRect(0,0,w,h);
  for(let p=0;p<planks;p++){ g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,230,200'},${R()*.06})`; g.fillRect(p*pw,0,pw,h);
    for(let i=0;i<lines/planks;i++){ g.strokeStyle=R()<.6?`rgba(${dark},${.1+R()*.25})`:`rgba(${light},${.06+R()*.14})`; g.lineWidth=.5+R()*1.4; g.beginPath(); let x=p*pw+R()*pw; g.moveTo(x,0);
      for(let y=0;y<=h;y+=16){ x+=(R()-.5)*1.2; x=Math.max(p*pw+1,Math.min((p+1)*pw-1,x)); g.lineTo(x,y); } g.stroke(); }
    if(planks>1){ g.fillStyle=`rgba(${dark},.85)`; g.fillRect(p*pw,0,1.5,h); } }
  if(wear){ // worn edges: the lacquer rubbed thin along the borders and round the middle where hands push
    for(let i=0;i<260;i++){ const side=R(), d=Math.pow(R(),3)*.05, x=side<.25?d*w:side<.5?w-d*w:R()*w, y=side>=.5&&side<.75?d*h:side>=.75?h-d*h:R()*h;
      g.fillStyle=`rgba(${R()<.6?'120,72,40':'60,30,18'},${.15+R()*.35})`; g.beginPath(); g.ellipse(x,y,1+R()*4,2+R()*9,0,0,Math.PI*2); g.fill(); }
    for(let i=0;i<40;i++){ g.fillStyle=`rgba(130,80,46,${.05+R()*.12})`; g.beginPath(); g.ellipse(w*(.2+R()*.6),h*(.45+R()*.12),2+R()*8,3+R()*10,0,0,Math.PI*2); g.fill(); } } }; }
const DOOR_DRAW=grainDraw('#7a2021','40,8,8','160,70,60',63,{planks:4,wear:true,lines:220});
T.doorRed=ctex(256,1024,DOOR_DRAW); T.doorRedBump=ctex(256,1024,grainDraw('#808080','0,0,0','255,255,255',63,{planks:4,wear:true,lines:220}),{color:false});
T.cypress=ctex(256,512,grainDraw('#5c3a21','30,16,6','140,96,60',71,{lines:140})); T.cypressBump=ctex(256,512,grainDraw('#808080','0,0,0','255,255,255',71,{lines:140}),{color:false});
T.cypressDark=ctex(256,512,grainDraw('#4e2f1a','24,12,4','120,80,48',73,{lines:140}));
T.boards = ctex(512,512,(g,w,h)=>{ const R=rnd(31); for(let i=0;i<8;i++){ g.fillStyle=shade('#4a2f1f',(R()-.5)*.08); g.fillRect(0,i*64,w,62); g.fillStyle='#24160d'; g.fillRect(0,i*64+62,w,2);} speck(g,w,h,1200,['#1b0f08','#6e4a33'],.3); });
T.roof = ctex(512,512,(g,w,h)=>{
  const random=rnd(41);
  for(let row=0;row<8;row++){
    for(let col=0;col<8;col++){
      const x=col*64,y=row*64;
      const clay=shade('#ab6b50',(random()-.5)*.19);
      const light=g.createLinearGradient(x,0,x+64,0);
      light.addColorStop(0,'#67463a'); light.addColorStop(.17,clay);
      light.addColorStop(.45,shade(clay,.12)); light.addColorStop(.68,clay);
      light.addColorStop(1,'#634337');
      g.fillStyle=light; g.fillRect(x,y,64,64);
      g.fillStyle='rgba(53,31,25,.24)'; g.fillRect(x,y+61,64,3);
    }
  }
  speck(g,w,h,6500,['#503e36','#d19977','#82786c'],.24,[1,5]);
});
T.rattan = ctex(256,256,(g,w,h)=>{ g.fillStyle='#b8925a'; g.fillRect(0,0,w,h); for(let i=0;i<w;i+=8){ g.fillStyle=i%16?'#a07a44':'#cfa86e'; g.fillRect(i,0,4,h); g.fillRect(0,i,w,3);} });
function texRep(t,rx,ry){ const c=t.clone(); c.needsUpdate=true; c.repeat.set(rx,ry); return c; }
function std(t,rx=1,ry=1,o={}){ return new THREE.MeshStandardMaterial(Object.assign({map:texRep(t,rx,ry),roughness:.92,metalness:0},o)); }
const M = {
  wood: new THREE.MeshStandardMaterial({map:T.wood,roughness:.7}),
  woodDark: new THREE.MeshStandardMaterial({map:T.woodDark,roughness:.6}),
  lacquer: new THREE.MeshStandardMaterial({color:0x2a1c16,roughness:.35}),
  red: new THREE.MeshStandardMaterial({color:0x9a2a24,roughness:.5,emissive:0x5a0a06,emissiveIntensity:NIGHT?1.4:.5}),
  paper: new THREE.MeshStandardMaterial({color:0xf3eddc,roughness:.95}),
  cloth: new THREE.MeshStandardMaterial({color:0x2c3e55,roughness:.95}),
  ink: new THREE.MeshStandardMaterial({color:0x1d1d1f,roughness:.4}),
  rattan: new THREE.MeshStandardMaterial({map:T.rattan,roughness:.8}),
  celadon: new THREE.MeshStandardMaterial({color:0x9fb8a6,roughness:.25}),
  leaf: new THREE.MeshStandardMaterial({color:0x4d6a3a,roughness:.9,flatShading:true}),
  bark: new THREE.MeshStandardMaterial({color:0x4a3a2c,roughness:1}),
};

/* ---------------- helpers ---------------- */
const pickables = [];
function box(w,h,d,mat,x,y,z,parent=scene,pick=null){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); parent.add(m); if(pick){ m.userData=pick; pickables.push(m);} return m; }
function textCanvas(w,h,draw){ const t=new THREE.CanvasTexture(drawnOn(w,h,draw,512)); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI; return t; }
function vtext(g,str,x,y,fs,maxY,step=1.08){ g.textAlign='center'; g.textBaseline='top'; for(const ch of str){ if(y+fs>maxY) break; if(/[ー─—\-–]/.test(ch)){ g.save(); g.translate(x,y+fs/2); g.rotate(Math.PI/2); g.textBaseline='middle'; g.fillText(ch,0,0); g.restore(); } else if(/[（(〈《「『【]/.test(ch)||/[）)〉》」』】]/.test(ch)){ g.save(); g.translate(x,y+fs/2); g.rotate(Math.PI/2); g.textBaseline='middle'; g.fillText(ch,0,0); g.restore(); } else g.fillText(ch,x,y); y+=fs*step; } return y; }
const F = (w,s)=>`${w} ${s}px "Noto Serif TC","Songti TC",serif`;

await __step('cloth');
/* ---------------- architecture ---------------- */
// Room: x -8..8, z -4..4, with the courtyard to the south (+z).
const roomWidthScale=.92;
const mainHall=new THREE.Group();
mainHall.scale.x=roomWidthScale;
scene.add(mainHall);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16,8), std(T.tile,20,10)); floor.rotation.x=-Math.PI/2; floor.userData={type:'floor'}; mainHall.add(floor); pickables.push(floor);
const yard = new THREE.Mesh(new THREE.PlaneGeometry(24,11), std(T.yard,12,5.5)); yard.rotation.x=-Math.PI/2; yard.position.set(0,-0.02,9.8); yard.userData={type:'floor'}; scene.add(yard); pickables.push(yard);
const BLOCK={type:'block'};
const stone = new THREE.MeshStandardMaterial({map:T.granite,bumpMap:T.graniteBump,bumpScale:1.2,color:0xa8a6a1,roughness:.85,metalness:0});
const trim = new THREE.MeshStandardMaterial({color:0xd8cfba,roughness:.88});
// 門框、窗框（全宅紅磚牆上的大門與方窗）
// 洗石子：灰褐水泥底露出 4–9 公釐的小石粒（米、灰、赭、墨混雜），石粒凸、水泥凹，另有淡淡的雨痕與陳年的髒；一張圖鋪 0.5 公尺，四邊相接
function washedStoneDraw(bump){ return (g,w,h)=>{ g.fillStyle=bump?'#5a5a5a':'#8a8171'; g.fillRect(0,0,w,h); const R=rnd(57), n=78, c=w/n;
  const C=['#a89c86','#978b77','#b6ab96','#857b6b','#8f7a5e','#7a7369','#5b554d','#a08c70','#c4bba8','#3f3b37'];
  const wrap=(x,y,r,f)=>{ for(const dx of [-w,0,w]) for(const dy of [-h,0,h]) if(x+dx>-r&&x+dx<w+r&&y+dy>-r&&y+dy<h+r) f(x+dx,y+dy); };
  for(let a=0;a<n;a++) for(let b=0;b<n;b++){ const x=(a+(b%2)*.5+.5+(R()-.5)*.7)*c, y=(b+.5+(R()-.5)*.7)*c, r=c*(.3+R()*.28), e=.62+R()*.38, t=R()*Math.PI, k=R(), v=R(), col=C[Math.floor(Math.pow(k,1.45)*C.length)];
    if(v<.05) continue;
    wrap(x,y,c,(X,Y)=>{ if(bump){ const q=g.createRadialGradient(X,Y,0,X,Y,r); q.addColorStop(0,'#e0e0e0'); q.addColorStop(.6,'#c0c0c0'); q.addColorStop(1,'#606060'); g.fillStyle=q; }
      else { g.fillStyle='rgba(60,53,44,.38)'; g.beginPath(); g.ellipse(X+.8,Y+1.1,r*1.06,r*e*1.06,t,0,Math.PI*2); g.fill(); g.fillStyle=shade(col,.06+(v-.5)*.1); }
      g.beginPath(); g.ellipse(X,Y,r,r*e,t,0,Math.PI*2); g.fill(); }); }
  if(bump) return;
  for(let i=0;i<34;i++){ const x=R()*w,y=R()*h,r=w*(.08+R()*.16),dk=R()<.65; wrap(x,y,r,(X,Y)=>{ const q=g.createRadialGradient(X,Y,0,X,Y,r); q.addColorStop(0,dk?'rgba(58,50,40,.09)':'rgba(190,178,154,.1)'); q.addColorStop(1,dk?'rgba(44,38,30,0)':'rgba(190,178,154,0)'); g.fillStyle=q; g.fillRect(X-r,Y-r,2*r,2*r); }); } }; }
const frameM=new THREE.MeshStandardMaterial({map:ctex(1024,1024,washedStoneDraw(false)),bumpMap:ctex(1024,1024,washedStoneDraw(true),{color:false}),bumpScale:.9,roughness:.96});
let frameSeed=0;
function frameUV(geo,axis){   // 貼圖照實際尺寸鋪，不隨框長拉伸；axis：框的長向（0 x、1 y、2 z）
  const P=geo.attributes.position, N=geo.attributes.normal, U=geo.attributes.uv, A=[.5,.5], off=(frameSeed=(frameSeed+.37)%1);
  for(let i=0;i<P.count;i++){ const p=[P.getX(i),P.getY(i),P.getZ(i)], n=[N.getX(i),N.getY(i),N.getZ(i)].map(Math.abs);
    const rest=[0,1,2].filter(k=>k!==axis), endGrain=n[axis]>.8, across=n[rest[0]]>n[rest[1]]?rest[1]:rest[0];
    U.setXY(i,p[endGrain?rest[0]:across]/A[0]+off,p[endGrain?rest[1]:axis]/A[1]+off*1.7); }
  U.needsUpdate=true; return geo; }
function frameBar(w,h,d,x,y,z,parent){ const m=box(w,h,d,frameM,x,y,z,parent), s=[w,h,d]; frameUV(m.geometry,s.indexOf(Math.max(...s))); return m; }
const timber = new THREE.MeshStandardMaterial({color:0x583f34,roughness:.8});
const stonePaving = ctex(512,512,(g,w,h)=>{
  g.fillStyle='#77746e'; g.fillRect(0,0,w,h);
  const random=rnd(37);
  for(let row=0;row<4;row++){
    for(let x=-256;x<w;x+=256){
      g.fillStyle=shade('#a5a096',(random()-.5)*.12);
      g.fillRect(x+row%2*128+3,row*128+3,250,122);
    }
  }
  speck(g,w,h,2300,['#655b50','#e4d9c3'],.23);
});
/* 石磚地：一張 2.4 公尺見方的圖裡有 32 塊不同的石磚（各長 60、寬 30 公分）。花崗石的麻點、手鑿的坑、磨圓的邊角，每塊高低斜度差一點點，縫裡是泥沙和青苔。
   地面照常做成一片平面、材質用 stoneFloorM；進門前 laySlabs() 依世界座標換成一塊塊石磚，每塊隨機挑一種、隨機轉向，所以看不出重複，相鄰的幾片也對得上縫 */
let SLAB_N=null;
const SLAB=ctex(...(QUALITY.mode==='light'||POCKET?[1024,1024]:[2048,2048]),(g,w,h)=>{
  const R=rnd(53), N=256, grain=()=>{ const a=new Float32Array(N*N); for(let i=0;i<a.length;i++) a[i]=R(); return a; }, A=grain(), B=grain();
  const nz=(a,x,y)=>{ const x0=Math.floor(x), y0=Math.floor(y), fx=x-x0, fy=y-y0, i=x0&255, k=(x0+1)&255, r=(y0&255)*N, q=((y0+1)&255)*N; return (a[r+i]*(1-fx)+a[r+k]*fx)*(1-fy)+(a[q+i]*(1-fx)+a[q+k]*fx)*fy; };
  const tone=['#a39a8c','#9a9184','#aba294','#91897d','#a0968a','#a69d90','#968e82'].map(c=>{ const n=parseInt(c.slice(1),16); return [n>>16,n>>8&255,n&255]; });
  const S=Array.from({length:32},(_,i)=>({l:.88+R()*.24,c:tone[i%7],tx:(R()-.5)*.09,ty:(R()-.5)*.09,px:R()*200,py:R()*200,w:-1+R()*3,m:R()}));
  const img=g.createImageData(w,h), D=img.data, Z=new Float32Array(w*h), T=new Uint8Array(w*h), mm=2400/w, sm=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const X=(x+.5)*mm, Y=(y+.5)*mm, cx=Math.floor(X/600), cy=Math.floor(Y/300), k=cy*4+cx, b=S[k], lx=X-cx*600, ly=Y-cy*300, i=y*w+x, u=lx+b.px*13, v=ly+b.py*13;
    const n60=nz(A,u/60,v/60), n14=nz(B,u/14,v/14), n5=nz(A,u/5+31,v/5), n2=A[((y*7+(x>>8))&255)*N+(x*3+y&255)], n150=nz(B,u/150,v/150);
    const qx=Math.max(0,Math.abs(lx-300)-282), qy=Math.max(0,Math.abs(ly-150)-132), e=(qx&&qy?18-Math.hypot(qx,qy):18-Math.max(qx,qy)+Math.max(0,Math.min(282-Math.abs(lx-300),132-Math.abs(ly-150))))-5.5+b.w*-.6-(n14-.5)*4-(n60-.5)*7;   // 到石磚邊的距離（公釐），角是圓的
    const s=sm(e/3+.5), round=sm(e/16), speck=n2>.93?1.2:n2<.1?.7:n2<.3?.9:1, dim=sm((n14*.65+n5*.35-.3)/.4);
    const q=b.l*(.83+.12*n150+.1*n60)*(.9+.1*dim+.07*(n5-.5))*speck*(.8+.2*sm(e/26+n60*.35)), moss=sm((n60*.5+b.m*.6-.52)/.3), j=.62+.42*n5, o=i*4;
    D[o]=b.c[0]*q*s+(112-22*moss)*j*(1-s); D[o+1]=b.c[1]*q*s+(101-7*moss)*j*(1-s); D[o+2]=b.c[2]*q*s+(84-26*moss)*j*(1-s); D[o+3]=255;
    Z[i]=round*2.2+s*(.8*dim+.35*n5+.5*n150)+.2*n5; T[i]=k; }
  g.putImageData(img,0,0);
  SLAB_N=ctex(w,h,(g2)=>{ const im=g2.createImageData(w,h), E=im.data, f=1.17/mm; for(let y=0;y<h;y++){ const up=(y+h-1)%h*w, dn=(y+1)%h*w, ro=y*w; for(let x=0;x<w;x++){ const b=S[T[ro+x]], nx=(Z[ro+(x+w-1)%w]-Z[ro+(x+1)%w])*.8*f+b.tx, ny=(Z[dn+x]-Z[up+x])*.8*f+b.ty, l=1/Math.sqrt(nx*nx+ny*ny+1), o=(ro+x)*4; E[o]=(nx*l*.5+.5)*255; E[o+1]=(ny*l*.5+.5)*255; E[o+2]=(l*.5+.5)*255; E[o+3]=255; } } g2.putImageData(im,0,0); },{color:false});
});
const stoneFloorM=new THREE.MeshStandardMaterial({map:SLAB,normalMap:SLAB_N,normalScale:new THREE.Vector2(.9,.9),roughness:.9});
function laySlabs(){ const C=.3, L=[], b=new THREE.Box3(), p=new THREE.Vector3(); scene.updateMatrixWorld(true);
  scene.traverse(o=>{ if(o.isMesh&&o.material.map&&o.material.map.source===SLAB.source){ b.setFromObject(o); L.push({o,x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y:b.max.y}); } });
  const pick=(r,c)=>{ let h=Math.imul(r+991,374761393)+Math.imul(c+577,668265263)|0; h=Math.imul(h^h>>>13,1274126177); return (h^h>>>16)>>>0; }, cuts=(a,z)=>{ const v=[a]; for(let i=Math.floor(a/C)+1;i*C<z-1e-4;i++) if(i*C>a+1e-4) v.push(i*C); v.push(z); return v; };
  for(const m of L){ let y=m.y; if(m.o.userData.sill&&L.some(q=>q!==m&&!q.o.userData.sill&&m.x0>q.x0-.4&&m.x1<q.x1+.4&&m.z0>q.z0-.4&&m.z1<q.z1+.4)) y=-.005;   // 門口那片貼到埕面上，縫接得起來
    const P=[], U=[], N=[], I=[], X=cuts(m.x0,m.x1), Z=cuts(m.z0,m.z1), inv=m.o.matrixWorld.clone().invert(), nor=new THREE.Vector3(0,1,0).transformDirection(inv);
    for(let i=0;i+1<X.length;i++) for(let j=0;j+1<Z.length;j++){ const r=Math.floor((X[i]+X[i+1])/2/C), c=Math.floor((Z[j]+Z[j+1])/2/C)+(r&1), k=pick(r,c>>1), a=k%32, fu=k>>8&1, fv=k>>9&1, n=P.length/3;
      for(const [x,z] of [[X[i],Z[j]],[X[i],Z[j+1]],[X[i+1],Z[j+1]],[X[i+1],Z[j]]]){ p.set(x,y,z).applyMatrix4(inv); P.push(p.x,p.y,p.z); N.push(nor.x,nor.y,nor.z); let u=((c&1)+z/C-(c-(r&1)))/2, v=x/C-r; if(fu) u=1-u; if(fv) v=1-v; U.push((a%4+u)/4,1-((a>>2)+v)/8); }
      I.push(n,n+1,n+2,n,n+2,n+3); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); m.o.geometry=g; } }
const court = new THREE.Mesh(new THREE.PlaneGeometry(19.5,10.8),stoneFloorM);
court.rotation.x=-Math.PI/2;
court.position.set(0,-.01,9.82);
court.userData={type:'floor'};
scene.add(court);
pickables.push(court);

/* 彩繪泥塑：脊堵、水車堵用同一張帶子（瓷青、鈷藍、赭黃、朱紅，底是石灰白），山牆的鵝頭墜另畫一張。只有三座廳有帶子，廂房只有鵝頭墜 */
const PCOL={jade:'#8ba39a',blue:'#74889a',ochre:'#bfa070',red:'#a9674f',leaf:'#8f9c7c',lime:'#dbd1bd',line:'#a5917a'};
function flower(g,x,y,r,c){ for(let k=0;k<8;k++){ const a=k*Math.PI/4; g.fillStyle=shade(c,k%2?.05:-.02); g.beginPath(); g.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.5,r*.34,a,0,Math.PI*2); g.fill(); } g.fillStyle=PCOL.ochre; g.beginPath(); g.arc(x,y,r*.3,0,Math.PI*2); g.fill(); }
const panelM=new THREE.MeshStandardMaterial({roughness:.75,map:ctex(1536,128,(g,w,h)=>{ g.fillStyle=PCOL.lime; g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){ const x=i*w/4, W=w/4, c=[PCOL.red,PCOL.blue,PCOL.ochre,PCOL.red][i];
    g.fillStyle=PCOL.jade; g.fillRect(x+6,10,W*.72,h-20); g.fillStyle=PCOL.lime; g.fillRect(x+16,20,W*.72-20,h-40);
    const cx=x+6+W*.36, cy=h/2; g.strokeStyle=PCOL.leaf; g.lineWidth=5; g.beginPath(); g.moveTo(x+34,cy+12); g.bezierCurveTo(cx-60,cy-34,cx-30,cy+34,cx,cy); g.bezierCurveTo(cx+30,cy-34,cx+60,cy+34,x+W*.72-24,cy-12); g.stroke();
    g.fillStyle=PCOL.leaf; for(const [dx,dy,a] of [[-84,-12,.6],[-52,16,-.5],[52,-16,-.5],[84,12,.6]]){ g.beginPath(); g.ellipse(cx+dx,cy+dy,17,7,a,0,Math.PI*2); g.fill(); }
    flower(g,cx,cy,30,c); flower(g,cx-112,cy+6,14,c); flower(g,cx+112,cy-6,14,c);
    const a=x+W*.75+10, b=x+W-6; g.fillStyle=PCOL.blue; g.fillRect(a,10,b-a,h-20); g.strokeStyle=PCOL.lime; g.lineWidth=5; for(const k of [0,1]) g.strokeRect(a+12+k*12,22+k*12,b-a-24-k*24,h-44-k*24); }
  g.fillStyle=PCOL.line; g.fillRect(0,0,w,5); g.fillRect(0,h-5,w,5); })});
// 鵝頭墜：山牆尖下的泥塑，如意雲頭托著一朵花，兩邊卷草
const pendantM=new THREE.MeshStandardMaterial({roughness:.8,transparent:true,alphaTest:.4,side:THREE.DoubleSide,map:ctex(512,512,(g,w,h)=>{ g.clearRect(0,0,w,h); g.lineCap='round';
  const S=(c,l,f)=>{ for(const m of [1,-1]){ g.save(); g.translate(w/2,0); g.scale(m,1); g.strokeStyle=c; g.lineWidth=l; g.beginPath(); f(); g.stroke(); g.restore(); } };
  const vine=()=>{ g.moveTo(0,120); g.bezierCurveTo(90,60,190,120,225,205); g.bezierCurveTo(240,260,170,270,165,220); }, curl=()=>{ g.moveTo(0,380); g.bezierCurveTo(100,400,150,320,110,270); g.bezierCurveTo(80,240,50,280,80,300); }, tail=()=>{ g.moveTo(0,370); g.lineTo(0,480); };
  for(const f of [vine,curl,tail]){ S('#47677c',40,f); S(PCOL.lime,24,f); S('#6f97a0',14,f); }
  g.fillStyle='#47677c'; g.beginPath(); g.arc(w/2,220,98,0,Math.PI*2); g.fill(); g.fillStyle=PCOL.lime; g.beginPath(); g.arc(w/2,220,84,0,Math.PI*2); g.fill(); flower(g,w/2,220,66,'#a9563f'); })});
const ridgeFootM=new THREE.MeshStandardMaterial({color:0x9c5a42,roughness:.86,side:THREE.DoubleSide});
const limeM=new THREE.MeshStandardMaterial({color:0xd6cdba,roughness:.9,side:THREE.DoubleSide});
/* 脊的線腳：同一個斷面沿著路徑掃過去。F 是一串 {p 頂面中線, n 往上, b 往旁, h 高, w 半寬}，prof 是斷面 [往旁 -1～1, 往下 0～1]，
   順著走向是圓滑的、線腳的稜角是利的，兩端封口。三層：腳下一皮紅磚、縮進去的白灰脊身、挑出來的蓋頂，頂面收成一道尖稜 */
const RIDGE_PROF={foot:[[-1,.80],[-1,1],[1,1],[1,.80]],
  body:[[-.70,.24],[-.70,.82],[.70,.82],[.70,.24]],
  cap:[[-.86,.17],[0,-.06],[.86,.17],[1,.17],[1,.23],[.70,.30],[-.70,.30],[-1,.23],[-1,.17]].reverse()};
function sweepRidge(parent,F,mats,sx=1){ for(const k of ['foot','body','cap']){ const prof=RIDGE_PROF[k], n=prof.length, P=[],U=[],I=[]; let len=0;
    const at=(f,q)=>[(f.p.x+f.b.x*q[0]*f.w-f.n.x*q[1]*f.h)/sx,f.p.y+f.b.y*q[0]*f.w-f.n.y*q[1]*f.h,f.p.z+f.b.z*q[0]*f.w-f.n.z*q[1]*f.h];
    const run=F.map((f,i)=>i?len+=f.p.distanceTo(F[i-1].p):0);
    for(let e=0;e<n;e++){ const a=prof[e], b=prof[(e+1)%n], o=P.length/3;
      F.forEach((f,i)=>{ P.push(...at(f,a),...at(f,b)); U.push(run[i]/1.6,1-a[1],run[i]/1.6,1-b[1]); if(i<F.length-1){ const A=o+2*i; I.push(A,A+1,A+2,A+1,A+3,A+2); } }); }
    for(const f of [F[0],F[F.length-1]]){ const o=P.length/3; prof.forEach(q=>{ P.push(...at(f,q)); U.push(0,0); }); for(let i=1;i<n-1;i++) I.push(o,o+i,o+i+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
    parent.add(new THREE.Mesh(g,mats[k])); } }
// opts.main: a long range or hall with deep eaves; opts.tails: 燕尾; opts.gable: a flush white gable wall (the wings); opts.sx: the hall's own x scale, so the tails keep their shape; opts.free: ends (1/-1) with no hall beside them
const GABLE_OUT=.33;   // 廂房側面的屋簷挑出白山牆多少（廂房自己的座標，實際約 30 公分）
function tiledRoof(parent,width,halfDepth,eave,rise,tip,{main:mainRoof=false,tails=false,gable=false,sx=1,free=[]}={}){
  const roof = std(T.roof,width/1.24,halfDepth/2.1);
  const underside = std(T.boards,width/2.2,halfDepth/2,{side:THREE.BackSide});
  const across=64, down=16;
  const height=(u,v)=>eave+rise*(1-v)**1.26+
    tip*(mainRoof ? Math.abs(u)**3*(1-v)**2 : Math.abs(u)**8*(1-.78*v))+
    (mainRoof ? .29*Math.abs(u)**10*v**3 : 0);
  const point=(u,v,side,lift=0)=>new THREE.Vector3(u*width/2,height(u,v)+lift,side*v*halfDepth);
  function edging(points,radius,material){
    const path=new THREE.CatmullRomCurve3(points);
    parent.add(new THREE.Mesh(new THREE.TubeGeometry(path,40,radius,8,false),material));
  }
  for(const side of [-1,1]){
    const positions=[],uvs=[],indices=[];
    for(let i=0;i<=across;i++){
      for(let j=0;j<=down;j++){
        positions.push(...point(2*i/across-1,j/down,side).toArray());
        uvs.push(i/across,j/down);
        if(i<across&&j<down){
          const a=i*(down+1)+j,b=a+down+1;
          indices.push(...(side===1?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1]));
        }
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const outer = new THREE.Mesh(geometry,roof);
    parent.add(outer);
    const inner = new THREE.Mesh(geometry,underside);
    inner.position.y=-.11;
    parent.add(inner);
  }
  { const a=new THREE.Object3D(); a.userData.roofAnchor={width,halfDepth,eave,rise,tip,main:mainRoof}; parent.add(a); }   // eaves: see buildEaves()
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z), RM={foot:ridgeFootM,body:limeM,cap:limeM}, Lw=width/2*sx;
  // 規帶（垂脊）：順著屋面的弧往下走，到簷口收細、微微翹起。end 是哪一頭，side 是哪一坡
  const rake=(end,side,h,w,inset,lift,stop=.985)=>{ const N=28, c=stop>.9?1:0, y=v=>height(end,v)+lift+c*.13*Math.max(0,(v-.80)/.2)**2, F=[];
    for(let i=0;i<=N;i++){ const v=stop*i/N, d=.01, dy=(y(v+d)-y(v-d+(v<d?d:0)))/((v<d?d:2*d)*halfDepth), l=Math.hypot(1,dy), k=1-c*.45*Math.max(0,(v-.80)/.2)**1.5;
      F.push({p:V3(end*(Lw-inset),y(v)+h*k*.86,side*v*halfDepth),n:V3(0,1/l,-side*dy/l),b:V3(1,0,0),h:h*k,w:w*k}); }
    sweepRidge(parent,F,RM,sx); };
  if(!tails){ const N=24, F=Array.from({length:N+1},(_,i)=>{ const u=2*i/N-1; return {p:V3(u*Lw,height(u,0)+.19,0),n:V3(0,1,0),b:V3(0,0,1),h:.25,w:.12}; }); sweepRidge(parent,F,RM,sx); }
  else {   // 正脊與燕尾：一條弧，中間低、越往外越揚，過了山牆收成兩股細尾
    const H=gable?.34:.44, W=gable?.13:.15, C=gable?.08:.14, S=.07, top=X=>height(X/Lw,0)+H-S+C*(X/Lw)**4, SL=(top(Lw)-top(Lw-.02))/.02;
    const out=gable?1.10:1.40, up=gable?.60:.92, tail=new THREE.CubicBezierCurve(new THREE.Vector2(0,0),new THREE.Vector2(out*.34,out*.34*SL),new THREE.Vector2(out*.68,out*.68*SL+up*.14),new THREE.Vector2(out,up));
    const F=[]; for(let i=-40;i<=40;i++){ const X=Lw*i/40, d=.02, m=i?Math.sign(i)*(top(Math.abs(X))-top(Math.abs(X)-d))/d:0, l=Math.hypot(1,m); F.push({p:V3(X,top(Math.abs(X)),0),n:V3(-m/l,1/l,0),b:V3(0,0,1),h:H,w:W}); }
    sweepRidge(parent,F,RM,sx);
    for(const end of [-1,1]) for(const f of [-1,1]){ const T=Array.from({length:25},(_,k)=>{ const t=k/24, q=tail.getPoint(t), d=tail.getTangent(t), e=Math.max(0,(t-.22)/.78);
        return {p:V3(end*(Lw+q.x),top(Lw)+q.y,f*(gable?.18:.20)*e**1.3),n:V3(-end*d.y,d.x,0),b:V3(0,0,1),h:H*(1-t)**1.15+.025,w:W*(1-t)**.8*(1-.42*Math.min(1,e*3))+.010}; });
      sweepRidge(parent,T,{foot:limeM,body:limeM,cap:limeM},sx); } }
  if(!gable) for(const end of [-1,1]) for(const side of [-1,1]) rake(end,side,tails?.24:.19,tails?.12:.10,tails?.12:.10,-.02);
  if(gable) for(const end of [-1,1]){   // the wings' white gable wall stands under the eave, which reaches out GABLE_OUT past it; the peak is sharp
    const top=z=>height((width/2-GABLE_OUT)/(width/2),Math.min(1,Math.abs(z)/halfDepth))-.10, E0=halfDepth-.04, W0=4.3, n=56, sh=new THREE.Shape();
    sh.moveTo(-E0,top(-E0)-.24); for(let k=0;k<=n;k++){ const z=-E0+2*E0*k/n; sh.lineTo(z,top(z)); }
    sh.lineTo(E0,top(E0)-.24); sh.lineTo(W0,top(W0)-.24); sh.lineTo(W0,3.66); sh.lineTo(-W0,3.66); sh.lineTo(-W0,top(W0)-.24); sh.closePath();
    const m=std(T.white,.3,.3), wall=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false}),m), X=end*(width/2-GABLE_OUT-.02);
    wall.rotation.y=-Math.PI/2; wall.position.x=X+.08; parent.add(wall);
    for(const side of [-1,1]) rake(end,side,.22,.13,.11,-.02,side>0&&!free.includes(end)?.80:.985); }   // 規帶壓在屋簷邊上；靠院子那坡隔壁是廳，走到廳的牆就停，不穿進去
}
const mBrick=(rx,ry)=>std(T.brick,rx,ry), mWhite=(rx,ry)=>std(T.white,rx,ry);
// Roof pitch: steep enough that the tiles and the eaves read from the courtyards, as on a 閩南 大厝.
const RISE=2.7, RK=RISE/1.28;
// back wall
box(16.6,0.9,0.3,mBrick(16,.9),0,0.45,-4.15,mainHall,BLOCK);
box(16.6,2.78,0.3,mWhite(8,1.7),0,2.29,-4.15,mainHall,BLOCK);
// 外圈的牆從外面看都是紅磚：白灰牆外面貼一層磚面（len 長，y0～y1 高，面向 yaw），室內那一面照舊
function brickSkin(len,y0,y1,x,z,yaw,parent=scene){ const m=new THREE.Mesh(new THREE.PlaneGeometry(len,y1-y0),mBrick(len*.78,(y1-y0)*1.05)); m.position.set(x,(y0+y1)/2,z); m.rotation.y=yaw; m.receiveShadow=true; parent.add(m); return m; }
brickSkin(16.6,0,3.68,0,-4.306,Math.PI,mainHall);
// Pale lime plaster over brick, with curved gables under the tile roof.
for(const sx of [-1,1]){
  box(.3,.9,8.6,mBrick(8.6,.9),sx*8.15,.45,0,mainHall,BLOCK);
  box(.3,2.78,8.6,mBrick(6.7,2.9),sx*8.15,2.29,0,mainHall,BLOCK);   // brick, so the inside corners of the courts show no pale strip
}
// Projecting side bays frame the recessed central entrance.
const entryWall=4.15, bayEdge=3.16, facadeTop=3.69;
const stoneCourse=std(stonePaving,4,1,{color:0xa69d90});
/* 砌磚：進門前（optimizeScene 一開始）把全宅的紅磚面和石牆腳依世界座標重新鋪過。同一個平面上連在一起的牆算一整面，從一頭鋪到另一頭，
   磚都一樣大，窗上窗下、門邊、轉角都接得起來；為了讓兩頭剛好收在磚邊，整面最多伸縮不到百分之幾。新加的磚牆照常用 mBrick() 就好，參數不影響磚的大小 */
function layBricks(){
  const wallM=new THREE.MeshStandardMaterial({map:T.brick,normalMap:BRICK_N,normalScale:new THREE.Vector2(.9,.9),roughness:.94}), baseM=new THREE.MeshStandardMaterial({map:stonePaving,color:0xa69d90,roughness:.92});
  const sets=[{is:m=>m===stoneCourse,mat:baseM,W:1.04,H:1.04,half:.26,out:.0025,L:[]},{is:m=>m.map&&m.map.source===T.brick.source,mat:wallM,W:BRICK.W,H:BRICK.H,half:BRICK.half,out:.003,L:[]}];
  scene.updateMatrixWorld(true); scene.traverse(o=>{ if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&o.geometry.attributes.uv) for(const S of sets) if(S.is(o.material)) S.L.push(o); });
  wallM.userData.laid=baseM.userData.laid=true;
  const p=new THREE.Vector3(), n=new THREE.Vector3(), nm=new THREE.Matrix3();
  const stone=[];
  for(const S of sets){ const faces=[], planes=new Map(), runs=[];
    for(const o of S.L){ const G=o.geometry, N4=(G.type==='BoxGeometry'||G.type==='PlaneGeometry')&&G.attributes.position.count%4===0&&G.attributes.position.count<=24?4:3, g=N4===3&&G.index?G.toNonIndexed():G.clone(), P=g.attributes.position, Q=g.attributes.normal, F=[]; nm.getNormalMatrix(o.matrixWorld); let flat=true;
      for(let i=0;i<P.count&&flat;i+=N4){ const t={i,v:[]}; for(let k=0;k<N4;k++){ n.fromBufferAttribute(Q,i+k).applyMatrix3(nm).normalize(); const a=Math.abs(n.x)>.99?0:Math.abs(n.y)>.99?1:Math.abs(n.z)>.99?2:-1; if(a<0||k&&a!==t.a){ flat=false; break; } t.a=a; t.s=Math.sign(n.getComponent(a)); p.fromBufferAttribute(P,i+k).applyMatrix4(o.matrixWorld); t.v.push([a===0?p.z:p.x,a===1?p.z:p.y]); t.d=p.getComponent(a); }
        if(flat) F.push(t); }
      if(!flat){ if(S.mat===wallM){ const m=o.material.map, U=g.attributes.uv, c=new THREE.Vector2(); m.updateMatrix(); for(let i=0;i<U.count;i++){ c.fromBufferAttribute(U,i).applyMatrix3(m.matrix); U.setXY(i,c.x/4,c.y/5); } o.geometry=g; o.material=S.mat; } continue; }   // 圓的東西（灶、井）照原來的貼法，只把磚數換算過來（mBrick 的 1 是 4 塊磚、12 皮）
      // 每片往外長 2 公釐、磚往前凸 3 公釐、石牆腳 2.5 公釐（外圈轉角磚蓋住石頭）：相鄰兩片疊在一起（花紋相同，看不出來），接縫才不會透出後面的白牆
      const bb=new THREE.Box3().setFromBufferAttribute(P).applyMatrix4(o.matrixWorld), mid=bb.getCenter(new THREE.Vector3()), inv=o.matrixWorld.clone().invert();
      for(const t of F) for(let k=0;k<N4;k++){ p.fromBufferAttribute(P,t.i+k).applyMatrix4(o.matrixWorld); for(let a=0;a<3;a++) p.setComponent(a,p.getComponent(a)+(a===t.a?t.s*S.out:Math.sign(p.getComponent(a)-mid.getComponent(a))*.002)); t.v[k]=[t.a===0?p.z:p.x,t.a===1?p.z:p.y]; p.applyMatrix4(inv); P.setXYZ(t.i+k,p.x,p.y,p.z); }
      for(const t of F){ t.uv=g.attributes.uv; t.P=P; t.o3=o; t.inv=inv; t.lo=Math.min(...t.v.map(q=>q[0])); t.hi=Math.max(...t.v.map(q=>q[0])); if(t.a!==1){ const key=t.a+'|'+t.s; if(!planes.has(key)) planes.set(key,[]); planes.get(key).push(t); } faces.push(t); }
      o.geometry=g; o.material=S.mat; }
    // 院子轉角：石牆腳那一面上夾著一小條磚（隔壁牆的端頭），石牆腳的高度以下讓給石頭
    if(S.mat===baseM) stone.push(...faces.filter(t=>t.a!==1)); else for(const t of faces) if(t.a!==1&&t.hi-t.lo<.36) for(const q of stone) if(q.a===t.a&&q.s===t.s&&Math.abs(q.d-t.d)<.02&&q.lo<t.lo+.02&&q.hi>t.hi-.02&&q.hi-q.lo>.5){ t.lift=.78; break; }
    for(const L of planes.values()){ L.sort((a,b)=>a.d-b.d); let from=0; for(let i=1;i<=L.length;i++) if(i===L.length||L[i].d-L[i-1].d>.015){   // 差不到一公分半的算同一面
        const W=L.slice(from,i).sort((a,b)=>a.lo-b.lo); from=i; let run=[], hi=-1e9; const close=()=>{ if(!run.length) return; const lo=run[0].lo, len=hi-lo, k=Math.max(1,Math.round(len/S.half))*S.half/len; runs.push({a:run[0].a,s:run[0].s,d:run[0].d,lo,hi,y0:Math.min(...run.map(t=>Math.min(...t.v.map(q=>q[1])))),y1:Math.max(...run.map(t=>Math.max(...t.v.map(q=>q[1]))))}); for(const t of run){ t.o=lo; t.k=len>.5?k:1; } run=[]; };
        for(const t of W){ if(t.lo>hi+.02){ close(); hi=-1e9; } run.push(t); hi=Math.max(hi,t.hi); } close(); } }
    // 夾在一整面牆中間的牆塊側面往牆裡縮 1.5 公分，不然每個接縫都會露出一條細直線
    for(const q of faces) for(const r of runs){ const top=q.a===1, e=top&&r.a===2?1:0; if(r.a===q.a||(top?q.d<r.y0+.03||q.d>r.y1-.03:q.d<r.lo+.03||q.d>r.hi-.03)) continue;
      for(let k=0;k<q.v.length;k++) if(Math.abs(q.v[k][e]-r.d)<.018&&(!top||q.v[k][1-e]>r.lo-.01&&q.v[k][1-e]<r.hi+.01)&&!(q.in>>(k*2+e)&1)){ q.in|=1<<(k*2+e); q.v[k][e]=r.d-r.s*.015; p.fromBufferAttribute(q.P,q.i+k).applyMatrix4(q.o3.matrixWorld); p.setComponent(r.a,q.v[k][e]); p.applyMatrix4(q.inv); q.P.setXYZ(q.i+k,p.x,p.y,p.z); } }
    for(const t of faces) if(t.lift) for(const q of faces) if(q.o3===t.o3&&q.a!==t.a&&q.a!==1) for(let k=0;k<q.v.length;k++){ p.fromBufferAttribute(q.P,q.i+k).applyMatrix4(q.o3.matrixWorld); if(Math.abs(p.getComponent(t.a)-t.d)>.02) continue; p.setComponent(t.a,p.getComponent(t.a)-t.s*.02); q.v[k]=[q.a===0?p.z:p.x,p.y]; p.applyMatrix4(q.inv); q.P.setXYZ(q.i+k,p.x,p.y,p.z); }   // 端頭的側面縮進石牆腳裡
    for(const t of faces) if(t.lift) for(let k=0;k<t.v.length;k++) if(t.v[k][1]<t.lift){ t.v[k][1]=t.lift; p.fromBufferAttribute(t.P,t.i+k).applyMatrix4(t.o3.matrixWorld); p.y=t.lift; p.applyMatrix4(t.inv); t.P.setXYZ(t.i+k,p.x,p.y,p.z); }
    for(const t of faces) for(let k=0;k<t.v.length;k++) t.uv.setXY(t.i+k,(t.v[k][0]-(t.o||0))*(t.k||1)/S.W,t.v[k][1]/S.H); } }
function facadePanel(left,right,bottom,top,z,material,parent=mainHall){
  box(right-left,top-bottom,.30,material,(left+right)/2,(bottom+top)/2,z,parent,BLOCK);
}
var PATH_POSTS=null;   // the boardwalk's bollards (solid; set where they are built)
const WINDOWS=[];   // every square and octagonal window, for the bamboo blinds (buildBlinds)
function windowBay(left,right,center,width,z,low,high,parent=mainHall,foot=stoneCourse){ WINDOWS.push({k:'sq',parent,cx:center,z,w:width,y0:low,y1:high});
  const lo=center-width/2,hi=center+width/2;
  facadePanel(left,right,0,.78,z,foot,parent);
  for(const [a,b,y0,y1] of [[left,lo,.78,3.26],[hi,right,.78,3.26],[lo,hi,.78,low],[lo,hi,high,3.26]]){
    if(b-a>.001) facadePanel(a,b,y0,y1,z,mBrick((b-a)*.78,(y1-y0)*1.05),parent);
  }
  for(const x of [lo-.05,hi+.05]) frameBar(.13,high-low+.24,.36,x,(low+high)/2,z,parent);
  for(const y of [low-.07,high+.07]) frameBar(width+.23,.13,.36,center,y,z,parent);
  const bars=Math.max(4,Math.round(width/.22));
  for(let i=1;i<bars;i++){
    box(.085,high-low,.13,M.woodDark,lo+i*width/bars,(low+high)/2,z+.025,parent,BLOCK);
  }
}
for(const side of [-1,1]){
  const [outerLeft,outerRight]=side<0?[-8.3,-bayEdge]:[bayEdge,8.3];
  const [innerLeft,innerRight]=side<0?[-bayEdge,-1]:[1,bayEdge];
  windowBay(innerLeft,innerRight,side*2.02,1.50,entryWall,1.0,2.33);
  facadePanel(outerLeft,outerRight,3.26,facadeTop,entryWall,mBrick((outerRight-outerLeft)*.78,.45));   // brick right up to the eaves
}
facadePanel(-bayEdge,bayEdge,3.26,facadeTop,entryWall,mBrick(bayEdge*2*.78,.45));
facadePanel(-1,1,2.86,3.26,entryWall,mBrick(1.56,.4));
for(const x of [-1.08,1.08]) frameBar(.19,2.89,.37,x,1.445,entryWall,mainHall);
frameBar(2.35,.17,.38,0,2.91,entryWall,mainHall);
box(2.05,.3,.26,M.woodDark,0,.15,entryWall,mainHall);
const porch=new THREE.Mesh(new THREE.PlaneGeometry(6.32,1.12),stoneFloorM);
porch.rotation.x=-Math.PI/2;
porch.position.set(0,.018,4.54);
porch.userData={type:'floor',sill:true};
mainHall.add(porch); pickables.push(porch);
// Close the wall heads with an opaque ceiling fitted inside the eaves.
// Open roof (徹上明造): purlins follow the tile curve, tie beams and struts carry them.
// Everything above the wall heads, by rise: roof, gables, purlins, struts. 主從: 正廳 highest, 南廳 and 過廳 next, the wings lowest.
const RISES={wing:2.1,hall:3.0,main:3.6};
function rangeRoof(range,rise,hall,free=[]){ const old=range.children.find(o=>o.name==='roof'); if(old) range.remove(old);
  const g=new THREE.Group(), rk=rise/1.28; g.name='roof'; range.add(g);
  tiledRoof(g,hall?18.02:16.76+2*GABLE_OUT,5.62,3.50,rise,hall?.46:.38,{main:true,tails:true,gable:!hall,sx:range.scale.x,free});
  for(const sx of [-1,1]){ const gable=new THREE.Shape(); gable.moveTo(-4.3,3.62);
    for(let step=0;step<=24;step++){ const z=-4.3+8.6*step/24; gable.lineTo(z,3.69+1.26*rk*(1-Math.abs(z)/5.02)**1.26+(hall?.26:.2)*(1-Math.abs(z)/5.02)**2); }
    gable.lineTo(4.3,3.62); gable.closePath();
    const face=new THREE.Mesh(new THREE.ShapeGeometry(gable),mWhite(2,1)); face.material.side=THREE.DoubleSide; face.position.x=sx*8.15; face.rotation.y=Math.PI/2; g.add(face);
    const pd=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.0),pendantM); pd.position.set(sx*(hall?8.18:8.455),3.5+rise-(hall?1.15:1.05),0); pd.rotation.y=sx*Math.PI/2; g.add(pd); }
  // 水車堵: a painted band under the eaves on the halls' street and court fronts
  if(hall) for(const sg of range===mainHall?[]:rise===RISES.main?[1]:[1,-1]){ const L=16.2, y=3.50, z=sg*(4.30+.03);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(L,.30),panelM.clone()); b.material.map=texRep(panelM.map,3,1); b.position.set(0,y,z); if(sg<0) b.rotation.y=Math.PI; g.add(b);
    for(const dy of [-.18,.18]) box(L,.05,.09,trim,0,y+dy,sg*4.32,g); }
  const under=v=>3.50+rise*(1-v)**1.26-.11;
  for(let k=0;k<=8;k++){ const v=k/11; for(const side of (k?[-1,1]:[1])){
    const p=new THREE.Mesh(new THREE.CylinderGeometry(k?.07:.11,k?.07:.11,16.3,12),M.woodDark);
    p.rotation.z=Math.PI/2; p.position.set(0,under(v)-(k?.075:.1),side*v*5.62); g.add(p); } }
  for(const x of [-6.2,-2.1,2.1,6.2]){
    box(.17,.25,8.0,M.woodDark,x,3.48,0,g);              // 大通
    box(.15,.17,4.4,M.woodDark,x,3.50+.44*rk,0,g);              // 二通
    for(const z of [-1.9,1.9]) box(.14,.34*rk,.14,M.woodDark,x,3.50+.18*rk,z,g);   // 瓜筒
    box(.12,.56*rk,.12,M.woodDark,x,3.50+.80*rk,0,g);              // 脊下短柱
  } }
rangeRoof(mainHall,RISES.wing,false);
/* Identical ranges rotated about the centre of the court. */
const courtAxis=9.8;
const hallOffset=courtAxis;
const axialHalls=[];
const SIDE_SCALE=.64;   // shorter side halls so they sit between the two long halls
function matchingRange(x,z,rotation){
  const range=mainHall.clone(true);
  range.position.set(x,0,z);
  range.rotation.y=rotation;
  range.traverse(mesh=>{
    if(mesh.userData.type==='floor'||mesh.userData.type==='block') pickables.push(mesh);
  });
  scene.add(range);
  // the copy has the hall's own windows too (those by the entrance): list them for the blinds with the copy as parent
  for(const W of WINDOWS.filter(W=>W.parent===mainHall)) WINDOWS.push(Object.assign({},W,{parent:range}));
  return range;
}
const oppositeWing=matchingRange(0,2*courtAxis,Math.PI);
// 第二進 (south of the 南廳, world +x): its east and west wings are built to the same spec as 學鳩齋 and 知了間
const FIRST={cx:2*courtAxis, x0:13.95, x1:25.1, z0:4.15, z1:2*courtAxis-4.15, gate:25.1, fx0:46.84, fx1:53.3};
// 第一進 (the new front court, three-sided): its wings repeat the 第二進 wings one bay (19.6 m) further south; the 埕 runs from the 過廳 to the street
const FRONT={cx:4*courtAxis, x0:33.7, x1:46.84};
const firstWings=[matchingRange(FIRST.cx,0,0),matchingRange(FIRST.cx,2*courtAxis,Math.PI)];
const frontWings=[matchingRange(FRONT.cx,0,0),matchingRange(FRONT.cx,2*courtAxis,Math.PI)];
rangeRoof(frontWings[0],RISES.wing,false,[1]); rangeRoof(frontWings[1],RISES.wing,false,[-1]);   // 臨街那頭沒有廳
for(const side of [-1,1]){
  const hall=matchingRange(side*hallOffset,courtAxis,-side*Math.PI/2);
  hall.scale.x=SIDE_SCALE;
  hall.userData.side=true; rangeRoof(hall,side===-1?RISES.main:RISES.hall,true);
  axialHalls.push({hall,name:side===-1?'前大廳':'後大廳'});
}
const gateHall=matchingRange(2*FIRST.cx-hallOffset,courtAxis,-Math.PI/2); gateHall.scale.x=SIDE_SCALE; gateHall.userData.side=true; rangeRoof(gateHall,RISES.hall,true);
var BODHI=null, LANTERNS=[], EARLY_OBST=[];
// Outer windows, built per building so each one meets its corner:
// the long halls are only visible up to where the side halls start; the side halls show their whole front.
function outerWindows(g,c0,c1,walled=0){ for(const side of [-1,1]){ const [L,R]=side<0?[-8.3,-bayEdge]:[bayEdge,8.3];
  if(side===walled){ facadePanel(L,R,0,.78,entryWall,stoneCourse,g); facadePanel(L,R,.78,3.26,entryWall,mBrick((R-L)*.78,(3.26-.78)*1.05),g); continue; }   // plain brick, no window
  windowBay(L,R,side*(c0+c1)/2,c1-c0,entryWall,1.04,2.37,g); } }
{ const cornerLocal=(courtAxis-entryWall-.0)/roomWidthScale;   // where a side hall's front meets the long hall
  outerWindows(mainHall,cornerLocal-1.12,cornerLocal-.02); outerWindows(oppositeWing,cornerLocal-1.12,cornerLocal-.02);
  for(const {hall} of axialHalls) outerWindows(hall,6.35,8.12);
  outerWindows(gateHall,6.35,8.12);
  for(const w of [...firstWings,...frontWings]) outerWindows(w,cornerLocal-1.12,cornerLocal-.02,w===firstWings[1]?1:0); }   // 二進西廂's north end is the cinema: no window behind its seats
// A second street front on the back of a hall: the same brick bays, barred windows, stone-framed door, beam and
// trim as the courtyard fronts, with a plaque over the door left blank for now.
function facadeAt(g,sg){ const z=sg*entryWall, gone=[];
  g.children.forEach(m=>{ const p=m.geometry&&m.geometry.parameters; if(m.isMesh&&p&&p.width>16&&Math.abs(m.position.z-z)<.2&&m.position.y<3) gone.push(m); });
  for(const m of gone){ g.remove(m); const i=pickables.indexOf(m); if(i>=0) pickables.splice(i,1); }
  for(const side of [-1,1]){ const [oL,oR]=side<0?[-8.3,-bayEdge]:[bayEdge,8.3], [iL,iR]=side<0?[-bayEdge,-1]:[1,bayEdge];
    windowBay(iL,iR,side*2.02,1.50,z,1.0,2.33,g); windowBay(oL,oR,side*(6.35+8.12)/2,8.12-6.35,z,1.04,2.37,g);
    facadePanel(oL,oR,3.26,facadeTop,z,mBrick((oR-oL)*.78,.45),g); }
  facadePanel(-bayEdge,bayEdge,3.26,facadeTop,z,mBrick(bayEdge*2*.78,.45),g); facadePanel(-1,1,2.86,3.26,z,mBrick(1.56,.4),g);
  for(const x of [-1.08,1.08]) frameBar(.19,2.89,.37,x,1.445,z,g);
  frameBar(2.35,.17,.38,0,2.91,z,g); box(2.05,.3,.26,M.woodDark,0,.15,z,g);
  const pl=new THREE.Group(); pl.position.set(0,3.34,sg*4.36); if(sg<0) pl.rotation.y=Math.PI; g.add(pl);
  box(1.5,.52,.05,M.woodDark,0,0,0,pl); box(1.36,.38,.02,new THREE.MeshStandardMaterial({color:0x2a201a,roughness:.6}),0,0,.03,pl);
  const porch=new THREE.Mesh(new THREE.PlaneGeometry(6.32,1.12),stoneFloorM); porch.rotation.x=-Math.PI/2; porch.position.set(0,.018,sg*4.54); porch.userData={type:'floor',sill:true}; g.add(porch); pickables.push(porch);
  return pl; }
const nanPlaque=facadeAt(axialHalls[1].hall,-1);   // its blank board becomes 南廳 in 18l-nanting.js; 南廳, toward the 第二進
const gatePlaque=facadeAt(gateHall,-1);   // its blank board becomes 本來居 in buildPlaques(); 過廳 (once the 門廳), toward the 第一進
// The three halls on the axis (正廳, 南廳, 過廳) are the side-wing build squeezed to 0.64 of its length, which also squeezed
// their doors to 1.28 m. Rebuild each hall door at the 1.84 m of the wing doors: take out the door bay (inner windows,
// door frame, lintel, sill) and build it again with a wider opening; the inner windows narrow a little to fit beside it.
const HALL_DOOR=1.84/2/SIDE_SCALE;   // half the opening, in the hall's own (squeezed) units
function widenHallDoor(g,z){ const D=HALL_DOOR, gone=[];
  g.children.forEach(m=>{ if(m.isMesh&&Math.abs(m.position.z-z)<.1&&m.position.y<3.26&&Math.abs(m.position.x)<bayEdge-.01) gone.push(m); });
  for(const m of gone){ g.remove(m); const i=pickables.indexOf(m); if(i>=0) pickables.splice(i,1); }
  const w=1.2, c=(D+bayEdge)/2+.02;
  for(const side of [-1,1]) windowBay(side<0?-bayEdge:D,side<0?-D:bayEdge,side*c,w,z,1.0,2.33,g);
  facadePanel(-D,D,2.86,3.26,z,mBrick(2*D*.78,.4),g);
  for(const x of [-D-.08,D+.08]) frameBar(.19,2.89,.37,x,1.445,z,g);
  frameBar(2*D+.35,.17,.38,0,2.91,z,g); box(2*D+.05,.3,.26,M.woodDark,0,.15,z,g); }
for(const {hall} of axialHalls) widenHallDoor(hall,entryWall);
widenHallDoor(axialHalls[1].hall,-entryWall); widenHallDoor(gateHall,entryWall); widenHallDoor(gateHall,-entryWall);
// Two-leaf board doors with a traditional sliding bar (門閂) on the inside. The leaves: dark cinnabar (暗硃砂) lacquer over
// Taiwan cypress, the grain upright, half-matte like raw lacquer, worn along the edges.
const DOOR_LEAF=new THREE.MeshStandardMaterial({map:T.doorRed,bumpMap:T.doorRedBump,bumpScale:.9,roughness:.4,metalness:0});
const DOORS={};
// 門栓 (the door bar): a crossbar that never comes off the door. It rides in two locking boards (鎖木板) fixed to the
// right leaf; shutting the door slides it across the seam into the two on the left leaf, opening slides it back.
const BAR_WOOD=new THREE.MeshStandardMaterial({map:T.wood,color:0xb08058,roughness:.7});
function slideBar(leaves,lw,y,pick){   // lw: a leaf's width; returns {bar,to(t)}, t=1 inserted, 0 drawn back
  const [left,right]=[leaves.find(l=>l.side<0).pv,leaves.find(l=>l.side>0).pv];
  for(const [pv,x] of [[right,-.59*lw],[right,-.91*lw],[left,.59*lw],[left,.91*lw]]){
    box(.085,.27,.03,BAR_WOOD,x,y,-.15,pv,pick);                                            // the board, with the bar behind it
    for(const s of [-1,1]) box(.085,.09,.11,BAR_WOOD,x,y+s*.09,-.08,pv,pick); }             // its blocks above and below the slot
  const bar=box(.94*lw,.07,.07,BAR_WOOD,0,y,-.097,right,pick);
  return {bar,to:t=>{ bar.position.x=-(.5+.5*t)*lw; }}; }
function buildDoors(g,key,hw=1){
  const pick={type:'door',key}, plank=DOOR_LEAF, iron=new THREE.MeshStandardMaterial({color:0x2a2724,metalness:.6,roughness:.5});
  const leaves=[];
  for(const side of [-1,1]){ const pv=new THREE.Group(); pv.position.set(side*.985*hw,0,4.0); pv.scale.x=hw; g.add(pv);
    const leaf=box(.97,2.78,.055,plank,-side*.485,1.45,0,pv,pick);
    for(const y of [.55,1.3,2.05]) box(.9,.09,.03,M.woodDark,-side*.485,y,-.04,pv);               // battens inside
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,8,20),iron); ring.position.set(-side*.86,1.25,.04); pv.add(ring);
    const plate=cylinder(.03,.03,.01,iron,-side*.86,1.29,.035,pv); plate.rotation.x=Math.PI/2;
    for(let r=0;r<3;r++) for(let c=0;c<3;c++){ const n=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),iron); n.position.set(-side*(.25+c*.25),.5+r*.85,.032); pv.add(n); }   // door studs
    leaves.push({pv,side}); }
  const {bar,to:barTo}=slideBar(leaves,.97,1.1,pick);
  DOORS[key]={leaves,bar,open:true,k:1,barK:0,barTo};
}
buildDoors(mainHall,'S'); buildDoors(oppositeWing,'N');
for(const side of [-1,1]) buildDoors(axialHalls[side<0?0:1].hall,side<0?'W':'E',HALL_DOOR);
DOORS.N.fold=Math.PI-.4;   // 知了間: the leaves fold back almost flat against the front wall (room behind them for the 門栓), so the entrance view stays open
function doorPose(d){ // k: 1 open, 0 shut; barK: 1 bar in, 0 bar drawn back
  if(d.pose) return d.pose(d);
  for(const {pv,side} of d.leaves) pv.rotation.y=-side*(d.fold||Math.PI/2-.12)*d.k;
  d.barTo(d.barK); }
// Every other opening gets the same two-leaf board door with a bar (門閂) on its inner side (numbers as in the
// room-and-door plan): the hall and wing doors, the doors between rooms, and the gate in the low front wall.
// Each door stands in its own group: the wall at local z=0, the inside toward -z; it blocks the way when shut,
// and can be opened and shut from either side. All start open.
const DOOR_BLOCKS=[]; let NPC_WALK=false;   // true while the household moves: they open a shut door as they come to it
function addDoor(key,x,z,rot,half,h,wallT,inside){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g);
  const pick={type:'door',key}, plank=DOOR_LEAF, iron=new THREE.MeshStandardMaterial({color:0x2a2724,metalness:.6,roughness:.5});
  const zi=-(wallT/2+.03), lw=half-.006, lh=h-.1, leaves=[];
  for(const side of [-1,1]){ const pv=new THREE.Group(); pv.position.set(side*half,0,zi); g.add(pv);
    box(lw,lh,.05,plank,-side*lw/2,lh/2+.05,0,pv,pick);
    for(const f of [.2,.5,.8]) box(lw-.08,.08,.03,M.woodDark,-side*lw/2,.05+lh*f,-.04,pv);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.04,.007,8,18),iron); ring.position.set(-side*(lw-.1),.05+lh*.5,.035); pv.add(ring);
    leaves.push({pv,side}); }
  const {bar,to:barTo}=slideBar(leaves,lw,Math.min(1.1,.05+lh*.5),pick);
  DOORS[key]={leaves,bar,open:true,k:1,barK:0,inside,pose(d){ for(const {pv,side} of d.leaves) pv.rotation.y=-side*(Math.PI/2-.12)*d.k;
    barTo(d.barK); }};
  const alongZ=Math.abs(Math.sin(rot))>.5;
  DOOR_BLOCKS.push(alongZ?{key,x0:x-.15,x1:x+.15,z0:z-half,z1:z+half}:{key,x0:x-half,x1:x+half,z0:z-.15,z1:z+.15}); }
{ const A=courtAxis, P=Math.PI, inHall=(x0,x1)=>p=>p.x>x0&&p.x<x1&&Math.abs(p.z-A)<5.3;
  // hall doors (1.84 m)
  addDoor('d11',13.95,A,P/2,.92,2.82,.3,inHall(5.65,13.95));
  addDoor('d20',25.25,A,-P/2,.92,2.82,.3,inHall(25.25,33.55));
  addDoor('d23',33.55,A,P/2,.92,2.82,.3,inHall(25.25,33.55));
  // wing doors of the 第二進 and 第一進 (the 明間 behind each); the west one of the 第一進 is 'd26m', since 'd26' is the women's room door
  for(const [cx,w,e] of [[2*A,'d14','d17'],[4*A,'d26m','d29']]){
    addDoor(w,cx,2*A-4.15,P,.92,2.82,.3,p=>p.z>2*A-4.15&&Math.abs(p.x-cx)<2.65);
    addDoor(e,cx,4.15,0,.92,2.82,.3,p=>p.z<4.15&&Math.abs(p.x-cx)<2.65); }
}
for(const k in DOORS) doorPose(DOORS[k]);
// Low stone edging and a grass surface that stays walkable.
const lawnTexture=ctex(512,512,(g,w,h)=>{
  g.fillStyle='#657e34'; g.fillRect(0,0,w,h);
  const random=rnd(94);
  const greens=['#466129','#54702e','#789640','#8ca54d','#a0af57','#364f24'];
  for(let i=0;i<18500;i++){
    const x=random()*w,y=random()*h;
    g.strokeStyle=greens[Math.floor(random()*greens.length)];
    g.lineWidth=.55+random()*1.4;
    g.beginPath(); g.moveTo(x,y);
    g.lineTo(x+(random()-.5)*5,y-1-random()*7); g.stroke();
  }
});
{ const L=FIRST, W=L.x1-L.x0, D=L.z1-L.z0;
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(W+.6,D+.4),std(lawnTexture,W/2.2,D/2.2)); lawn.rotation.x=-Math.PI/2; lawn.position.set((L.x0+L.x1)/2,-.012,courtAxis); lawn.userData={type:'floor'}; scene.add(lawn); pickables.push(lawn); FIRST.lawn=lawn;
  FIRST.built=true; }
{ const W=FRONT.x1-FRONT.x0, D=FIRST.z1-FIRST.z0;   // 第一進的埕鋪石磚，和大門邊那一片接成一整塊
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(W+.3,D+.4),stoneFloorM); lawn.rotation.x=-Math.PI/2; lawn.position.set((FRONT.x0+FRONT.x1)/2+.15,-.012,courtAxis); lawn.userData={type:'floor'}; scene.add(lawn); pickables.push(lawn); FRONT.lawn=lawn; }
// {% endraw %}
