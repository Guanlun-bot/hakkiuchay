// 從推定圖抽出 2026 年的店家和設施 → /tmp/douan-shops.json（make-life.py 要用）。用法：node shops-export.mjs（要 playwright）
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT?pathToFileURL(process.env.PLAYWRIGHT).href:'playwright'), here=path.dirname(fileURLToPath(import.meta.url));
const l=fs.readFileSync(path.join(here,'../../douan-map.html'),'utf8').split('\n'), i=l.findIndex(q=>q.startsWith('buildHH();'));
l[i]+=`;window.__F=()=>FAC.filter(f=>!GONE26.has(f[2])).map(f=>{const o=FAC2026[f[2]];return [f[0],f[1],o&&o[0]||f[2],f[3],f[4],{}]}).concat(FAC26.map(f=>[f[0],f[1],f[2],f[3],f[4],f[6]||{}]));`;
fs.writeFileSync('/tmp/shops-map.html',l.join('\n')); const b=await chromium.launch({executablePath:fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined}), p=await b.newPage();
await p.goto('file:///tmp/shops-map.html'); await p.waitForFunction(()=>window.__F,null,{timeout:60000}); const F=await p.evaluate(()=>window.__F()); fs.writeFileSync('/tmp/douan-shops.json',JSON.stringify(F)); console.log('店家和設施',F.length); await b.close();
