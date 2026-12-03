// {% raw %}
/* ================= 斗安鄉：路牌與號誌、聚落街道的人行道（粗略的第一版） =================
   照交通部《道路交通標誌標線號誌設置規則》的顏色與形狀（黃底黑框菱形＝警告、白底紅框圓形＝速限、藍底＝指示、
   八角形＝停車再開、黑黃交叉叉形柱＝鐵路平交道），但只做形狀與顏色，不做細部圖案（這個比例尺看不出來）。
   位置全部從已經算好的道路／鐵道線形自動算出：山路（縣道）實際轉彎處放反光鏡與彎路警告、道路與道路的實際交叉點
   放號誌燈或停車再開標誌、道路與鐵道的實際交叉點放平交道告警與鋪面、隧道兩端洞口放告示——路線改了這些會跟著動，
   不用手動維護列點。人行道只做在聚落內的「街」（cls st）：路緣墊高、鋪面、行道樹、路口導盲磚與緣石斜坡。
   連鐵軌本身在聚落路口／平交道處也鋪平，讓路面看起來是連續的，不會被路基擋住。 */
{ const {segD,RAIL,TRUNK,RAIL_TUNNEL,h2}=TWP, E0=TWP.E0, railS=TWP.railS;
  // local copies of 19-land.js's mergeGeo/reflect helpers: those are declared inside their own block there (ES module
  // scoping doesn't hoist a block-scoped function out to the rest of the module), so this file keeps its own copies
  // rather than depending on a binding that may not actually be visible here.
  const mergeGeo=gs=>{ const pos=[], nor=[], col=[]; let hasCol=false; for(const g0 of gs){ const g=g0.index?g0.toNonIndexed():g0; pos.push(...g.attributes.position.array); nor.push(...(g.attributes.normal?g.attributes.normal.array:new Float32Array(g.attributes.position.count*3))); if(g.attributes.color){ hasCol=true; col.push(...g.attributes.color.array); } else col.push(...new Float32Array(g.attributes.position.count*3).fill(1)); }
    const out=new THREE.BufferGeometry(); out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); if(hasCol) out.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); return out; };
  const reflect=o=>{ o.traverse(m=>m.layers.enable(outdoorReflection.layer)); };
  const yAt=(x,z)=>TWP.heightAt(x,z)-E0;
  const parts=[], textPlanes=[];
  const colorize=(g,hex)=>{ const c=new THREE.Color(hex), n=g.attributes.position.count, a=new Float32Array(n*3); for(let i=0;i<n;i++) a.set([c.r,c.g,c.b],i*3); g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; };
  const put=(g,hex,x,y,z,yaw)=>{ g=g.index?g.toNonIndexed():g; colorize(g,hex); if(yaw) g.rotateY(yaw); g.translate(x,y,z); parts.push(g); };
  // a flat upright plate from 2D points (local x = across, local y = up); default faces +z, put()'s yaw turns it to face a direction
  const plate=(pts,depth=.03)=>{ const s=new THREE.Shape(); s.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) s.lineTo(pts[i][0],pts[i][1]); s.closePath(); return new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false}); };
  const diamond=hw=>plate([[0,hw],[hw,0],[0,-hw],[-hw,0]]);
  const circleP=(r,n=16)=>{ const pts=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; pts.push([Math.sin(a)*r,Math.cos(a)*r]); } return plate(pts); };
  const octagon=r=>{ const pts=[]; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+Math.PI/8; pts.push([Math.sin(a)*r,Math.cos(a)*r]); } return plate(pts); };
  const rectP=(w,h)=>plate([[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]]);
  // a warning sign: yellow diamond with a black border band, on a pole; a regulatory sign: white circle red border; a guide
  // sign: blue rectangle (a text plane is added on top separately where it needs real words, e.g. a speed number or a name)
  const sign=(x,z,yaw,kind,h=2.3)=>{ const y=yAt(x,z);
    put(new THREE.CylinderGeometry(.045,.045,h,6),0x8e8f8c,x,y+h/2,z,0);
    const cx=x+Math.sin(yaw)*.02, cz=z+Math.cos(yaw)*.02;   // tiny offset so the plate never z-fights the pole
    if(kind==='warn'){ put(diamond(.42),0x1c1a18,cx,y+h-.02,cz,yaw); put(diamond(.34),0xe8b823,cx,y+h-.01,cz+.001,yaw); }
    else if(kind==='speed'){ put(circleP(.33),0xb3272d,cx,y+h-.02,cz,yaw); put(circleP(.27),0xf2efe6,cx,y+h-.01,cz+.001,yaw); }
    else if(kind==='stop'){ put(octagon(.34),0xffffff,cx,y+h-.02,cz,yaw); put(octagon(.29),0xb3272d,cx,y+h-.01,cz+.001,yaw); }
    else if(kind==='guide'){ put(rectP(.9,.5),0xe8e6e0,cx,y+h-.25,cz,yaw); put(rectP(.84,.44),0x1f5fa8,cx,y+h-.25,cz+.001,yaw); }
    return {x:cx,y:y+h-(kind==='guide'?.25:.02),z:cz,yaw}; };
  // text on a sign face: its own small plane (needs a real texture, so it can't share the merged vertex-colour geometry)
  const textCache=new Map();
  const textPlane=(text,w,h,fg,bg,at,yaw)=>{ const key=text+'|'+fg+bg;
    let tex=textCache.get(key); if(!tex){ tex=textCanvas(256,Math.round(256*h/w),(g,cw,ch)=>{ g.fillStyle=bg; g.fillRect(0,0,cw,ch); g.fillStyle=fg; g.font=`bold ${Math.round(ch*.6)}px "Noto Serif TC","PingFang TC",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,cw/2,ch/2+ch*.03); }); textCache.set(key,tex); }
    const m=new THREE.MeshBasicMaterial({map:tex}), mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
    mesh.position.set(at.x+Math.sin(yaw)*.004,at.y,at.z+Math.cos(yaw)*.004); mesh.rotation.y=yaw; textPlanes.push(mesh); return mesh; };
  // a convex traffic mirror on a bent arm, angled to look back into the bend
  const mirror=(x,z,yaw,tilt=0)=>{ const y=yAt(x,z), h=2.1;
    put(new THREE.CylinderGeometry(.045,.045,h,6),0x8e8f8c,x,y+h/2,z,0);
    put(new THREE.CylinderGeometry(.02,.02,.5,5),0x6f7170,x,y+h+.05,z,0);
    const g=new THREE.CylinderGeometry(.34,.34,.045,14); g.rotateX(Math.PI/2+tilt); put(g,0xcfd6d8,x+Math.sin(yaw)*.3,y+h+.3,z+Math.cos(yaw)*.3,yaw);
    put(new THREE.TorusGeometry(.34,.025,6,16),0x3a3a3a,x+Math.sin(yaw)*.3,y+h+.3,z+Math.cos(yaw)*.3,yaw); };
  // a railway crossbuck: a white board with a red-lettered X, on a post — every level crossing in Taiwan must have one
  const crossbuck=(x,z,yaw)=>{ const y=yAt(x,z), h=1.9;
    put(new THREE.CylinderGeometry(.05,.05,h,6),0xffffff,x,y+h/2,z,0);
    for(const a of [.5,-.5]){ const g=new THREE.BoxGeometry(1.5,.16,.04); g.rotateZ(a); put(g,0xffffff,x,y+h,z,yaw); }
    return {x,y:y+h,z,yaw}; };
  const pointAt=(S,t)=>{ const i=Math.max(0,Math.min(S.length-1,Math.round(t*(S.length-1)))); return S[i]; };
  const norm=([x,z])=>{ const l=Math.hypot(x,z)||1; return [x/l,z/l]; };
  const segX=(a1,b1,a2,b2)=>{ const x1=a1[0],z1=a1[1],x2=b1[0],z2=b1[1],x3=a2[0],z3=a2[1],x4=b2[0],z4=b2[1];
    const d=(x1-x2)*(z3-z4)-(z1-z2)*(x3-x4); if(Math.abs(d)<1e-9) return null;
    const t=((x1-x3)*(z3-z4)-(z1-z3)*(x3-x4))/d, u=((x1-x3)*(z1-z2)-(z1-z3)*(x1-x2))/d;
    if(t<-1e-6||t>1+1e-6||u<-1e-6||u>1+1e-6) return null; return {x:x1+t*(x2-x1),z:z1+t*(z2-z1),t,u}; };

  const ROADS=TWP.ROADS, SPEED={p:50,c:40,i:30,v:30,st:30}, SPEEDNAME={p:'省道',c:'縣道'};

  // ---- 1. 山路（縣道）實際轉彎處：反光鏡＋彎路警告牌，只挑真正的髮夾彎（轉角接近迴轉），並且彼此隔開一段距離，
  // 免得像 c25 這種之字形爬坡路每一小段轉彎都放一支（A* 之字路線本身的碎小轉折很多，不代表每處都該放鏡子）
  const hairpinSpots=[];
  for(const R of ROADS.filter(r=>r.cls==='c')){ const P=R.P;
    for(let i=1;i<P.length-1;i++){ const a=P[i-1], b=P[i], c=P[i+1];
      const d1=norm([b[0]-a[0],b[1]-a[1]]), d2=norm([c[0]-b[0],c[1]-b[1]]), cross=d1[0]*d2[1]-d1[1]*d2[0], dot=d1[0]*d2[0]+d1[1]*d2[1], ang=Math.atan2(cross,dot);
      if(Math.abs(ang)<Math.PI*.83) continue;   // ~150°，接近迴轉的真髮夾彎才算
      if(hairpinSpots.some(s=>Math.hypot(s[0]-b[0],s[1]-b[1])<90)) continue;   // 隔開至少 90m，一段彎路只放一支
      hairpinSpots.push(b);
      const avg=norm([d1[0]+d2[0],d1[1]+d2[1]]), side=ang>0?1:-1, outN=[avg[1]*side,-avg[0]*side], hw=R.w/2;
      const mx=b[0]+outN[0]*(hw+1.4), mz=b[1]+outN[1]*(hw+1.4), facing=Math.atan2(-(b[0]-mx),-(b[1]-mz));
      mirror(mx,mz,facing);
      const apx=b[0]-d1[0]*6, apz=b[1]-d1[1]*6, sYaw=Math.atan2(d1[0],d1[1]);
      sign(apx+outN[0]*(hw+.6),apz+outN[1]*(hw+.6),sYaw,'warn',2.1); } }

  // ---- 2. 道路與道路的實際交叉點：省道／縣道／街相交放跨越式號誌燈，小路接大路放停車再開
  const major=r=>r.cls==='p'||r.cls==='c'||r.cls==='st';
  const junctions=[]; const seen=new Set();
  for(let i=0;i<ROADS.length;i++) for(let j=i+1;j<ROADS.length;j++){ const A=ROADS[i], B=ROADS[j]; if(A.id===B.id) continue;
    for(let ai=0;ai<A.P.length-1;ai++) for(let bi=0;bi<B.P.length-1;bi++){ const x=segX(A.P[ai],A.P[ai+1],B.P[bi],B.P[bi+1]); if(!x) continue;
      const key=Math.round(x.x/6)+','+Math.round(x.z/6); if(seen.has(key)) continue; seen.add(key);
      junctions.push({x:x.x,z:x.z,A,B}); } }
  const nearestSeg=(R,x,z)=>{ let bi=0, bd=1e9; for(let i=0;i<R.P.length-1;i++){ const [d]=segD(x,z,R.P[i][0],R.P[i][1],R.P[i+1][0],R.P[i+1][1]); if(d<bd){ bd=d; bi=i; } } return [R.P[bi],R.P[bi+1]]; };
  for(const J of junctions){ const {x,z,A,B}=J, y=yAt(x,z);
    if(major(A)&&major(B)){
      // a signal gantry: a beam on two posts spanning the wider of the two roads, with hanging signal heads
      const main=A.w>=B.w?A:B, hw=main.w/2+1.2, span=hw*2;
      const [a,b]=nearestSeg(main,x,z), dir=norm([b[0]-a[0],b[1]-a[1]]), nx=-dir[1], nz=dir[0], beamH=5.6;
      for(const s of [-1,1]) put(new THREE.CylinderGeometry(.09,.1,beamH,8),0x6f7170,x+nx*hw*s,y+beamH/2,z+nz*hw*s,0);
      const beamYaw=Math.atan2(dir[0],dir[1]); put(new THREE.CylinderGeometry(.08,.08,span,8),0x6f7170,x,y+beamH,z,beamYaw+Math.PI/2);
      const heads=Math.max(2,Math.round(span/4));
      for(let k=0;k<heads;k++){ const t=(k+.5)/heads-.5, hx=x+nx*hw*2*t, hz=z+nz*hw*2*t;
        put(new THREE.BoxGeometry(.3,.75,.22),0x2a2b29,hx,y+beamH-.55,hz,beamYaw);
        put(new THREE.SphereGeometry(.09,8,6),0xcc2a2a,hx,y+beamH-.33,hz+.14*Math.cos(beamYaw),0);
        put(new THREE.SphereGeometry(.09,8,6),0xd8c23a,hx,y+beamH-.55,hz,0);
        put(new THREE.SphereGeometry(.09,8,6),0x3aa05a,hx,y+beamH-.77,hz,0); }
      // a route/speed sign on one of the posts
      const info=sign(x+nx*hw,z+nz*hw,beamYaw,'speed',2.6); textPlane(String(SPEED[main.cls]),.3,.3,'#1a1a1a','#f2efe6',info,beamYaw);
    } else if(!major(A)||!major(B)){
      const big=major(A)?A:B, off=big.w/2+1.4, [a,b]=nearestSeg(big,x,z), dir=norm([b[0]-a[0],b[1]-a[1]]);
      sign(x+dir[1]*off*(h2(x,z)>.5?1:-1),z-dir[0]*off*(h2(x,z)>.5?1:-1),Math.atan2(dir[0],dir[1])+Math.PI,'stop',2.2); } }

  // ---- 3. 道路與鐵道的實際交叉點：平交道叉形柱＋警告牌，鐵軌本身在這裡鋪平，不被路基擋住
  const crossingSpots=[];
  for(const LINE of [RAIL,TRUNK]) for(const R of ROADS){ for(let ri=0;ri<R.P.length-1;ri++) for(let li=0;li<LINE.length-1;li++){
      const x=segX(R.P[ri],R.P[ri+1],LINE[li],LINE[li+1]); if(!x) continue;
      if(crossingSpots.some(s=>Math.hypot(s[0]-x.x,s[1]-x.z)<25)) continue; crossingSpots.push([x.x,x.z]);
      const S=railS&&LINE===RAIL?railS:null; const near=S?S.reduce((b,s)=>Math.hypot(s.x-x.x,s.z-x.z)<Math.hypot(b.x-x.x,b.z-x.z)?s:b,S[0]):null;
      const ry=near?near.y:yAt(x.x,x.z);
      const rdx=norm([R.P[ri+1][0]-R.P[ri][0],R.P[ri+1][1]-R.P[ri][1]]), rw=R.w/2+.5;
      // a flat paved strip across the rail bed, at railhead height, the width of the road and wide enough to cover the ballast
      const pg=new THREE.BoxGeometry(rw*2,.1,7); put(pg,0x6a665c,x.x,ry+.05,x.z,Math.atan2(rdx[0],rdx[1]));
      for(const side of [-1,1]){ const cx=x.x+rdx[0]*rw*1.6*side, cz=x.z+rdx[1]*rw*1.6*side, cyaw=Math.atan2(rdx[0]*side,rdx[1]*side)+Math.PI;
        crossbuck(cx,cz,cyaw); sign(cx+rdx[0]*side*1.3,cz+rdx[1]*side*1.3,cyaw,'warn',2.2); } } }

  // ---- 4. 隧道兩端洞口：隧道名告示＋請開大燈
  if(railS&&RAIL_TUNNEL) for(const [ta,tb] of RAIL_TUNNEL){ const idx=[]; railS.forEach((s,i)=>{ if(s.seg>=ta&&s.seg<=tb) idx.push(i); }); if(!idx.length) continue;
    for(const i of [idx[0],idx[idx.length-1]]){ const s=railS[i], yaw=Math.atan2(-s.tz,s.tx);
      const info=sign(s.x+Math.cos(yaw)*2.2,s.z-Math.sin(yaw)*2.2,yaw,'guide',2.6);
      textPlane('請開大燈',.7,.4,'#ffffff','#1f5fa8',info,yaw); } }

  // ---- 5. 速限牌：每條主要道路起點附近放一支；崁頂崩崖附近放落石警告（取最近的路）
  for(const R of ROADS.filter(r=>SPEED[r.cls]&&r.P.length>1)){ const [ax,az]=R.P[0], [bx,bz]=R.P[1], dir=norm([bx-ax,bz-az]), hw=R.w/2;
    const info=sign(ax+dir[1]*(hw+.8),az-dir[0]*(hw+.8),Math.atan2(dir[0],dir[1])+Math.PI/2,'speed',2.3); textPlane(String(SPEED[R.cls]),.26,.26,'#1a1a1a','#f2efe6',info,Math.atan2(dir[0],dir[1])+Math.PI/2); }
  { const kd=TWP.place('s1951'); if(kd){ let best=null, bd=1e9; for(const R of ROADS) for(let i=0;i<R.P.length-1;i++){ const [d]=segD(kd.x,kd.z,R.P[i][0],R.P[i][1],R.P[i+1][0],R.P[i+1][1]); if(d<bd){ bd=d; best={R,i}; } }
    if(best&&bd<250){ const R=best.R, i=best.i, a=R.P[i], b=R.P[i+1], dir=norm([b[0]-a[0],b[1]-a[1]]), hw=R.w/2;
      sign(kd.x+dir[1]*(hw+.6),kd.z-dir[0]*(hw+.6),Math.atan2(dir[0],dir[1])+Math.PI/2,'warn',2.1); } } }

  // ---- 6. 聚落街道的人行道：路緣墊高、不同鋪面、行道樹、路口導盲磚
  for(const R of ROADS.filter(r=>r.cls==='st'&&r.S)){ const S=R.S, hw=R.w/2, sw=2, curbH=.15;
    for(const side of [-1,1]){ const pos=[],col=[],idx=[]; const c=new THREE.Color(0xc7bfa9), cCurb=new THREE.Color(0x9c978d);
      S.forEach((s,i)=>{ if(s.skip) return; const nx=-s.tz*side, nz=s.tx*side, base=s.y;
        for(const [o,y,col3] of [[hw+.05,base,cCurb],[hw+.08,base+curbH,cCurb],[hw+.08,base+curbH,c],[hw+.08+sw,base+curbH,c]]){
          pos.push(s.x+nx*o,y,s.z+nz*o); col.push(col3.r,col3.g,col3.b); }
        if(i<S.length-1&&!S[i].skip&&!S[i+1].skip){ const a=i*4; for(let j=0;j<3;j++) idx.push(a+j,a+j+4,a+j+1,a+j+1,a+j+4,a+j+5); } });
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals(); parts.push(g);
      // street trees every ~14m, a plain low-poly trunk + canopy
      let acc=0; for(let i=1;i<S.length;i++){ const s=S[i]; acc+=Math.hypot(s.x-S[i-1].x,s.z-S[i-1].z); if(acc<14||s.skip) continue; acc=0; if(h2(s.x,s.z)<.2) continue;
        const nx=-s.tz*side, nz=s.tx*side, tx=s.x+nx*(hw+.08+sw+.6), tz=s.z+nz*(hw+.08+sw+.6), ty=s.y;
        put(new THREE.CylinderGeometry(.09,.12,1.6,6),0x5a4634,tx,ty+.8,tz,0);
        put(new THREE.SphereGeometry(1.1,7,6),0x3f6b3a,tx,ty+2.1,tz,0); } } }
  // tactile paving (a short yellow strip) across each sidewalk at a computed road junction on a street
  for(const J of junctions){ if(J.A.cls!=='st'&&J.B.cls!=='st') continue; const R=J.A.cls==='st'?J.A:J.B; if(!R.S) continue;
    let near=R.S[0], bd=1e9; for(const s of R.S){ const d=Math.hypot(s.x-J.x,s.z-J.z); if(d<bd){ bd=d; near=s; } } if(bd>14) continue;
    const hw=R.w/2, sw=2; for(const side of [-1,1]){ const nx=-near.tz*side, nz=near.tx*side;
      const g=new THREE.BoxGeometry(.5,.02,sw*.9); g.rotateY(Math.atan2(near.tx,near.tz)); put(g,0xd9a62a,near.x+nx*(hw+.08+sw/2),near.y+.17,near.z+nz*(hw+.08+sw/2),0);
      // curb ramp: a short sloped wedge dropping the curb back to road height, right at the crossing
      const rl=.6, cg=new THREE.BoxGeometry(rl,.15,.5); cg.translate(0,-.075,0); cg.rotateZ(-Math.PI/10); cg.rotateY(Math.atan2(near.tx,near.tz));
      put(cg,0x9c978d,near.x+nx*(hw+.1),near.y+.08,near.z+nz*(hw+.1),0); } }

  const sg=new THREE.Mesh(mergeGeo(parts),new THREE.MeshLambertMaterial({vertexColors:true})); sg.receiveShadow=true; scene.add(sg); reflect(sg);
  for(const m of textPlanes){ scene.add(m); reflect(m); }
}
// {% endraw %}
