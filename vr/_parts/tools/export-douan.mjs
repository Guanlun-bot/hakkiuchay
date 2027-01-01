// 斗安推定圖 → 遊戲資料（新路線圖第 1 步）
// 讀 vr/douan-map.html（claude.ai《斗安東半部土地利用推定圖》的複本），在無頭瀏覽器裡跑一次，把它產生的地理資料存成：
//   vr/douan/data.json  道路、鐵道、河道、建築、設施、地名等向量資料（單位：公里，x 往東、y 往南；學鳩齋在 meta.house）
//   vr/douan/grid.bin   20 公尺格網：每格 [地面代碼 Uint8][海拔 Int16，0.1 公尺；-32768＝圖上只寫「山地／丘陵」][地形起伏 Int16，公尺]
// 用法：node vr/_parts/tools/export-douan.mjs   （需要 playwright 與 Chrome；可設 CHROME 路徑）
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(here,'../../..');
const src=fs.readFileSync(path.join(root,'vr/douan-map.html'),'utf8');
const hook=`window.__DOUAN=(()=>{const g=f=>{try{return f()}catch(e){return null}};return{BL,ROADS,RNAME:g(()=>RNAME),STR,FARM,PLZ,BAM,PONDS,GRAVES,TREE:g(()=>TREE),BRG,BR20,BR20b,RAIL,ST20,FAC,CENTRES,TOWNLAB:g(()=>TOWNLAB),LAB:g(()=>LAB),NAMED,TRAIL,ROPE:g(()=>ROPE),THR,MS,LEVEE:g(()=>LEVEE),M,mEl,INFO,BADDR,X0,WK,HK,FP,XUZHAI}})();`;
const lines=src.split('\n'), k=lines.findIndex(l=>l.startsWith('buildHH();')); if(k<0) throw new Error('找不到 buildHH();');
lines[k]+=hook; { const i=lines.findIndex(l=>l.startsWith(' function* pvDraw')); if(i>0) lines[i]='window.__PV=()=>{pvInit();const o=[];for(const k of PVK)if(k!==PVWET)o.push(...pvRows(k));return o};'+lines[i]; }   /* 光電板的程式在另一個範圍裡 */
 const tmp=path.join(root,'_site-vr'); fs.mkdirSync(tmp,{recursive:true}); const tf=path.join(tmp,'douan-export.html'); fs.writeFileSync(tf,lines.join('\n'));
const req=createRequire(import.meta.url), PW=process.env.PLAYWRIGHT||(fs.existsSync('/opt/npm-tools/node_modules/playwright/index.mjs')?'/opt/npm-tools/node_modules/playwright/index.mjs':req.resolve('playwright'));
const {chromium}=await import(PW);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage();
pg.on('pageerror',e=>console.error('page error:',e.message));
await pg.goto('file://'+tf); await pg.waitForFunction(()=>window.__DOUAN&&window.__PV,null,{timeout:60000});
const out=await pg.evaluate(()=>{const D=window.__DOUAN,M=D.M,r=v=>Math.round(v*1e4)/1e4,P=L=>L.map(p=>[r(p[0]),r(p[1])]);
  const nm=new Map();D.NAMED.forEach(o=>nm.set(o.L,o.n));
  const LU=Object.keys(D.INFO),luI=new Map(LU.map((c,i)=>[c,i+1]));
  const bl=D.BL.map(b=>{const o=b[6]||{},fp=D.FP[b[2]]||[0.012,0.012],a=D.BADDR.get(b);return[r(b[0]),r(b[1]),b[2],Math.round(b[3]*1000)/1000,r(o.w||fp[0]),r(o.h||fp[1]),b[4]||'',a?a.road+a.no+'號':'',o.school||'']});
  const data={meta:{unit:'km',x:'east',y:'south',x0:D.X0,y0:0,wk:D.WK,hk:D.HK,cell:0.02,house:D.XUZHAI,houseFace:'north',lu:LU.map(c=>[c,D.INFO[c][0],D.INFO[c][2]]),
     bl:['x','y','type','angle(rad, facing=[cos,sin])','w(across)','h(depth)','tag','address','school']},
   roads:D.ROADS.map(([c,L],i)=>({cls:c,name:(D.RNAME&&D.RNAME[i])||nm.get(L)||'',P:P(L)})),
   streets:D.STR.map(([L,w,k])=>({kind:k,w:r(w),name:nm.get(L)||'',P:P(L)})),
   farm:D.FARM.map(L=>({name:nm.get(L)||'',P:P(L)})),
   trails:(D.TRAIL||[]).map(P),levee:(D.LEVEE||[]).map(P),bridges:D.BRG,
   rail:{shanhai:P(D.BR20),shanhaiB:P(D.BR20b),trunk:P(D.RAIL),stations:D.ST20.map(s=>[s[0],r(s[1]),r(s[2]),s[3]||''])},
   water:{main:D.THR.map(P),streams:D.MS.map(([L,w])=>({w,P:P(L)})),nc:P(M.NC),sc:P(M.SC),kc:P(M.KC),ht:P(M.HT),qz:P(M.QZ),canals:[M.C0,M.C1,M.C2,M.C3,M.MC].map(P),ponds:D.PONDS},
   buildings:bl,plazas:D.PLZ,bamboo:D.BAM,trees:(D.TREE||[]).map(t=>Array.isArray(t)?t.map(v=>typeof v==='number'?r(v):v):t),graves:D.GRAVES,
   fac:D.FAC.map(f=>[f[0],f[1],f[2],r(f[3]),r(f[4]),f[5]||'']),
   places:{centres:D.CENTRES,town:D.TOWNLAB,labels:D.LAB},
   pv:(window.__PV?window.__PV():[]).map(q=>[r(q[0]),r(q[1]),Math.round(q[2]*1000)/1000]),   /* 2026 年的光電板：每排一片，[x, y, 角度] */
   rope:D.ROPE?{A:D.ROPE.A,B:D.ROPE.B,towers:D.ROPE.T}:null};
  const nx=Math.round(D.WK/0.02),ny=Math.round(D.HK/0.02),buf=new ArrayBuffer(nx*ny*5),dv=new DataView(buf);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=D.X0+(i+.5)*0.02,y=(j+.5)*0.02,c=M.lu(x,y),e=M.elev(x,y),o=(j*nx+i)*5;
   dv.setUint8(o,luI.get(c)||0);dv.setInt16(o+1,typeof e==='number'&&isFinite(e)?Math.round(e*10):-32768,true);
   const hi=typeof e!=='number'||!isFinite(e);dv.setInt16(o+3,hi?Math.round(D.mEl(x,y)):0,true)}
  data.meta.grid={nx,ny,cell:0.02,bytes:'lu u8, elev i16 (0.1 m, -32768 = upland), relief i16 (m, upland only), little-endian'};
  let s='';const u8=new Uint8Array(buf);for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));
  return{data,grid:btoa(s)}});
await b.close();
fs.writeFileSync(path.join(root,'vr/douan/data.json'),JSON.stringify(out.data));
fs.writeFileSync(path.join(root,'vr/douan/grid.bin'),Buffer.from(out.grid,'base64'));
const d=out.data;console.log('建築',d.buildings.length,'設施',d.fac.length,'道路',d.roads.length,'街巷',d.streets.length,'農路',d.farm.length,'格網',d.meta.grid.nx+'×'+d.meta.grid.ny);
