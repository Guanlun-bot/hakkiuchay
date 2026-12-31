// {% raw %}
/* ================= 小黑的狗屋 =================
   前埕靠東牆、大門和雞舍中間，跟雞舍「五徳居」同一套樣子：石勒腳、木柱、花窗、雀替、紅瓦、綠釉花磚脊、燕尾。木作和瓦在 vr/fowl.bin 的 coop.den（tools/coop-model.js 最後一段排的），
   由 18s-coop.js 跟雞舍一起放進來；這裡是石勒腳、匾、狗進出的位置，還有圍牆邊的飼料盆和水盆。匾上的字是後台 texts 的 dog1 標題，說明文字是 dogden。
   DOGDEN：狗躺的地方和進門前站的地方，18n-cats.js 的狗照這裡進出。
   DOGMEAL：圍牆邊一塊石頭上兩個盆。food 是飼料還剩多少（0～1），call 是有人正在餵；貞姨的「餵狗」在 18s-coop.js，吃的人在 18n-cats.js。 */
for(const [key,title,body] of [['dogden','狗屋','小黑的家，跟雞舍請同一班師傅做的：花窗、紅瓦、綠釉花磚的屋脊，裡面鋪著稻草。'],['dogbowl','小黑的飯碗和水碗','貞姨早晚各餵一次，順便換水。盆裡是糙米飯拌番薯、南瓜和水煮蛋。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
const DOGDEN=(()=>{
  const X0=51.75,X1=52.87,ZC=15,HW=.53,tag={type:'dogden'}, name=()=>String(VRT.dog1?.title||'小黑');
  const slab=(x0,x1,y0,y1,z0,z1,m)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m); o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); o.castShadow=o.receiveShadow=true; o.userData=tag; scene.add(o); pickables.push(o); };
  slab(X0-.05,X1+.02,0,.082,ZC-HW-.05,ZC+HW+.05,stoneCourse); slab(X0-.20,X0-.05,0,.04,ZC-.30,ZC+.30,stoneCourse);
  // 匾：跟全宅的匾一樣從右寫到左
  { const cv=document.createElement('canvas'); cv.width=1280; cv.height=440; const q=cv.getContext('2d'), t=new THREE.CanvasTexture(cv), FS=316;
    // 隸書字型沒有「黑」，只有「黒」：寫「黒」，再把上半的格子改成左右各一點（座標是字型的千分格）
    const HEI={wipe:[[280,455],[280,628],[420,640],[505,680],[655,680],[650,470],[420,455]], win:[[[284,640],[408,652],[414,486],[318,480]],[[514,676],[650,672],[630,494],[510,490]]], dot:[[[322,622],[352,626],[392,540],[364,520]],[[604,652],[632,634],[570,538],[546,556]]]};
    const glyph=(c,x)=>{ const w=q.measureText(c==='黑'?'黒':c).width, l=x-w/2, b=220+FS*.36; q.fillStyle='#c9a45c'; q.fillText(c==='黑'?'黒':c,l,b); if(c!=='黑') return;
      const poly=(P,f)=>{ q.fillStyle=f; q.beginPath(); P.forEach(([a,e])=>q.lineTo(l+a*FS/1000,b-e*FS/1000)); q.fill(); }; poly(HEI.wipe,'#c9a45c'); HEI.win.forEach(P=>poly(P,'#1f1915')); HEI.dot.forEach(P=>poly(P,'#c9a45c')); };
    const draw=()=>{ q.fillStyle='#7a5a2e'; q.fillRect(0,0,1280,440); q.fillStyle='#1f1915'; q.fillRect(28,28,1224,384); q.font=`${FS}px Reisho,ReishoFull`; q.textAlign='left'; q.textBaseline='alphabetic'; [...name()].slice(0,3).reverse().forEach((c,i,L)=>glyph(c,640+(i-(L.length-1)/2)*400)); t.needsUpdate=true; };
    const LT=name().replace(/黑/g,'黒');
    t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; draw(); LATE.push(Promise.all([document.fonts.load('40px Reisho',LT),document.fonts.load('40px ReishoFull',LT)]).then(draw).catch(()=>{}));
    const p=new THREE.Mesh(new THREE.PlaneGeometry(.286,.098),new THREE.MeshStandardMaterial({map:t,roughness:.6})); p.rotation.y=-Math.PI/2; p.position.set(X0-.2235,.72,ZC); p.userData=tag; scene.add(p); pickables.push(p); }
  OB(X0-.06,X1+.2,ZC-HW-.08,ZC+HW+.08);
  return {x:52.14,z:ZC,h:.125,yaw:-Math.PI/2,ap:{x:51.05,z:ZC}}; })();
