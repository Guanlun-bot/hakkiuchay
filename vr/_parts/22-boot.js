// {% raw %}
/* ================= 開門：全部備妥才進門 =================
   The last part. Whatever would otherwise be done the first time something is seen is done here, behind the loading screen, and the
   screen goes only when the picture runs evenly:
     writing   the fonts, and the signs and spines written with them
     pictures  what is still on its way: photographs, the scanned statues, the cats
     merge     optimizeScene
     shaders   for everything in the house, put away or not, finished by the card (there is no point in going in before that)
     upload    pictures and shapes handed to the card, those of hidden things too
     first     the first frames, with you already at the door and the household about its day
   After changing something here, look at what is still left for later: window.__loadTook has the milliseconds of every piece.
   The fonts are usually here already: index.html fetches them, three.js and this program while the visitor is still at the gate. */
renderer.debug.checkShaderErrors=/^(localhost|127\.|\[::1\])/.test(location.hostname);   // asking after every shader makes the card stop and answer; only worth it while working on the house
const atMost=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
const sample=new Set(); for(const b of BOOKS){ for(const ch of b[0]) sample.add(ch); for(const ch of (b[1]||'').slice(0,6)) sample.add(ch); } for(const p of POSTS) for(const ch of p.title) sample.add(ch);
for(const s of [D.quote,'自反軒拈花記大樹跤知了間獺祭魚書庫總類哲學與心理學宗教自然應用社會科學歷史語文地理藝術一二三四五六七八九十月日',HOU.yu,HOU.term,HOU.hou]) for(const ch of s) sample.add(ch);
const txt=[...sample].join('');
try{ await atMost(Promise.all([document.fonts.load(F(600,20),txt),document.fonts.load(F(400,20),txt),document.fonts.load(F(700,20),txt),document.fonts.load('40px Reisho','學鳩齋獺祭魚書庫學古窮源觀物變鳩書養拙任天真知了間龍江衍派自反軒拈花記大樹足交總類哲與心理宗教然應用社會科歴史語文地藝術一二三')]),6000); }catch{}
await __step('fonts');
// redraw text textures that were built before fonts were ready
{ const n=[...CASES.keys()]; for(const ci of n){ buildCase(ci); await __part((ci+1)/n.length*.8); } }
buildCabinets(); buildPerimeterShelves(); buildPlaques();
await __step('writing');
{ let n=0; for(const p of LATE) Promise.resolve(p).catch(()=>{}).then(()=>{ n++; }); for(const t=performance.now();n<LATE.length&&performance.now()-t<20000;){ await new Promise(r=>setTimeout(r,30)); await __part(n/LATE.length); } }
await __step('pictures');
await optimizeScene();
await __step('merge');

// make the shaders for everything there is, in the background, and wait until the card has them all (a minute at the very most)
async function makeShaders(from,to){ const P=renderer.properties, kinds=new Map(), here=m=>P.get(m).currentProgram;
  scene.traverse(o=>{ if(o.material&&o.layers.test(camera.layers)) for(const m of [].concat(o.material)) if(!here(m)&&!kinds.has(m)) kinds.set(m,o); });
  const L=[...new Set(kinds.values())], share=(to-from)*.3;
  for(let i=0;i<L.length;i+=60){ const some=L.slice(i,i+60); renderer.compile({traverse:f=>some.forEach(f),traverseVisible:()=>{}},camera,scene); await __part(from+share*(i+60)/L.length); }
  const wait=new Set([...kinds.keys()].map(here).filter(Boolean)), n=wait.size; for(const t=performance.now();performance.now()-t<60000;){ for(const p of wait) if(p.isReady()) wait.delete(p); await __part(from+share+(to-from-share)*(1-wait.size/(n||1))); if(!wait.size) break; await new Promise(r=>setTimeout(r,20)); } }
try{ await makeShaders(0,1); }catch(e){ console.warn('compile',e); }
await __step('shaders');

