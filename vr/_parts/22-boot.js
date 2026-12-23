// {% raw %}
/* ================= 開門：全部備妥才進門 =================
   The last part. The writing, the merging and the shaders are all finished behind the loading screen, and only then is the
   first frame drawn. (Before, the first frames were drawn with the house still in thousands of pieces, so every shader was
   made twice and the picture stood still while it happened.) The fonts are usually here already: index.html fetches them,
   three.js and this program while the visitor is still at the gate. */
renderer.debug.checkShaderErrors=/^(localhost|127\.|\[::1\])/.test(location.hostname);   // asking after every shader makes the card stop and answer; only worth it while working on the house
await __yield(.93);
const sample=new Set(); for(const b of BOOKS){ for(const ch of b[0]) sample.add(ch); for(const ch of (b[1]||'').slice(0,6)) sample.add(ch); } for(const p of POSTS) for(const ch of p.title) sample.add(ch);
for(const s of [D.quote,'自反軒拈花記大樹跤知了間獺祭魚書庫總類哲學與心理學宗教自然應用社會科學歷史語文地理藝術一二三四五六七八九十月日',HOU.yu,HOU.term,HOU.hou]) for(const ch of s) sample.add(ch);
const txt=[...sample].join('');
try{ await Promise.race([Promise.all([document.fonts.load(F(600,20),txt),document.fonts.load(F(400,20),txt),document.fonts.load(F(700,20),txt),document.fonts.load('40px Reisho','學鳩齋獺祭魚書庫學古窮源觀物變鳩書養拙任天真知了間龍江衍派自反軒拈花記大樹足交總類哲與心理宗教然應用社會科歴史語文地藝術一二三')]),new Promise(r=>setTimeout(r,6000))]); }catch{}
await __yield(.95);
// redraw text textures that were built before fonts were ready
for(const ci of CASES.keys()) buildCase(ci);
buildCabinets(); buildPerimeterShelves(); buildPlaques();
optimizeScene();
await __yield(.97);
// make the shaders for what will really be drawn, in the background; no longer than 20 s, whatever the card says
try{ const drawn={traverse:f=>scene.traverse(o=>{ if(o.layers.test(camera.layers)) f(o); }),traverseVisible:()=>{}};
  await Promise.race([renderer.compileAsync(drawn,camera,scene),new Promise(r=>setTimeout(r,20000))]); }catch(e){ console.warn('compile',e); }
renderer.setAnimationLoop(()=>{ const dt=Math.min(0.05,clock.getDelta()); step(dt); updateAimHint(); tickPeople(dt); tickNPC(dt); tickSips(); tickFPS(dt); reflectOutdoors(); GATE_LAMP_MATERIAL.emissiveIntensity=.08+(1-THREE.MathUtils.smoothstep(SKY_DAY,.2,.55))*1.7; renderer.render(scene,camera); });
window.__enterHouse=enterHouse; window.__houseReady=true; { const b=document.getElementById('genter'); if(b&&!window.__wantEnter){ b.disabled=false; } } if(window.__wantEnter) enterHouse();
toast('點畫面鎖定視角・滑鼠轉頭・右鍵+滾輪放大・左鍵互動/揮拳・V 第三人稱・W A S D 移動・Shift 跑・空白鍵跳・Z 蹲・M 麥克風・C 抽菸・Q 吃喝・Enter 聊天'+(myName==='訪客'?'・按「名字・裝扮」讓同伴認得你':''),9000);
if(location.hash==='#plan') setTimeout(()=>setView('plan'),50); if(location.hash==='#entry') setTimeout(()=>setView('entry'),50);
// {% endraw %}