const DOGMEAL=(()=>{
  const X=52.62, ZF=16.35, ZW=16.77, tag={type:'dogbowl'}, H=.05, M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.45});
  const put=(g,m,x,y,z)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; o.userData=tag; scene.add(o); pickables.push(o); return o; };
  put(new THREE.BoxGeometry(.36,H,.86),stoneCourse,X,H/2,(ZF+ZW)/2); OB(X-.16,X+.24,ZF-.22,ZW+.22);
  // 兩個盆：跟雞舍裡的水盆同一種褐釉
  const pr=[[0,0],[.095,0],[.12,.015],[.14,.06],[.145,.075],[.132,.075],[.12,.05],[.08,.022],[0,.022]].map(q=>new THREE.Vector2(...q)), glaze=M(0x6b4a34); glaze.side=THREE.DoubleSide; for(const z of [ZF,ZW]) put(new THREE.LatheGeometry(pr,28),glaze,X,H,z);
  { const w=put(new THREE.CircleGeometry(.125,28).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x86aaa8,roughness:.08}),X,H+.056,ZW); w.castShadow=false; }
  // 飯：一小堆米，上面有番薯、南瓜和蛋；吃掉多少就矮多少
  const g=new THREE.Group(); g.position.set(X,H+.02,ZF); scene.add(g); ZL_DYN.push(g); { let sd=7; const R=()=>(sd=(sd*16807)%2147483647)/2147483647, top=r=>.046*(1-r*r/.0144)+.010, add=(geo,col,n,sc,up)=>{ const m=new THREE.InstancedMesh(geo,M(0xffffff),n), t=new THREE.Object3D(), c=new THREE.Color(); m.material.roughness=.75; for(let i=0;i<n;i++){ const a=i*2.4, r=.112*Math.sqrt((i+.5)/n); t.position.set(Math.cos(a)*r,top(r)+up,Math.sin(a)*r); t.rotation.set(R()*3,R()*6,R()*3); t.scale.set(...sc); t.updateMatrix(); m.setMatrixAt(i,t.matrix); m.setColorAt(i,c.set(col[i%col.length])); } m.castShadow=m.receiveShadow=true; m.userData=tag; g.add(m); };
    const d=new THREE.Mesh(new THREE.SphereGeometry(1,20,8,0,6.284,0,1.571),M(0xb08a5a)); d.scale.set(.118,.052,.118); d.userData=tag; g.add(d); add(new THREE.SphereGeometry(1,6,4),[0xcfae7c,0xbf9a66,0xdcc294],210,[.0085,.0042,.0042],0); add(new THREE.BoxGeometry(1,1,1),[0xe0892e,0xd8742a,0xe9b13c],26,[.020,.016,.018],.004); add(new THREE.SphereGeometry(1,8,6),[0xfbf6e8,0xf3c24a],10,[.014,.007,.012],.008); }
  g.visible=false; let shown=0;
  const me={x:X-.46,zf:ZF,zw:ZW,h:H,food:0,call:false,show(){ const f=Math.max(0,Math.min(1,me.food)); if(f===shown) return; shown=f; g.visible=f>.02; g.scale.set(.72+.28*f,.25+.75*f,.72+.28*f); }}; return me; })();
// {% endraw %}
