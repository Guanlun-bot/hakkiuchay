// 重拍門口的背景（vr/gate/）：田邊走進大門的轉場、兩頁的靜止圖、載入畫面的宅院俯瞰。前埕、大門或房間大改之後才需要跑，約十分鐘
// 先跑 python3 vr/_parts/serve.py；需要 ffmpeg、three@0.160.0、playwright（同 shot.mjs，或設 THREE_JS、PLAYWRIGHT、PORT）
// 用法：node vr/_parts/tools/gate-film.mjs [輸出資料夾，預設 vr/gate] [影格數，預設 78]
import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module'; import { execFileSync } from 'child_process';
const req=createRequire(import.meta.url), here=path.dirname(new URL(import.meta.url).pathname), PORT=process.env.PORT||8000;
const PW=process.env.PLAYWRIGHT||(fs.existsSync('/opt/npm-tools/node_modules/playwright/index.mjs')?'/opt/npm-tools/node_modules/playwright/index.mjs':req.resolve('playwright')), { chromium }=await import(PW);
const three=fs.readFileSync(process.env.THREE_JS||req.resolve('three/build/three.module.js'),'utf8');
const OUT=path.resolve(process.argv[2]||path.join(here,'../../gate')), N=+(process.argv[3]||78), W=1920, H=1080, tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gate-')); fs.mkdirSync(OUT,{recursive:true});
const HOURS=[['day',9],['dusk',17.3],['night',19.5]];
const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}}); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
await p.addInitScript(()=>localStorage.setItem('hk-wx',JSON.stringify({wx:'clear',wind:'breeze'})));
// 人不入鏡、時鐘一格一格走，稻子和雲才會連續
await p.route('**/*',async r=>{const u=r.request().url();
 if(u.includes('three.module.js'))return r.fulfill({body:three,contentType:'application/javascript'});
 if(u.includes('/vr/vr-house.js')){const res=await r.fetch();let t=await res.text();
  const rep=(a,c)=>{if(!t.includes(a))console.log('MISS',a);t=t.replace(a,c)};
  rep('const ME={x:-4.9','const ME=window.__ME={x:-4.9'); rep('tickNPC(dt);','(window.__nn||tickNPC(dt));'); rep('const g=npcFigure(d.look); scene.add(g);','const g=npcFigure(d.look); scene.add(g); (window.__G=window.__G||[]).push(g);'); 
  rep('const scene = new THREE.Scene();','const scene = window.__scene = new THREE.Scene();');
  rep("location.hash==='#night'?0:","window.__T!=null?window.__T:location.hash==='#night'?0:"); rep('function updateSky(){','window.__us=()=>updateSky();function updateSky(){');
  rep('function setView(mode){','window.__sv=m=>setView(m);function setView(mode){');
  return r.fulfill({body:t,contentType:'application/javascript'});}
 if(u.startsWith('http://localhost:')||u.includes('fonts.g'))return r.continue(); return r.abort();});
await p.goto(`http://localhost:${PORT}/vr/?room=TEST-SHOT`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(4000);
await p.evaluate(()=>{document.querySelector('#gname').value='阿倫';window.__loadHouse();document.querySelector('#gname').dispatchEvent(new Event('input'));});
for(let i=0;i<220;i++){await p.waitForTimeout(1000); if(await p.evaluate(()=>!!window.__entered&&!!window.__ME&&window.__loadDone&&document.querySelector('#gate').classList.contains('hide')))break;}
await p.waitForTimeout(3000); 
await p.evaluate(()=>{ let vt=performance.now(), q=new Map(), id=1e6; performance.now=()=>vt; window.requestAnimationFrame=f=>{q.set(++id,f);return id}; window.cancelAnimationFrame=i=>q.delete(i);
 window.__nn=1; for(const g of window.__G) g.removeFromParent();
 window.__tick=(ms)=>{vt+=ms;const a=[...q.values()];q.clear();for(const f of a)f(vt);}; });
await p.waitForTimeout(500);
await p.setViewportSize({width:W,height:H}); 
const E=t=>{const s=t*t*(3-2*t);return .6*s+.4*(.5-.5*Math.cos(Math.PI*t));}, L=(a,b,t)=>a+(b-a)*t;
const frame=async(k,file)=>{ const e=E(k), x=L(70,49.5,e), fy=L(3.4,.9,Math.min(1,e*1.0));
 const d=await p.evaluate(([x,fy])=>{const M=window.__ME;M.path=[];M.x=x;M.z=9.8;M.yaw=Math.PI/2;M.targetYaw=null;M.pitch=.1;M.fly=true;M.fy=fy;window.__tick(1000/30);return document.querySelector('#c').toDataURL('image/jpeg',.96)},[x,fy]);
 if(file) fs.writeFileSync(file,Buffer.from(d.split(',')[1],'base64')); };
const ff=(...a)=>execFileSync('ffmpeg',['-v','error','-y',...a]);
for(const [name,h] of HOURS){ await p.evaluate(h=>{window.__T=h;window.__us()},h); for(let i=0;i<14;i++) await frame(0);   // 等燈和天色換好
 for(let i=0;i<N;i++) await frame(i/(N-1),`${tmp}/${name}_${String(i).padStart(3,'0')}.jpg`);
 ff('-framerate','30','-i',`${tmp}/${name}_%03d.jpg`,'-vf','scale=1920:1080:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','slow','-crf','25','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart',`${OUT}/${name}.mp4`);
 for(const [i,k] of [[0,'out'],[N-1,'in']]) ff('-i',`${tmp}/${name}_${String(i).padStart(3,'0')}.jpg`,'-q:v','4',`${OUT}/${name}-${k}.jpg`); console.log(name); }
// 俯瞰：轉成大門在左，裁到宅子的範圍（index.html 的 PLAN：x 53.6 到 -14.2、z 24.1 到 -4.5）
await p.setViewportSize({width:2400,height:2720}); await p.evaluate(()=>{window.__T=11;window.__us();window.__ME.fly=false;window.__sv('plan')}); let d; for(let i=0;i<12;i++) d=await p.evaluate(()=>{window.__tick(33);return document.querySelector('#c').toDataURL('image/png')});
fs.writeFileSync(`${tmp}/plan.png`,Buffer.from(d.split(',')[1],'base64')); ff('-i',`${tmp}/plan.png`,'-vf','transpose=1,crop=1740:732:492:834','-q:v','4',`${OUT}/house.jpg`); console.log('house');
await b.close(); fs.rmSync(tmp,{recursive:true});
