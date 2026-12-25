// 雞、鵝和雞舍：在瀏覽器裡照 fowl-models.js、coop-model.js 把每個品種和雞舍的木作排出來，寫成 vr/fowl.bin（頂點）和 vr/fowl.webp（羽色，一個品種一格）
// 用法：npm i --no-save three@0.160.0 playwright；node vr/_parts/tools/make-fowl.mjs。改了那兩個檔才要重跑。
// fowl.bin：4 位元組的標頭長度、JSON 標頭、再來每份依序是 位置 i16×3、低頭時的位移 i16×3（只有鳥）、法線 i8×3＋腿 i8、UV u16×2、顏色 u8×3＋脖子 u8、索引 u16；每段補到 4 的倍數
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const req=createRequire(import.meta.url), here=path.dirname(new URL(import.meta.url).pathname), out=path.join(here,'../..');
const PW=process.env.PLAYWRIGHT||(fs.existsSync('/opt/npm-tools/node_modules/playwright/index.mjs')?'/opt/npm-tools/node_modules/playwright/index.mjs':req.resolve('playwright')); const { chromium }=await import(PW);
const three=fs.readFileSync(process.env.THREE_JS||req.resolve('three/build/three.module.js'),'utf8'), src=f=>fs.readFileSync(path.join(here,f),'utf8');
const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined}), p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://x.test/**',r=>r.request().url().endsWith('.js')?r.fulfill({body:three,contentType:'application/javascript'}):r.fulfill({body:'<!doctype html>',contentType:'text/html'})); await p.goto('http://x.test/');
await p.evaluate(src('fowl-models.js')); await p.evaluate(src('coop-model.js'));
const R=await p.evaluate(async()=>{ const THREE=await import('http://x.test/three.js'), F=makeFowl(THREE), GR=4, TILE=512, cv=document.createElement('canvas'); cv.width=cv.height=GR*TILE; const g=cv.getContext('2d'); g.imageSmoothingQuality='high';
  const KINDS=['cock','henBuff','henPart','henBlack','jungleCock','jungleHen','silkie','polish','sebSilver','onaga','pheasant','pheasantHen','gooseWhite','gooseBrown','chickY','chickB'], geos=[], C=new THREE.Color();
  const pack=(name,d,extra)=>{ const n=d.P.length/3; let s=0; for(const a of [d.P,d.M||[]]) for(const v of a) s=Math.max(s,Math.abs(v)); const q=a=>new Int16Array(a.map(v=>Math.round(v/s*32767))), nw=new Int8Array(n*4), cn=new Uint8Array(n*4);
    for(let i=0;i<n;i++){ for(let k=0;k<3;k++) nw[i*4+k]=Math.round(d.N[i*3+k]*127); nw[i*4+3]=d.W?Math.round(d.W[i*2+1]*127):0; C.setRGB(d.K[i*3],d.K[i*3+1],d.K[i*3+2],THREE.LinearSRGBColorSpace); const x=C.getHex(THREE.SRGBColorSpace); cn[i*4]=x>>16; cn[i*4+1]=x>>8&255; cn[i*4+2]=x&255; cn[i*4+3]=d.W?Math.round(d.W[i*2]*255):0; }
    geos.push({name,v:n,i:d.I.length,s,bird:d.M?1:0,us:d.us||1,...extra,data:[q(d.P),...(d.M?[q(d.M)]:[]),nw,new Uint16Array(d.U.map(v=>Math.round(v/(d.us||1)*65535))),cn,new Uint16Array(d.I)]}); };
  const add=(name,kind,tile)=>{ const A=F.bird(kind,{seed:3}), sp=A.sp, B=F.bird(kind,{seed:3,pose:sp.neck.graze?'graze':'peck'}).B, a=A.B; if(a.P.length!==B.P.length) throw new Error(kind); const tx=tile%GR, ty=Math.floor(tile/GR);
    const e=.5/TILE, U=a.U.map((v,i)=>{ v=Math.max(e,Math.min(1-e,v)); return i%2?(GR-1-ty+v)/GR:(tx+v)/GR; }), T0=sp.neck.up[0];
    pack(name,{P:a.P,M:B.P.map((v,i)=>v-a.P[i]),N:a.N,U,K:a.K,I:a.I,W:a.W},{st:sp.leg.st,lift:sp.leg.lift,hy:sp.leg.hip[1],hx:sp.leg.hip[0],nx:T0[0],drop:sp.sit}); return A.map; };
  KINDS.forEach((k,i)=>g.drawImage(add(k,k,i),(i%GR)*TILE,Math.floor(i/GR)*TILE,TILE,TILE)); add('onagaPerch','onagaPerch',KINDS.indexOf('onaga'));
  const P=makeCoop(THREE); for(const k in P){ const d=P[k]; let us=1; for(let i=0;i<d.U.length;i++) us=Math.max(us,Math.abs(d.U[i]));
    pack('coop.'+k,{...d,U:d.U.map(v=>Math.max(0,v)),us}); if(d.P.length/3>65535) console.error(k,'too many points'); }
  const u8=a=>new Uint8Array(a.buffer), all=[]; let off=0; const H=geos.map(({data,...h})=>{ h.o=off; for(const a of data){ const x=u8(a), n=Math.ceil(x.length/4)*4, y=new Uint8Array(n); y.set(x); all.push(y); off+=n; } return h; });
  const bin=new Uint8Array(off); off=0; for(const y of all){ bin.set(y,off); off+=y.length; } const b64=async x=>new Promise(r=>{ const f=new FileReader(); f.onload=()=>r(f.result.split(',')[1]); f.readAsDataURL(new Blob([x])); });
  const pic=await new Promise(r=>cv.toBlob(r,'image/webp',.8)); return {H,bin:await b64(bin),pic:await b64(pic)}; });
let head=Buffer.from(JSON.stringify(R.H)); head=Buffer.concat([head,Buffer.alloc((4-head.length%4)%4,32)]); const n=Buffer.alloc(4); n.writeUInt32LE(head.length);
fs.writeFileSync(path.join(out,'fowl.bin'),Buffer.concat([n,head,Buffer.from(R.bin,'base64')])); fs.writeFileSync(path.join(out,'fowl.webp'),Buffer.from(R.pic,'base64'));
for(const h of R.H) console.log(h.name.padEnd(16),h.v,'點',h.i/3,'三角'); await b.close();