// hand the pictures and shapes to the card, a few at a time. Otherwise each goes over when it is first looked at, and the
// picture stands still on turning round, on walking into a room for the first time, or when something put away is brought out.
async function warmUp(){ const T=new Set(), P=renderer.properties;
  scene.traverse(o=>{ if(o.material&&o.layers.test(camera.layers)) for(const m of [].concat(o.material)) for(const k in m){ const x=m[k]; if(x&&x.isTexture&&!x.isRenderTargetTexture&&x.version>0&&x.image&&x.image.complete!==false&&!P.get(x).__webglInit) T.add(x); } });
  let i=0; for(const x of T){ renderer.initTexture(x); await __part(.7*++i/T.size); }
  // everything once, in a corner of the screen the loading page covers, with what is put away brought out for this one picture. The lamps
  // stay as they are: another number of them would mean other shaders
  const out=[], shut=[], hidden=(o,h)=>{ h=h||!o.visible; if(o.isLight&&h&&o.visible){ o.visible=false; out.push(o); } for(const c of o.children) hidden(c,h); }; hidden(scene,false);
  scene.traverse(o=>{ if(!o.isLight&&!o.visible){ o.visible=true; shut.push(o); } });
  const all=[]; scene.traverse(o=>{ if(o.frustumCulled){ all.push(o); o.frustumCulled=false; } }); const sh=renderer.shadowMap, again=sh.needsUpdate; sh.needsUpdate=false;
  renderer.setScissorTest(true); renderer.setScissor(0,0,2,2);
  try{ renderer.render(scene,camera); reflectOutdoors(true); }finally{ renderer.setScissorTest(false); sh.needsUpdate=again; for(const o of all) o.frustumCulled=true; for(const o of shut) o.visible=false; for(const o of out) o.visible=true; } }
let ticks=0;
renderer.setAnimationLoop(()=>{ const dt=Math.min(0.05,clock.getDelta()), t0=performance.now(); step(dt); updateAimHint(); tickPeople(dt); tickNPC(dt); tickSips(); tickFPS(dt); reflectOutdoors(); GATE_LAMP_MATERIAL.emissiveIntensity=.08+(1-THREE.MathUtils.smoothstep(SKY_DAY,.2,.55))*1.7; OUT.draw(); OUT.cpu+=(performance.now()-t0-OUT.cpu)*.05; ticks++; });
const frames=async(n,ms)=>{ const to=ticks+n, t=performance.now(); while(ticks<to&&performance.now()-t<ms) await new Promise(r=>setTimeout(r,8)); };
await frames(2,1500);   // so the sky and the lamps are at their hour
try{ await makeShaders(0,.1); await warmUp(); }catch(e){ console.warn('warm',e); }
await __step('upload');
try{ mapUI.ready(); }catch(e){ console.warn('map',e); } await __part(.3);
try{ OCC.start(); }catch(e){ console.warn('occlude',e); }
try{ OUT.ready(); FPS.begin(); }catch(e){ console.warn('sharp',e); }
window.__enterHouse=enterHouse; window.__houseReady=true; enterHouse();
// in the house, still behind the screen: until six frames running come at an even pace, five seconds at the most
{ const t0=performance.now(); let best=1e9, even=0; while(even<6&&performance.now()-t0<5000&&!document.hidden){ const t=performance.now(); await frames(1,1500); const d=performance.now()-t; best=Math.min(best,d); even=d<Math.max(45,best*1.6)?even+1:0; await __part(.4+.6*Math.min(1,even/6)); } }
await __step('first'); __load.end(); window.__loadDone?.();
if(POCKET){ const n=+LS.get('hk-phone-seen')||0; if(n<3){ LS.set('hk-phone-seen',String(n+1)); toast(HT('pk.hello'),9000); } }
else toast('點畫面鎖定視角・滑鼠轉頭・右鍵+滾輪放大・左鍵互動/揮拳・V 第三人稱・W A S D 移動・Shift 跑・空白鍵跳・Z 蹲・M 麥克風・C 抽菸・Q 吃喝・Enter 聊天'+(myName==='訪客'?'・按「名字・裝扮」讓同伴認得你':''),9000);
if(location.hash==='#plan') setTimeout(()=>setView('plan'),50); if(location.hash==='#entry') setTimeout(()=>setView('entry'),50);
// {% endraw %}
