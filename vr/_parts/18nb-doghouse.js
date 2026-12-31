// {% raw %}
/* ================= 小黑的狗屋 =================
   前埕靠東牆、大門和雞舍中間，跟雞舍「五徳居」同一套樣子：石勒腳、木柱、花窗、雀替、紅瓦、綠釉花磚脊、燕尾。木作和瓦在 vr/fowl.bin 的 coop.den（tools/coop-model.js 最後一段排的），
   由 18s-coop.js 跟雞舍一起放進來；這裡是石勒腳、匾、墊碗的石頭，還有狗進出的位置。匾上的字是後台 texts 的 dog1 標題，說明文字是 dogden。
   DOGDEN：狗躺的地方和進門前站的地方，18n-cats.js 的狗照這裡進出。 */
for(const [key,title,body] of [['dogden','狗屋','小黑的家，跟雞舍請同一班師傅做的：花窗、紅瓦、綠釉花磚的屋脊，裡面鋪著稻草。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
const DOGDEN=(()=>{
  const X0=51.75,X1=52.87,ZC=15,HW=.53,tag={type:'dogden'}, name=()=>String(VRT.dog1?.title||'小黑');
  const slab=(x0,x1,y0,y1,z0,z1,m)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m); o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); o.castShadow=o.receiveShadow=true; o.userData=tag; scene.add(o); pickables.push(o); };
  slab(X0-.05,X1+.02,0,.082,ZC-HW-.05,ZC+HW+.05,stoneCourse); slab(X0-.20,X0-.05,0,.04,ZC-.30,ZC+.30,stoneCourse);
  const BX=X0-.33, BZ=ZC-.78; slab(BX-.15,BX+.15,0,.06,BZ-.15,BZ+.15,stoneCourse);
  // 匾：跟全宅的匾一樣從右寫到左
  { const cv=document.createElement('canvas'); cv.width=640; cv.height=220; const q=cv.getContext('2d'), t=new THREE.CanvasTexture(cv), draw=()=>{ q.fillStyle='#7a5a2e'; q.fillRect(0,0,640,220); q.fillStyle='#1f1915'; q.fillRect(14,14,612,192); q.fillStyle='#c9a45c'; q.font='158px Reisho,ReishoFull'; q.textAlign='center'; q.textBaseline='middle'; [...name()].slice(0,3).reverse().forEach((c,i,L)=>q.fillText(c,320+(i-(L.length-1)/2)*200,116)); t.needsUpdate=true; };
    t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; draw(); LATE.push(document.fonts.load('40px Reisho',name()).then(draw).catch(()=>{}));
    const p=new THREE.Mesh(new THREE.PlaneGeometry(.286,.098),new THREE.MeshStandardMaterial({map:t,roughness:.6})); p.rotation.y=-Math.PI/2; p.position.set(X0-.2235,.72,ZC); p.userData=tag; scene.add(p); pickables.push(p); }
  OB(X0-.06,X1+.2,ZC-HW-.08,ZC+HW+.08); OB(BX-.15,BX+.15,BZ-.15,BZ+.15);
  return {x:52.14,z:ZC,h:.125,yaw:-Math.PI/2,ap:{x:51.05,z:ZC},bowl:{x:BX,z:BZ}}; })();
// {% endraw %}
