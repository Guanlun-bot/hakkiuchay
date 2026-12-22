// {% raw %}
/* ================= 宅外：稻田與大陂溪 =================
   2026-12-23：舊的全鄉地景（地形、遠山、村子、鐵道、車站、暗河、路牌、動物、舢舨、荷花池）已全部拿掉，等著照推定圖重建；
   拿掉前的完整版本在分支 archive/douan-land-2026-12-23。這裡只留稻田與河。
   The house stands in rice fields on the bank of 大陂溪. Within LAND.FIELD the paddies are cut by raised dikes you can walk;
   beyond it the same plain of rice is only painted, out to the horizon. A narrow packed-earth path separates the walls from
   the nearest paddies, a boardwalk runs from the front court to the jetty. The rice always carries ears, its colour follows
   the month; it waves in the live wind. */
// Render the outdoor scenery at reduced resolution from the mirrored viewpoint.
const outdoorReflection={
  layer:5, target:null, camera:new THREE.PerspectiveCamera(), matrix:new THREE.Matrix4(),
  forward:new THREE.Vector3(), up:new THREE.Vector3(), rotation:new THREE.Quaternion(),
  clip:[new THREE.Plane(new THREE.Vector3(0,1,0),.105)],
  strength:{value:0}, texture:{value:null}, last:-Infinity
};
function reflectOutdoors(){
  const R=outdoorReflection, time=performance.now();
  camera.updateMatrixWorld(); const eye=camera.getWorldPosition(R.eye||(R.eye=new THREE.Vector3()));   // the camera rides in the player's rig
  const visible=window.__entered&&eye.y>-.06&&window.__landOut&&window.__landOut(eye);
  if(!visible||renderer.xr.isPresenting){ R.strength.value=0; return; }
  if(typeof FPS!=='undefined'&&FPS.v<34){ R.strength.value=0; return; }
  if(time-R.last<(isTouch?520:340)) return;
  if(!R.target){
    R.target=new THREE.WebGLRenderTarget(isTouch?192:320,isTouch?108:180,{depthBuffer:true,stencilBuffer:false,samples:0});
    R.texture.value=R.target.texture;
  }
  const mirror=R.camera;
  camera.updateMatrixWorld();
  camera.getWorldQuaternion(R.rotation);
  camera.getWorldDirection(R.forward);
  R.up.set(0,1,0).applyQuaternion(R.rotation);
  R.forward.y*=-1;
  R.up.y*=-1;
  mirror.position.copy(eye);
  mirror.position.y=-.2-eye.y;
  mirror.up.copy(R.up);
  mirror.lookAt(R.forward.add(mirror.position));
  mirror.projectionMatrix.copy(camera.projectionMatrix);
  mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirror.layers.set(R.layer);
  mirror.updateMatrixWorld();
  R.matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  const previous=renderer.getRenderTarget(), planes=renderer.clippingPlanes;
  const shadows=renderer.shadowMap.enabled, xr=renderer.xr.enabled;
  try{
    renderer.xr.enabled=false;
    renderer.shadowMap.enabled=false;
    renderer.clippingPlanes=R.clip;
    renderer.setRenderTarget(R.target);
    renderer.render(scene,mirror);
    R.strength.value=1;
    R.last=time;
  }finally{
    renderer.setRenderTarget(previous);
    renderer.clippingPlanes=planes;
    renderer.shadowMap.enabled=shadows;
    renderer.xr.enabled=xr;
  }
}
const RIVER_HALF_WIDTH=9;
const LAND=(()=>{
  const C={x:19,z:9.8}, BLOCK={x0:-15.6,x1:46.9,z0:-6.6,z1:26.2}, FORE={x0:46.9,x1:53.55,z0:-4.55,z1:24.15};   // the front court with its low walls: the paths outside stop at the wall
  const YARD={x0:BLOCK.x0-1.4,x1:FORE.x1+1.4,z0:BLOCK.z0-1.4,z1:BLOCK.z1+1.4}, FIELD={x0:-195,x1:250,z0:-185,z1:205}, DIKE={dx:16,dz:12,ox:3,oz:3.8,w:.45};
  const ROAD={x0:53,x1:92,z:9.8,w:2.1}, DOCK={x0:86.5,x1:106,z0:6.6,z1:13};
  const PONDS=[];
  const GY=-.18, WATER_Y=-.125;   // shallow standing water sits just above the paddy soil
  const inBlock=(x,z)=>x>BLOCK.x0&&x<BLOCK.x1&&z>BLOCK.z0&&z<BLOCK.z1, inFore=(x,z)=>x>FORE.x0&&x<FORE.x1&&z>FORE.z0&&z<FORE.z1;
  const DRY={x0:25.2,x1:33.8,z0:26.2,z1:31};   // the laundry's drying yard behind the west wing (LDRY.yard)
  const inYard=(x,z)=>((x>YARD.x0&&x<YARD.x1&&z>YARD.z0&&z<YARD.z1)||(x>DRY.x0&&x<DRY.x1&&z>DRY.z0&&z<DRY.z1))&&!inBlock(x,z)&&!inFore(x,z);
  const onRoad=(x,z)=>x>ROAD.x0&&x<ROAD.x1&&Math.abs(z-ROAD.z)<ROAD.w, onDock=(x,z)=>x>DOCK.x0&&x<DOCK.x1&&z>DOCK.z0&&z<DOCK.z1;
  // each pond's outline wanders: a radius that changes with the angle (a few slow waves), so no pond is a circle
  PONDS.forEach((p,i)=>{ const k=[[.17,.1,.06],[.14,.12,.05],[.2,.08,.07]][i%3], f=[1.3+i,2.1+i*.7,.4+i*1.9]; p.edge=a=>p.r*(1+k[0]*Math.sin(2*a+f[0])+k[1]*Math.sin(3*a+f[1])+k[2]*Math.sin(5*a+f[2])); });
  const inPond=(x,z)=>PONDS.some(p=>{ const dx=x-p.x, dz=z-p.z, d=Math.hypot(dx,dz); return d<p.r*1.4&&d<p.edge(Math.atan2(dz,dx)); });
  const inField=(x,z)=>x>FIELD.x0&&x<FIELD.x1&&z>FIELD.z0&&z<FIELD.z1;
  const dikeX=x=>{ const u=((x-DIKE.ox)%DIKE.dx+DIKE.dx)%DIKE.dx; return Math.min(u,DIKE.dx-u); }, dikeZ=z=>{ const u=((z-DIKE.oz)%DIKE.dz+DIKE.dz)%DIKE.dz; return Math.min(u,DIKE.dz-u); };
  const onDike=(x,z)=>inField(x,z)&&!inBlock(x,z)&&!inPond(x,z)&&!noRice(x,z)&&!EXR.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)&&(dikeX(x)<DIKE.w||dikeZ(z)<DIKE.w);
  const gatePass=(x,z)=>x>BLOCK.x1-.5&&x<FORE.x1+1&&Math.abs(z-9.8)<1.65;
  const eavePass=(x,z)=>inFore(x,z)&&Math.abs(z-9.8)<1.8;
  const walk=(x,z)=>(inBlock(x,z)&&gatePass(x,z))||(!inBlock(x,z)&&(!inFore(x,z)||eavePass(x,z))&&(inYard(x,z)||onRoad(x,z)||onDock(x,z)||onDike(x,z)||onLevee(x,z)||gatePass(x,z)||eavePass(x,z)));
  
  // the river through the fields, drawn once into top-down masks (2 px a metre) so the rice, the dikes, the ground and the
  // walking can look it up cheaply: water = the bed; noRice = the bed and a grass bank on each side; the bank is walkable (onLevee).
  const LEVEE=RIVER_HALF_WIDTH+7, LW=1.1;
  const MASK=(()=>{ const PX=2, x0=FIELD.x0-30, x1=FIELD.x1+30, z0=FIELD.z0-30, z1=FIELD.z1+30;
    const W=Math.ceil((x1-x0)*PX), H=Math.ceil((z1-z0)*PX);
    const draw=fn=>{ const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); c.lineJoin=c.lineCap='round';
      const path=P=>{ c.beginPath(); P.forEach((p,i)=>{ const X=(p[0]-x0)*PX, Y=(p[1]-z0)*PX; i?c.lineTo(X,Y):c.moveTo(X,Y); }); };
      const rivers=(extra,col)=>{ c.strokeStyle=col; for(const R of TWP.RIVERS){ c.lineWidth=(R.hw+extra)*2*PX; path(R.P); c.stroke(); } };
      fn(rivers); const d=c.getImageData(0,0,W,H).data, a=new Uint8Array(W*H); for(let i=0;i<W*H;i++) a[i]=d[i*4]; return a; };
    const noRice=draw(rivers=>rivers(7,'#fff')), levee=new Uint8Array(W*H), water=draw(rivers=>rivers(.5,'#fff'));
    const at=(a,x,z)=>{ const X=Math.floor((x-x0)*PX), Y=Math.floor((z-z0)*PX); return X>=0&&Y>=0&&X<W&&Y<H&&a[Y*W+X]>127; };
    return {x0,z0,x1,z1,W,H,noRice,levee,water,at}; })();
  const noRice=(x,z)=>MASK.at(MASK.noRice,x,z), inRiver=(x,z)=>MASK.at(MASK.water,x,z);
  // the grass bank along the river (between the paddies and the water) is a path: walk along the river, keep 0.6 m off the water
  const onLevee=(x,z)=>noRice(x,z)&&!inRiver(x,z)&&!inRiver(x+.6,z)&&!inRiver(x-.6,z)&&!inRiver(x,z+.6)&&!inRiver(x,z-.6);
  const EXCL=[], EXR=[], inExcl=(x,z)=>EXCL.some(e=>(x-e.x)**2+(z-e.z)**2<e.r*e.r)||EXR.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
  const paddy=(x,z)=>!inExcl(x,z)&&inField(x,z)&&!inYard(x,z)&&!inBlock(x,z)&&!inFore(x,z)&&!onRoad(x,z)&&!onDock(x,z)&&!inPond(x,z)&&!noRice(x,z)&&dikeX(x)>DIKE.w+.15&&dikeZ(z)>DIKE.w+.15&&x<262;
  return {C,BLOCK,FORE,YARD,FIELD,DIKE,ROAD,DOCK,PONDS,GY,walk,paddy,inPond,inYard,onRoad,onDock,inRiver,EXCL,EXR,inExcl,LEVEE,MASK,noRice,onLevee};
})();
// the trees round the house stand on their own ground: no paddy or dike under them (the 茄苳 by the bamboo, the mangoes)
const TREES={qd:[], mango:[[-16.6,1.2],[-16.6,18.6],[6,-7.6],[33,-7.6],[12,27.3],[69,13.4],[77,6.2]]};
for(const [x,z] of TREES.qd) LAND.EXCL.push({x,z,r:2.2}); for(const [x,z] of TREES.mango) LAND.EXCL.push({x,z,r:1.6});
{
const RAND=(()=>{ let s=20261118; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; })();
const hash2=(x,z)=>{ const h=Math.sin(x*127.1+z*311.7)*43758.5453; return h-Math.floor(h); };
const vnoise=(x,z)=>{ const xi=Math.floor(x), zi=Math.floor(z), xf=x-xi, zf=z-zi, u=xf*xf*(3-2*xf), v=zf*zf*(3-2*zf); const a=hash2(xi,zi), b=hash2(xi+1,zi), c=hash2(xi,zi+1), d=hash2(xi+1,zi+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; };
const U={uTime:{value:0},uWind:{value:new THREE.Vector2(1,0)},uAmp:{value:.4},uRipe:{value:.5},uPale:{value:0},uWaterVis:{value:.4},uRiv:{value:null},uRivBox:{value:new THREE.Vector4(0,0,0,0)}};
// the land masks for the ground shader: red = the riverbed (painted, so no paddy shows through the water from afar),
// green = no paddy (the grass bank inside the levee, the island)
{ const K=LAND.MASK, n=K.W*K.H, d=new Uint8Array(n*4); for(let i=0;i<n;i++){ d[i*4]=K.water[i]; d[i*4+1]=K.noRice[i]; d[i*4+3]=255; }
  const tex=new THREE.DataTexture(d,K.W,K.H,THREE.RGBAFormat); tex.magFilter=tex.minFilter=THREE.LinearFilter; tex.needsUpdate=true;
  U.uRiv.value=tex; U.uRivBox.value.set(K.x0,K.z0,1/(K.x1-K.x0),1/(K.z1-K.z0)); }
window.__LAND={U,LAND};
const reflect=o=>{ o.traverse(m=>m.layers.enable(outdoorReflection.layer)); };
[sky,...scene.children.filter(o=>o.isLight)].forEach(reflect);
const sunDirection=new THREE.Vector3();
const cliffShadows={value:Array.from({length:9},()=>new THREE.Vector4())};
const CLIFF_SHADE=`
  uniform vec3 uLandSun;
  uniform vec4 uCliffShadows[9];
  uniform float uLandDay;
  float cliffShade(vec3 p){
    float shade=0.;
    for(int i=0;i<9;i++){
      vec4 k=uCliffShadows[i];
      vec3 scale=vec3(k.z,k.w,k.z);
      vec3 ray=normalize(uLandSun/scale);
      vec3 origin=(p-vec3(k.x,k.w*.55,k.y))/scale;
      float t=-dot(origin,ray);
      float d=length(origin+ray*max(t,0.));
      shade=max(shade,(1.-smoothstep(.72,1.13,d))*smoothstep(0.,.22,t));
    }
    return shade*uLandDay*smoothstep(.08,.22,uLandSun.y);
  }`;
const landLight={uLandSun:{value:sunDirection},uCliffShadows:cliffShadows,uLandDay:{value:0}};
const wakes={value:[new THREE.Vector4(),new THREE.Vector4()]};
window.__landWalk=(x,z)=>LAND.walk(x,z); window.__landOut=p=>!(p.x>LAND.BLOCK.x0&&p.x<LAND.BLOCK.x1&&p.z>LAND.BLOCK.z0&&p.z<LAND.BLOCK.z1)&&!(p.x>LAND.FORE.x0-.1&&p.x<LAND.FORE.x1-.4&&p.z>LAND.FORE.z0&&p.z<LAND.FORE.z1);
// paths outside: straight if the line is clear, otherwise along the dike grid (to the nearest crossing, across, along)
window.__landRoute=(a,b)=>{ if(clearLine(a,b)) return [b]; const p=landPath(a,b); return p&&p.length?p:[b]; };
// a path outside: A* over a 0.25 m grid of where you can walk outside (the dikes, the levee, the yard round the house,
// the boardwalk, the far bank), then pulled tight with clearLine. The old way (along the dike lines) ran through the
// paddies and the house itself, and the walk stopped at the first step.
function landPath(a,b){ const S=.25, pad=24, W=window.__landWalk, D0=LAND.DIKE;
  // the grid lines fall on the dikes' centre lines (16 m and 12 m apart: whole multiples of 0.25 m)
  const x0=D0.ox+Math.floor((Math.min(a.x,b.x)-pad-D0.ox)/S)*S, z0=D0.oz+Math.floor((Math.min(a.z,b.z)-pad-D0.oz)/S)*S, nx=Math.ceil((Math.abs(a.x-b.x)+2*pad)/S)+1, nz=Math.ceil((Math.abs(a.z-b.z)+2*pad)/S)+1, N=nx*nz;
  if(N>4e6) return null;
  const ok=new Int8Array(N).fill(-1), free=(i,j)=>{ if(i<0||j<0||i>=nx||j>=nz) return false; const k=j*nx+i; if(ok[k]<0) ok[k]=W(x0+i*S,z0+j*S)?1:0; return ok[k]===1; };
  const near=p=>{ const i0=Math.round((p.x-x0)/S), j0=Math.round((p.z-z0)/S); let best=null, bd=1e9; for(let r=0;r<=6&&!best;r++) for(let di=-r;di<=r;di++) for(let dj=-r;dj<=r;dj++){ if(Math.max(Math.abs(di),Math.abs(dj))!==r) continue; const i=i0+di, j=j0+dj; if(free(i,j)){ const d=Math.hypot(di,dj); if(d<bd){ bd=d; best=[i,j]; } } } return best; };
  const s0=near(a), g0=near(b); if(!s0||!g0) return null;
  const G=new Float32Array(N).fill(1e9), from=new Int32Array(N).fill(-1), done=new Uint8Array(N), heap=[], goal=g0[1]*nx+g0[0];
  const hf=k=>Math.hypot(k%nx-g0[0],Math.floor(k/nx)-g0[1]);
  const push=(f,k)=>{ heap.push([f,k]); let c=heap.length-1; while(c){ const q=(c-1)>>1; if(heap[q][0]<=heap[c][0]) break; [heap[q],heap[c]]=[heap[c],heap[q]]; c=q; } };
  const pop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let c=0; for(;;){ const l=2*c+1, r=l+1; let m=c; if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===c) break; [heap[m],heap[c]]=[heap[c],heap[m]]; c=m; } } return top; };
  const s=s0[1]*nx+s0[0]; G[s]=0; push(hf(s),s);
  const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
  let steps=0, found=false;
  while(heap.length&&steps++<900000){ const [,k]=pop(); if(done[k]) continue; done[k]=1; if(k===goal){ found=true; break; }
    const i=k%nx, j=(k-i)/nx;
    for(const [di,dj,c] of D){ const ii=i+di, jj=j+dj; if(!free(ii,jj)) continue; if(di&&dj&&(!free(i+di,j)||!free(i,j+dj))) continue;
      const kk=jj*nx+ii, g=G[k]+c+(free(ii+1,jj)&&free(ii-1,jj)&&free(ii,jj+1)&&free(ii,jj-1)?0:.8); if(g<G[kk]){ G[kk]=g; from[kk]=k; push(g+hf(kk),kk); } } }   // a little dearer along the edges: keep to the middle
  if(!found) return null;
  const cells=[]; for(let k=goal;k>=0;k=from[k]) cells.push({x:x0+(k%nx)*S,z:z0+Math.floor(k/nx)*S}); cells.reverse(); cells.push({x:b.x,z:b.z});
  const out=[]; let cur={x:a.x,z:a.z}, i=0;   // pull tight: from where we are, jump to the furthest point still in clear sight
  while(i<cells.length-1){ let j=cells.length-1; while(j>i+1&&!clearLine(cur,cells[j])) j--; out.push(cells[j]); cur=cells[j]; i=j; }
  return out; }
// season: the rice always carries ears; green in spring, gold in autumn, pale gold in winter
function season(){ const mo=(new Date(Date.now()+8*3600e3+MEAL_SHIFT*60000)).getUTCMonth()+1; if(mo>=3&&mo<=5) return {ripe:.18,pale:0,water:.8}; if(mo>=6&&mo<=8) return {ripe:.45,pale:0,water:.45}; if(mo>=9&&mo<=11) return {ripe:1,pale:0,water:.22}; return {ripe:.8,pale:.55,water:.6}; }
{ const S=season(); U.uRipe.value=S.ripe; U.uPale.value=S.pale; U.uWaterVis.value=S.water; }
const RICE_GLSL=`uniform float uTime; uniform vec2 uWind; uniform float uAmp; uniform float uRipe; uniform float uPale;
  float waveAt(vec2 p){ vec2 d=normalize(uWind+vec2(1e-4)); float a=dot(p,d); return .62*sin(a*.21-uTime*1.7)+.38*sin(dot(p,vec2(-d.y,d.x))*.13+a*.33-uTime*2.6); }
  vec3 riceCol(float ear){ vec3 g=vec3(.30,.50,.14), y=vec3(.80,.60,.12), e=vec3(.70,.47,.10), p=vec3(.78,.70,.50); vec3 c=mix(g,mix(y,e,ear),clamp(uRipe*(.7+.3*ear)+ear*.15,0.,1.)); return mix(c,p,uPale*.7); }`;
// ---- water, shared by the river, the ponds and the paddies: ripples from one tileable slope texture drifting in
// layers; the colour is what you see through the water (bed, darkening and turning green with depth) and what it
// reflects (the hills and sky, more of it the flatter you look), plus the sun's glitter.
const WATER_N=(()=>{ const N=256, data=new Uint8Array(N*N*4); let s=7; const r=()=>((s=s*16807%2147483647)/2147483647);
  const waves=[]; for(let i=0;i<44;i++){ let kx,ky; do{ kx=Math.round((r()*2-1)*13); ky=Math.round((r()*2-1)*13); }while(kx*kx+ky*ky<5); waves.push([kx,ky,Math.pow(Math.hypot(kx,ky),-1.75),r()*6.2832]); }
  const sx=new Float32Array(N*N), sy=new Float32Array(N*N); let m=1e-6;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ let dx=0,dy=0; for(const [kx,ky,a,ph] of waves){ const c=Math.cos((kx*x+ky*y)/N*6.2832+ph)*a; dx+=c*kx; dy+=c*ky; } const i=y*N+x; sx[i]=dx; sy[i]=dy; m=Math.max(m,Math.abs(dx),Math.abs(dy)); }
  for(let i=0;i<N*N;i++){ data[i*4]=Math.round(127.5+127*sx[i]/m); data[i*4+1]=Math.round(127.5+127*sy[i]/m); data[i*4+2]=128; data[i*4+3]=255; }
  const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.needsUpdate=true; return t; })();
const WATER_U={uWaterN:{value:WATER_N},uSkyH:{value:skyHorizon},uSkyT:{value:skyTop},uWaterLight:{value:new THREE.Color(1,1,1)},uRefl:outdoorReflection.texture,uMirror:{value:outdoorReflection.matrix},uReflOn:outdoorReflection.strength};
const WATER_GLSL=`
  uniform sampler2D uWaterN; uniform vec3 uSkyH, uSkyT, uWaterLight; uniform sampler2D uRefl; uniform mat4 uMirror; uniform float uReflOn;
  vec2 wN(vec2 q){ return texture2D(uWaterN,q).rg*2.-1.; }
  vec2 ripples(vec2 p, vec2 drift, float t){
    vec2 s=wN(p*.019+drift*t*.010);
    s+=.62*wN(mat2(.8,-.6,.6,.8)*p*.053+drift*t*.032);
    s+=.36*wN(mat2(.28,.96,-.96,.28)*p*.15-drift.yx*t*.075);
    s+=.18*wN(mat2(-.6,.8,-.8,-.6)*p*.41+drift*t*.16);
    return s; }
  vec3 waterSky(vec3 wp, vec3 V, vec3 n, float bend){
    vec3 R=reflect(-V,n); R.y=abs(R.y);
    vec3 c=mix(uSkyH,uSkyT,smoothstep(.02,.6,R.y));
    if(uReflOn>.5){ vec4 q=uMirror*vec4(wp,1.); vec2 uv=q.xy/q.w*.5+.5; uv+=n.xz*bend; float b=smoothstep(0.,.05,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))); c=mix(c,texture2D(uRefl,clamp(uv,.002,.998)).rgb,b); }
    return c; }
  float waterFresnel(vec3 V, vec3 n){ return .02+.98*pow(1.-clamp(dot(V,n),0.,1.),5.); }
  float waterGlint(vec3 V, vec3 n){ vec3 R=reflect(-V,n); float d=max(dot(R,normalize(uLandSun)),0.); return (pow(d,1400.)*6.+pow(d,160.)*.07)*uLandDay*smoothstep(.02,.15,uLandSun.y); }
  // bed: what lies under the water; absorb: how fast each colour fades with depth; scatter: the water's own colour
  vec3 shadeWater(vec3 wp, vec3 n, float depth, vec3 bed, vec3 absorb, vec3 scatter, float shade, float bend){
    vec3 V=normalize(cameraPosition-wp); float path=depth*(1.+1./max(V.y,.07)); vec3 Tr=exp(-absorb*path); vec3 L=uWaterLight*(1.-shade*.42);
    vec3 body=bed*Tr*L+scatter*L*(1.-Tr); float F=waterFresnel(V,n);
    return mix(body,waterSky(wp,V,n,bend),F)+waterGlint(V,n)*(1.-shade)*vec3(1.,.95,.84); }`;
// the plain fades into the sky at the horizon (the sky's own colour, before it goes to the screen)
const HAZE_GLSL='{ float hz=1.-exp(-length(vWP-cameraPosition)/1500.); outgoingLight=mix(outgoingLight,uSkyH,smoothstep(.06,.95,hz)); }';
// ---- the ground: paddies with rows of rice, raised dikes, the waves seen from afar; water shows between the rice
// (most in spring when the rice is young, little at harvest) and mirrors the hills when you look across it
{ const cv=document.createElement('canvas'); cv.width=cv.height=256; const g=cv.getContext('2d'); g.fillStyle='#808080'; g.fillRect(0,0,256,256);
  for(let i=0;i<256;i+=8){ for(let j=0;j<256;j+=3){ const v=150+Math.random()*90; g.fillStyle=`rgb(${v},${v},${v})`; g.fillRect(i+1+Math.random()*2,j,4,2); } }
  const tex=new THREE.CanvasTexture(cv); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.anisotropy=4; tex.repeat.set(9600,9600);
  const m=new THREE.MeshLambertMaterial({map:tex,color:0xffffff});
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U,landLight,WATER_U); sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vWP;\nuniform float uWaterVis;\nuniform sampler2D uRiv; uniform vec4 uRivBox;\nvec3 pAdd;\n'+RICE_GLSL+CLIFF_SHADE+WATER_GLSL+'\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float w=waveAt(vWP.xz); vec3 rc=mix(riceCol(.0),riceCol(1.),.35)*(.74+.3*w);
      float inF=1.; vec3 meadow=vec3(.30,.40,.18)*(.8+.4*diffuseColor.r);
      vec2 ruv=(vWP.xz-uRivBox.xy)*uRivBox.zw; vec2 rm=(uRivBox.z>0.&&ruv.x>0.&&ruv.x<1.&&ruv.y>0.&&ruv.y<1.)?texture2D(uRiv,ruv).rg:vec2(0.); float riv=rm.x; inF*=1.-rm.y; inF*=1.-clamp(${LAND.EXR.map(r=>`step(${r.x0.toFixed(2)},vWP.x)*step(vWP.x,${r.x1.toFixed(2)})*step(${r.z0.toFixed(2)},vWP.z)*step(vWP.z,${r.z1.toFixed(2)})`).join('+')||'0.'},0.,1.);
      vec2 grid=(vWP.xz-vec2(${LAND.DIKE.ox},${LAND.DIKE.oz}))/vec2(${LAND.DIKE.dx.toFixed(1)},${LAND.DIKE.dz.toFixed(1)});
      vec2 plot=floor(grid); float gw=max(fwidth(grid.x),fwidth(grid.y)), gk=1.-smoothstep(.12,.55,gw);   // the plots melt together where they are finer than a pixel
      vec2 big=floor(grid/vec2(9.,11.)); float plotTone=mix(.25+.5*fract(sin(dot(big,vec2(12.98,78.23)))*4375.85),fract(sin(dot(mod(plot,512.),vec2(37.71,67.13)))*2718.15),gk);
      vec2 edge=(.5-abs(fract(grid)-.5))*vec2(${LAND.DIKE.dx.toFixed(1)},${LAND.DIKE.dz.toFixed(1)});
      float wetEdge=(1.-smoothstep(.5,1.45,min(edge.x,edge.y)))*gk;
      float paddyMask=inF*mix(1.,step(.5,edge.x)*step(.5,edge.y),gk);
      vec3 V=normalize(cameraPosition-vWP); float dist=length(cameraPosition-vWP);
      float rows=.5+.5*cos(vWP.x*20.94)*(1.-smoothstep(6.,26.,dist));
      float wet=paddyMask*clamp(uWaterVis*(.25+.75*sqrt(max(V.y,0.)))*(.55+.45*rows)+wetEdge*.35,0.,1.);
      vec3 mud=vec3(.17,.155,.10)*(.85+.3*plotTone);
      vec3 field=mix(rc*(.71+.40*diffuseColor.r)*(.87+.21*plotTone),vec3(.20,.25,.14),wetEdge*.45);
      { float outF=1.-step(${LAND.FIELD.x0.toFixed(1)},vWP.x)*step(vWP.x,${LAND.FIELD.x1.toFixed(1)})*step(${LAND.FIELD.z0.toFixed(1)},vWP.z)*step(vWP.z,${LAND.FIELD.z1.toFixed(1)});   // beyond the real dikes, painted ones
        field=mix(field,vec3(.25,.31,.13),outF*gk*(1.-smoothstep(.35,.7,min(edge.x,edge.y)))); wet*=1.-outF*gk*(1.-smoothstep(.35,.7,min(edge.x,edge.y))); }
      float shade=cliffShade(vWP);
      vec2 s=ripples(vWP.xz*1.7,uWind*.5,uTime)*(.018+.05*uAmp); vec3 n=normalize(vec3(-s.x,1.,-s.y));
      float F=waterFresnel(V,n);
      field=mix(field,mud,wet)*(1.-F*wet);
      diffuseColor.rgb=mix(meadow,field,inF)*(1.-.48*shade);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.34,.29),riv);
      pAdd=(waterSky(vWP,V,n,.025)*F*(1.-shade*.3)+waterGlint(V,n)*(1.-shade)*.6)*wet*inF*(1.-riv);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=pAdd;').replace('#include <opaque_fragment>',HAZE_GLSL+'\n#include <opaque_fragment>'); };
  m.polygonOffset=true; m.polygonOffsetFactor=3; m.polygonOffsetUnits=400;   // kept behind the water so it never shows through far away
  const F0=LAND.FIELD, ground=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),m); ground.rotation.x=-Math.PI/2; ground.position.set((F0.x0+F0.x1)/2,LAND.GY,(F0.z0+F0.z1)/2); ground.receiveShadow=true; ground.userData={type:'floor'}; pickables.push(ground); scene.add(ground); ZL_DYN.push(ground); }
// the dikes: walkable earthen berms with sloped sides, uneven edges, and a soft grassy crown
{ const F=LAND.FIELD, D=LAND.DIKE, pos=[], col=[], idx=[], green=new THREE.Color(), brown=new THREE.Color(0x715d3d), grassA=new THREE.Color(0x607a3b), grassB=new THREE.Color(0x82944b);
  const ridge=(x0,z0,x1,z1)=>{ const len=Math.hypot(x1-x0,z1-z0); if(len<.7) return; const dx=(x1-x0)/len,dz=(z1-z0)/len,nx=-dz,nz=dx, rows=Math.max(1,Math.ceil(len/1.8)), base=pos.length/3, profile=[[-.68,0],[-.39,.11],[-.20,.18],[.20,.18],[.39,.11],[.68,0]], seed=x0*3.7+z0*5.1;
    for(let row=0;row<=rows;row++){ const t=row/rows, wave=Math.sin(t*11+seed)*.055+Math.sin(t*19-seed)*.025, wobble=.91+.09*Math.sin(t*8+seed), h=.86+.18*Math.sin(t*7.3+seed*.6), cx=x0+(x1-x0)*t+nx*wave, cz=z0+(z1-z0)*t+nz*wave;
      for(let k=0;k<profile.length;k++){ const [off,ey]=profile[k], side=off*wobble+wave*.28; pos.push(cx+nx*side,-.18+ey*h,cz+nz*side);
        const top=(k===2||k===3), variation=.88+.19*hash2(cx+k,cz-row); green.copy(top?grassA:brown); if(top) green.lerp(grassB,(k===2?.25:.12)+.18*hash2(cx,cz)); green.multiplyScalar(variation); col.push(green.r,green.g,green.b); }
      if(row<rows) for(let k=0;k<profile.length-1;k++){ const a=base+row*profile.length+k,b=a+profile.length; idx.push(a,b,a+1,b,b+1,a+1); }
    }
  };
  const cut=(a0,a1,fn,add)=>{ let start=null; const step=.5; for(let a=a0;a<=a1;a+=step){ const ok=fn(a); if(ok&&start===null) start=a; if((!ok||a+step>a1)&&start!==null){ add(start,ok?a:a-step); start=null; } } };
  for(let x=Math.ceil((F.x0-D.ox)/D.dx)*D.dx+D.ox;x<F.x1;x+=D.dx) cut(F.z0,F.z1,z=>!(z>LAND.YARD.z0&&z<LAND.YARD.z1&&x>LAND.YARD.x0&&x<LAND.YARD.x1)&&!LAND.inYard(x,z)&&!LAND.inPond(x,z)&&!LAND.onRoad(x,z)&&!LAND.inRiver(x,z)&&!LAND.noRice(x,z)&&!LAND.inExcl(x,z),(a,b)=>ridge(x,a,x,b));
  for(let z=Math.ceil((F.z0-D.oz)/D.dz)*D.dz+D.oz;z<F.z1;z+=D.dz) cut(F.x0,F.x1,x=>!(z>LAND.YARD.z0&&z<LAND.YARD.z1&&x>LAND.YARD.x0&&x<LAND.YARD.x1)&&!LAND.inYard(x,z)&&!LAND.inPond(x,z)&&!LAND.inRiver(x,z)&&!LAND.noRice(x,z)&&!LAND.inExcl(x,z),(a,b)=>ridge(a,z,b,z));
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); geo.setIndex(idx); geo.computeVertexNormals();
  const berm=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})); berm.receiveShadow=true; scene.add(berm); }
// the 曬穀場 round the house, the road to the jetty, the jetty
{ const Y=LAND.YARD, B=LAND.BLOCK, earth=new THREE.MeshLambertMaterial({color:0xb5a07a});
  const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>new THREE.Vector2(x,-z));
  const sh=new THREE.Shape(rect(Y.x0,Y.x1,Y.z0,Y.z1));
  sh.holes.push(new THREE.Path(rect(B.x0+.3,B.x1-.3,B.z0+.3,B.z1-.3).reverse()));
  const yg=new THREE.ShapeGeometry(sh); yg.rotateX(-Math.PI/2);
  { const Dy=LDRY.yard, dg=new THREE.Mesh(new THREE.PlaneGeometry(Dy.x1-Dy.x0,Dy.z1-Dy.z0),earth); dg.rotation.x=-Math.PI/2; dg.position.set((Dy.x0+Dy.x1)/2,-.03,(Dy.z0+Dy.z1)/2); dg.userData={type:'floor'}; pickables.push(dg); scene.add(dg); }   // the drying yard
  const yard=new THREE.Mesh(yg,earth); yard.position.y=-.027; yard.receiveShadow=true; yard.userData={type:'floor'}; pickables.push(yard); scene.add(yard);
  const R=LAND.ROAD;
  const boardwalk=new THREE.Group(); boardwalk.name='宅前木板棧道';
  const plankWood=new THREE.MeshStandardMaterial({color:0x806044,roughness:.78});
  const darkWood=new THREE.MeshStandardMaterial({color:0x4c3828,roughness:.86});
  const length=R.x1-R.x0, width=R.w*2;
  const walkDeck=new THREE.Mesh(new THREE.BoxGeometry(length,.16,width),plankWood);
  walkDeck.position.set((R.x0+R.x1)/2,-.02,R.z);
  walkDeck.receiveShadow=true; walkDeck.castShadow=true; walkDeck.userData={type:'floor'};
  boardwalk.add(walkDeck); pickables.push(walkDeck);
  for(let x=R.x0+.12;x<R.x1-.08;x+=.72){
    const plank=new THREE.Mesh(new THREE.BoxGeometry(.66,.035,width-.08),plankWood);
    plank.position.set(x,.067,R.z); plank.receiveShadow=true; boardwalk.add(plank);
    for(const side of [-1,1]){
      const nail=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.009,8),darkWood);
      nail.rotation.x=Math.PI/2; nail.position.set(x-.22,.087,R.z+side*(width/2-.22)); boardwalk.add(nail);
    }
  }
  for(const z of [R.z-width/2+.15,R.z+width/2-.15]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(length,.12,.14),darkWood);
    beam.position.set((R.x0+R.x1)/2,-.16,z); boardwalk.add(beam);
    for(let x=R.x0+.6;x<R.x1;x+=3.2){
      const pile=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,.75,8),darkWood);
      pile.position.set(x,-.42,z); pile.castShadow=true; boardwalk.add(pile);
    }
  }
  boardwalk.traverse(o=>{if(o.isMesh&&o.userData.type!=='floor')o.userData={type:'floor'};});
  scene.add(boardwalk);
  // ---- path lights along the boardwalk from the low gate to the jetty: small round in-ground lights set flush in the
  //      planks, in pairs facing each other across the walk; a low, warm glow (about 2700 K). None inside the court.
  //      They come on at dusk with the lanterns.
  { const steelM=new THREE.MeshStandardMaterial({color:0x9a9d9f,roughness:.35,metalness:.8}), lensM=new THREE.MeshStandardMaterial({color:0x6a5a48,roughness:.2,emissive:0xffa956,emissiveIntensity:0}),
      poolT=textCanvas(128,128,(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'rgba(255,190,120,.8)'); gr.addColorStop(.3,'rgba(255,170,95,.28)'); gr.addColorStop(1,'rgba(255,160,90,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); }),
      poolM=new THREE.MeshBasicMaterial({map:poolT,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2});
    const y0=.0845, x0=R.x0+1.5, x1=LAND.DOCK.x0-1.2, n=Math.max(2,Math.round((x1-x0)/4.5)+1), pts=[];
    for(let i=0;i<n;i++){ const x=x0+i*(x1-x0)/(n-1); for(const sd of [-1,1]) pts.push([x,R.z+sd*(R.w-.32)]); }
    const N=pts.length, rim=new THREE.CylinderGeometry(.065,.065,.008,20), lens=new THREE.CircleGeometry(.045,20), pool=new THREE.PlaneGeometry(1.1,1.1); lens.rotateX(-Math.PI/2); pool.rotateX(-Math.PI/2);
    const IM=[new THREE.InstancedMesh(rim,steelM,N),new THREE.InstancedMesh(lens,lensM,N),new THREE.InstancedMesh(pool,poolM,N)], m=new THREE.Matrix4();
    pts.forEach(([x,z],i)=>{ m.makeTranslation(x,y0+.003,z); IM[0].setMatrixAt(i,m); m.makeTranslation(x,y0+.0075,z); IM[1].setMatrixAt(i,m); m.makeTranslation(x,y0+.009,z); IM[2].setMatrixAt(i,m); });
    for(const im of IM){ im.instanceMatrix.needsUpdate=true; im.userData={type:'pathlight'}; scene.add(im); } pickables.push(IM[0],IM[1]);
    ZL_ANIM.push(()=>{ const k=SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0; poolM.opacity=.5*k; lensM.emissiveIntensity=1.2*k; lensM.color.setHex(k>.1?0xffd9a8:0x6a5a48); }); }
  const D=LAND.DOCK, wood=new THREE.MeshLambertMaterial({color:0x6e5238});
  const deck=new THREE.Mesh(new THREE.BoxGeometry(D.x1-D.x0,.12,D.z1-D.z0),wood); deck.position.set((D.x0+D.x1)/2,-.06,(D.z0+D.z1)/2); deck.userData={type:'floor'}; pickables.push(deck); scene.add(deck);
  for(let x=D.x0+.3;x<D.x1;x+=1.5) for(const z of [D.z0+.2,D.z1-.2]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1.4,8),wood); p.position.set(x,-.5,z); scene.add(p); }
  for(let x=D.x0+.4;x<D.x1;x+=.45){ const pl=new THREE.Mesh(new THREE.BoxGeometry(.04,.005,D.z1-D.z0-.1),new THREE.MeshLambertMaterial({color:0x4e3a28})); pl.position.set(x,.003,(D.z0+D.z1)/2); scene.add(pl); }
  const post=new THREE.Mesh(new THREE.BoxGeometry(.12,1.6,.12),wood); post.position.set(D.x0+.4,.8,D.z1-.3); scene.add(post);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.5,.8),new THREE.MeshLambertMaterial({map:textCanvas(64,104,(g,w,h)=>{ g.fillStyle='#d8bf94'; g.fillRect(0,0,w,h); g.fillStyle='#3a2a1e'; g.font='700 30px "Noto Serif TC",serif'; g.textAlign='center'; g.fillText('渡',w/2,46); g.fillText('頭',w/2,86); })})); sign.position.set(D.x0+.4,1.3,D.z1-.23); scene.add(sign); sign.userData={type:'jetty'}; pickables.push(sign); }
// ---- the water: 大陂溪 and the brooks as strips along their courses, each at its own height, shallow at both banks;
// 斗灣潭 over the grid of its bed (11 m at the deepest); the sea off the coast. The ripples drift downstream, the boats
// leave wakes, the hills and the sky stand in it.
{
  const ss=THREE.MathUtils.smoothstep, E0=TWP.E0;
  function strip(S,profile,flow){
    const pos=[], uv=[], fl=[], rp=[], idx=[], columns=profile.length, rows=S.length-1;
    S.forEach(({p,d,nx,nz,width,rapid},row)=>{
      profile.forEach(([side,offset,height],col)=>{
        const r=side*(width+offset);
        pos.push(p.x+nx*r,p.y+height,p.z+nz*r);
        uv.push(col/(columns-1),row/rows); fl.push(d.x,d.z); rp.push(rapid||0);
        if(row<rows&&col<columns-1){ const i=row*columns+col; idx.push(i,i+1,i+columns,i+1,i+columns+1,i+columns); }
      });
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(flow){ g.setAttribute('flow',new THREE.Float32BufferAttribute(fl,2)); g.setAttribute('rapid',new THREE.Float32BufferAttribute(rp,1)); }
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  // kind 1: a river (shallow at both banks); 2: deep water with its depth per vertex (the pool, the sea)
  const waterMat=kind=>{ const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}); m.customProgramCacheKey=()=>'landWater'+kind;   // the kinds share onBeforeCompile's source text: without this they would share one program
    const depthGLSL=kind===2?'float depth=min(vDep,4.5);':'float edge=min(vRUV.x,1.-vRUV.x)*2.; float depth=.08+2.2*pow(smoothstep(0.,.8,edge),.85);';
    m.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,landLight,WATER_U,{uTime:U.uTime,uWind:U.uWind,uAmp:U.uAmp,uWakes:wakes});
      sh.vertexShader='attribute vec2 flow; attribute float dep; attribute float rapid; varying vec3 vRW; varying vec2 vRUV; varying vec2 vFlow; varying float vDep; varying float vRapid;\n'+sh.vertexShader.replace(
        '#include <project_vertex>','#include <project_vertex>\n vRW=(modelMatrix*vec4(transformed,1.)).xyz; vRUV=uv; vFlow=flow; vDep=dep; vRapid=rapid;');
      sh.fragmentShader='varying vec3 vRW; varying vec2 vRUV; varying vec2 vFlow; varying float vDep; varying float vRapid;\nuniform float uTime, uAmp; uniform vec2 uWind; uniform vec4 uWakes[2];\n'+CLIFF_SHADE+WATER_GLSL+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 p=vRW.xz, fl=normalize(vFlow+vec2(1e-5))*${kind===2?'.12':'.5'};
        float ph0=fract(uTime*.045), ph1=fract(uTime*.045+.5), bl=abs(2.*ph0-1.);
        vec2 drift=uWind*.5;
        vec2 s=mix(ripples(p-fl*ph0*22.,drift,uTime),ripples(p-fl*ph1*22.+vec2(13.7,7.3),drift,uTime),bl);
        float wake=0.; vec2 ws=vec2(0.);
        for(int i=0;i<2;i++){
          vec4 boat=uWakes[i]; vec2 dl=p-boat.xy; float back=-dot(dl,boat.zw); vec2 side=vec2(-boat.w,boat.z); float acr=dot(dl,side);
          float crest=exp(-abs(abs(acr)-.33*back-.15)*4.)*(.5+.5*sin(back*7.-uTime*3.));
          float k=crest*smoothstep(.3,2.,back)*(1.-smoothstep(4.,16.,back))*smoothstep(.5,.9,length(boat.zw));
          wake+=k; ws+=side*sign(acr)*k*.5; }
        float amp=.075+.11*uAmp;
        vec3 n=normalize(vec3(-s.x*amp-ws.x,1.,-s.y*amp-ws.y));
        ${depthGLSL}
        vec2 bp=p+n.xz*min(depth,3.)*1.4;
        vec3 bed=mix(vec3(.36,.33,.24),vec3(.22,.23,.16),smoothstep(-.2,.7,wN(bp*.035).x));
        bed*=.78+.42*smoothstep(.1,.9,abs(wN(bp*.9).y));
        float ca=pow(clamp(1.-abs(wN(bp*.21+uTime*.025).x+wN(bp*.29-uTime*.02).y)*.9,0.,1.),7.);
        float shade=cliffShade(vRW);
        bed*=1.+ca*.7*(1.-smoothstep(.15,1.2,depth))*uLandDay*(1.-shade);
        vec3 col=shadeWater(vRW,n,depth,bed,vec3(.60,.21,.18),vec3(.018,.07,.062),shade,.04);
        col+=wake*.05*uWaterLight;
        ${kind===2?'':`col=mix(col,vec3(.78,.80,.74)*uWaterLight,(1.-smoothstep(0.,.03,edge))*.28);
        col=mix(col,vec3(.92,.94,.92)*uWaterLight,clamp(vRapid,0.,1.)*.6);`}
        outgoingLight=col;
        ${HAZE_GLSL.replaceAll('vWP','vRW')}
        #include <opaque_fragment>`);
    }; return m; };
  // a course sampled every ~6 m: {p (with the water's y), d (downstream), nx, nz (to the left bank), width, rapid (0–1: how fast the bed falls here, so rapids and falls run white with foam)}
  const course=R=>{ const c=new THREE.CatmullRomCurve3(R.P.map(([x,z,w])=>new THREE.Vector3(x,w-E0,z)),false,'catmullrom',.5), m=Math.max(8,Math.round(c.getLength()/6)), out=[], segLen=c.getLength()/m;
    let prevY=null;
    for(let i=0;i<=m;i++){ const u=i/m, p=c.getPointAt(u), t=c.getTangentAt(u), l=Math.hypot(t.x,t.z)||1;
      const k=u*c.getLength(), width=R.hw+1.2*Math.sin(k*.02)+.7*Math.sin(k*.05);
      const slope=prevY==null?0:Math.max(0,(prevY-p.y)/segLen), rapid=ss(slope,.09,.4);
      out.push({p,d:new THREE.Vector3(t.x/l,0,t.z/l),nx:-t.z/l,nz:t.x/l,width,rapid}); prevY=p.y; } return out; };
  const COURSES=TWP.RIVERS.map(course);
  const rivM=waterMat(1);
  const RIVER_MESHES=[];
  COURSES.forEach((S,ri)=>{ const w=new THREE.Mesh(strip(S,[[1,.15,0],[-1,.15,0]],true),rivM); scene.add(w); ZL_DYN.push(w); RIVER_MESHES.push({m:w,brook:false}); });
  // 水位跟著天氣漲落: a modest rise in rain (WX.rain, set in 04-zhiliao from the weather fetch), the brooks flashier than the river
  ZL_ANIM.push(()=>{ const ry=WX.rain*.4; for(const r of RIVER_MESHES) r.m.position.y=ry*(r.brook?1.3:1); });
  // the banks through the fields (outside them the ground itself is the bank)
  const bankMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const bank=(S,side)=>{
    const g=strip(S,[[side,-.25,-.06],[side,.25,.01],[side,.9,.04],[side,1.9,-.075]]); const c=[], wet=new THREE.Color(0x4e4632), dry=new THREE.Color(0x7a6f4c), grass=new THREE.Color(0x5d7038);
    for(let i=0;i<g.attributes.position.count;i++){ const col=i%4; const k=[wet,wet.clone().lerp(dry,.5),dry,grass][col].clone().multiplyScalar(.88+.24*hash2(i*.37,i*.11)); c.push(k.r,k.g,k.b); }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    const b=new THREE.Mesh(g,bankMat); scene.add(b); reflect(b); };
  for(const S of COURSES) for(const side of [1,-1]) bank(S,side);
  // reeds along the banks: thick through the fields, thinner further off (none on the jetties)
  const reeds=[];
  const rg=new THREE.ConeGeometry(.06,1.1,4);
  rg.translate(0,.55,0);
  COURSES.forEach((S,ci)=>{ for(const {p,nx,nz,width} of S.slice(0,-1)){ const inF=TWP.fieldOut(p.x,p.z)<1, far=Math.hypot(p.x,p.z);
    for(const side of [1,-1]){
      if(RAND()>=(inF?.4:far<2500?.14:0)) continue;
      const r=(width+.2+RAND()*1.2)*side;
      const x=p.x+nx*r, z=p.z+nz*r, height=.55+RAND()*.85;
      const dock=LAND.DOCK;
      if(x<dock.x1+.65&&x>dock.x0&&z>dock.z0-.6&&z<dock.z1+.6) continue;
      reeds.push([x,z,height,inF?-.14:p.y-.05]);
    } } });
  const rm=new THREE.InstancedMesh(rg,new THREE.MeshLambertMaterial({color:0xffffff}),Math.max(1,reeds.length));
  const mm=new THREE.Matrix4(), rc=new THREE.Color();
  reeds.forEach(([x,z,h,y],i)=>{
    mm.makeScale(1,h,1);
    mm.setPosition(x,y,z);
    rm.setMatrixAt(i,mm); rm.setColorAt(i,rc.setHex(0x6f8546).lerp(new THREE.Color(0xa49a5e),hash2(x,z)*.5));
  });
  scene.add(rm); reflect(rm);
}
cliffShadows.value.forEach(s=>s.set(1e5,1e5,1,1));   // no crags to shade the fields
// ---- 阿財's round outside: the jetty for water, the road, the dike up to the banyan; a chopping stump with split wood
//      under the tree, and his pole and buckets set down beside it while he works
{ const C=CAI, st=new THREE.MeshLambertMaterial({color:0x6e5a42}), cut=new THREE.MeshLambertMaterial({color:0xc9a878}), wd=new THREE.MeshLambertMaterial({color:0x7b5b3e});
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.42,12),st); sp.position.set(C.stump.x,.21,C.stump.z); scene.add(sp);
  const top=new THREE.Mesh(new THREE.CircleGeometry(.29,14),cut); top.rotation.x=-Math.PI/2; top.position.set(C.stump.x,.425,C.stump.z); scene.add(top);
  for(let i=0;i<9;i++){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,6),i%3?st:cut); l.rotation.z=Math.PI/2; l.rotation.y=.6; l.position.set(C.stump.x+.75+(i%3)*.02,.07+Math.floor(i/3)*.11,C.stump.z-.45+(i%3)*.13); scene.add(l); }
  const g=new THREE.Group(); g.position.set(C.tree.x-.6,0,C.tree.z-.2); g.visible=false; scene.add(g); C.set=g;
  for(const dz of [-.55,.55]){ const b=new THREE.Mesh(new THREE.CylinderGeometry(.14,.12,.3,12),wd); b.position.set(0,.15,dz); g.add(b); const w=new THREE.Mesh(new THREE.CircleGeometry(.125,12),new THREE.MeshLambertMaterial({color:0x5f8f86})); w.rotation.x=-Math.PI/2; w.position.set(0,.28,dz); g.add(w); }
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.7,6),wd); pl.rotation.x=Math.PI/2; pl.position.set(.25,.03,0); g.add(pl); }
// ---- the 茄苳 by the jetty: a tall straight trunk of
{
// reddish-brown bark that flakes in patches, a few big limbs from about five metres, a high, open, irregular crown of light
// green; some twelve metres in all
function qiedongTree(x,z,S=1){ const flk=textCanvas(128,256,(g,w,h)=>{ g.fillStyle='#6e4330'; g.fillRect(0,0,w,h); for(let i=0;i<160;i++){ const c=90+Math.random()*70|0; g.fillStyle=`rgba(${c+40},${c},${c-30},${.25+Math.random()*.35})`; g.beginPath(); g.ellipse(Math.random()*w,Math.random()*h,4+Math.random()*10,6+Math.random()*16,Math.random()*.6,0,6.3); g.fill(); }
      for(let i=0;i<40;i++){ g.strokeStyle='rgba(40,22,14,.35)'; g.lineWidth=1+Math.random()*2; g.beginPath(); const xx=Math.random()*w; g.moveTo(xx,0); g.lineTo(xx+(Math.random()-.5)*10,h); g.stroke(); } });
  flk.wrapS=flk.wrapT=THREE.RepeatWrapping; flk.repeat.set(2,3);
  const bk=new THREE.MeshLambertMaterial({map:flk,color:0xc89a80}), lf=[0x5f8c3c,0x6e9a46,0x557f36,0x7aa452].map(c=>new THREE.MeshLambertMaterial({color:c})), tree=new THREE.Group(); tree.position.set(x,-.18,z); scene.add(tree);
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(.36,.62,6.2,12),bk); tr.position.y=3.1; tr.rotation.z=.04; tree.add(tr);
  for(let i=0;i<5;i++){ const r=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,1.4,6),bk); const a=i/5*6.28+.4; r.position.set(Math.cos(a)*.5,.3,Math.sin(a)*.5); r.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9); tree.add(r); }   // root flare
  const ends=[]; [[0,5.2,.5,3.4],[1.3,5.6,.6,3.0],[2.5,5.0,.55,3.2],[3.8,5.8,.5,2.8],[5.1,5.4,.62,3.3],[.7,6.1,.3,3.6]].forEach(([a,y,tilt,len])=>{
    const L=new THREE.Group(); L.position.set(0,y,0); L.rotation.set(Math.sin(a)*tilt,0,-Math.cos(a)*tilt); tree.add(L);
    const c=new THREE.Mesh(new THREE.CylinderGeometry(.09,.2,len,7),bk); c.position.y=len/2; L.add(c); L.updateMatrixWorld(true); ends.push(new THREE.Vector3(0,len,0).applyMatrix4(L.matrix)); });
  const crown=new THREE.IcosahedronGeometry(1,1); let ci=0;
  for(const e of ends) for(let i=0;i<4;i++){ const c=new THREE.Mesh(crown,lf[(ci++)%lf.length]); c.position.set(e.x+(RAND()-.5)*2.6,e.y+(RAND()-.2)*1.6,e.z+(RAND()-.5)*2.6); c.scale.set(1.5+RAND()*1.1,1+RAND()*.6,1.5+RAND()*1.1); c.rotation.set(RAND(),RAND(),RAND()); tree.add(c); }
  for(let i=0;i<4;i++){ const c=new THREE.Mesh(crown,lf[i%lf.length]); c.position.set((RAND()-.5)*2,10.4+RAND()*1.2,(RAND()-.5)*2); c.scale.set(1.6,1.1,1.6); tree.add(c); }
  tree.scale.setScalar(S); tree.rotation.y=x*.37+z*.11; tree.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.userData={type:'qiedong'}; pickables.push(o); } }); }
qiedongTree(84,18,1); for(const [x,z,S] of TREES.qd) qiedongTree(x,z,S);
// ---- mango trees: round the 曬穀場 and along the boardwalk to the jetty. A straight trunk forking into a few limbs, a dense
//      round crown of long dark leaves in clusters; by Taipei's month: pale flower sprays in February–March, small green
//      fruit in April–May, the crown hung with ripe yellow mangoes in June–July (pick one: it is in your hand; take it to
//      火師 for mango ice), leaves only the rest of the year
const MANGO={fruit:[], picked:new Set((()=>{ try{ const o=JSON.parse(localStorage.getItem('hkMango')||'{}'); return o.d===new Date(Date.now()+8*3600e3).toISOString().slice(0,10)?o.p:[]; }catch{ return []; } })())};
{ const mo=new Date(Date.now()+8*3600e3).getUTCMonth()+1, flower=mo===2||mo===3, green=mo===4||mo===5, ripe=mo===6||mo===7;
  const bark=new THREE.MeshLambertMaterial({color:0x5b4a3c}), leafM=[0x2c5222,0x34602a,0x264a1e].map(c=>new THREE.MeshLambertMaterial({color:c,flatShading:true})),
    flM=new THREE.MeshLambertMaterial({color:0xe6d9a0}), fruitM=new THREE.MeshLambertMaterial({color:ripe?0xf2b33a:0x8fb04a}), blushM=new THREE.MeshLambertMaterial({color:0xd8582a});
  const crownG=new THREE.IcosahedronGeometry(1,1); { const P=crownG.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i),y=P.getY(i),z=P.getZ(i), k=1+.12*Math.sin(x*7+z*5)*Math.cos(y*6); P.setXYZ(i,x*k,y*k,z*k); } crownG.computeVertexNormals(); }
  const fruitG=new THREE.SphereGeometry(1,10,8); fruitG.scale(.8,1.25,.8);
  TREES.mango.forEach(([x,z],ti)=>{ const g=new THREE.Group(); g.position.set(x,LAND.GY,z); g.rotation.y=ti*1.7; scene.add(g); const S=.9+((ti*37)%10)/40; g.scale.setScalar(S);
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.18,.26,2.4,9),bark); tr.position.y=1.2; g.add(tr);
    for(let k=0;k<4;k++){ const a=k/4*6.28+.3, L=new THREE.Mesh(new THREE.CylinderGeometry(.07,.13,2.0,7),bark); L.position.set(Math.cos(a)*.35,3.0,Math.sin(a)*.35); L.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5); g.add(L); }
    const tip=[]; for(let i=0;i<12;i++){ const a=i/12*6.28+(i%3)*.3, r=1.3+(i%4)*.35, y=3.6+((i*7)%5)*.45; const c=new THREE.Mesh(crownG,leafM[i%3]); c.position.set(Math.cos(a)*r,y,Math.sin(a)*r); c.scale.setScalar(1.25+((i*13)%7)/10); g.add(c); tip.push(c.position.clone()); }
    for(let i=0;i<3;i++){ const c=new THREE.Mesh(crownG,leafM[i%3]); c.position.set((i-1)*.6,5.6+i%2*.4,(i%2-.5)*.6); c.scale.setScalar(1.6); g.add(c); }
    const n=ripe?26:green?18:flower?16:0;
    for(let i=0;i<n;i++){ const a=i*2.39996, y=3.3+((i*5)%9)*.28, r=2.35-Math.abs(y-4.5)*.25;
      if(flower){ const f=new THREE.Mesh(new THREE.ConeGeometry(.12,.38,6),flM); f.position.set(Math.cos(a)*r,y+.25,Math.sin(a)*r); f.rotation.x=Math.PI; g.add(f); continue; }
      const st=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.3,4),bark); st.position.set(Math.cos(a)*r,y,Math.sin(a)*r); g.add(st);
      const f=new THREE.Mesh(fruitG,fruitM); f.scale.setScalar(ripe?.075:.05); f.position.set(Math.cos(a)*r,y-.2,Math.sin(a)*r); g.add(f);
      if(ripe&&i%2){ const b=new THREE.Mesh(fruitG,blushM); b.scale.setScalar(.045); b.position.copy(f.position).add(new THREE.Vector3(Math.cos(a)*.04,.03,Math.sin(a)*.04)); g.add(b); f.userData.blush=b; }
      const id=ti*100+i; if(ripe){ f.userData={type:'mango',id,blush:f.userData.blush}; pickables.push(f); MANGO.fruit.push(f); if(MANGO.picked.has(id)){ f.visible=false; st.visible=false; if(f.userData.blush) f.userData.blush.visible=false; } } }
    g.traverse(o=>{ if(o.isMesh&&!o.userData.type){ o.userData={type:'mangotree'}; pickables.push(o); } }); }); }
window.__mangoAct=u=>{ const f=MANGO.fruit.find(q=>q.userData.id===u.id); if(!f||!f.visible) return true;
  f.getWorldPosition(_mgp); if(Math.hypot(_mgp.x-ME.x,_mgp.z-ME.z)>4.5){ toast(NT('mango.far'),2200); return true; }
  f.visible=false; if(f.userData.blush) f.userData.blush.visible=false; MANGO.picked.add(u.id); try{ localStorage.setItem('hkMango',JSON.stringify({d:new Date(Date.now()+8*3600e3).toISOString().slice(0,10),p:[...MANGO.picked]})); }catch{}
  const i=SNACKS.findIndex(x=>x[2]==='mango'); if(window.__cineBt>=0&&window.__cineDrink) window.__cineDrink.put(); setSnack(i); FOOD.biteK=''; toast(NT('mango.pick'),3000); return true; };
const _mgp=new THREE.Vector3();
}
// ---- rice close by: thousands of clumps round you, swaying in waves with the wind (one instanced draw)
{ const blades=[], pan=[], ys=[]; const addQuad=(x0,y0,z0,x1,y1,z1,w,isPan)=>{ const dx=x1-x0, dz=z1-z0, L=Math.hypot(dx,dz)||1, px=-dz/L*w/2, pz=dx/L*w/2; const v=[x0-px,y0,z0-pz, x0+px,y0,z0+pz, x1+px,y1,z1+pz, x0-px,y0,z0-pz, x1+px,y1,z1+pz, x1-px,y1,z1-pz]; blades.push(...v); for(let k=0;k<6;k++){ pan.push(isPan?1:0); } };
  for(let i=0;i<11;i++){ const a=i/11*6.28+((i*7)%3)*.2, r=.05, lean=.16+((i*13)%5)*.03, tx=Math.cos(a)*lean, tz=Math.sin(a)*lean, h=.92+((i*37)%7)*.025; addQuad(Math.cos(a)*r,0,Math.sin(a)*r,tx*.55,h*.6,tz*.55,.022,false); addQuad(tx*.55,h*.6,tz*.55,tx,h,tz,.016,false); }
  for(let i=0;i<7;i++){ const a=i/7*6.28+.3, x=Math.cos(a)*.08, z=Math.sin(a)*.08, x2=Math.cos(a)*.2, z2=Math.sin(a)*.2; addQuad(x*.3,.0,z*.3,x,.98,z,.012,false); addQuad(x,.98,z,x2,.9,z2,.05,true); addQuad(x2,.9,z2,x2*1.25,.76,z2*1.25,.042,true); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(blades,3)); g.setAttribute('pan',new THREE.Float32BufferAttribute(pan,1)); g.computeVertexNormals();
  const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:0xffffff});
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U); sh.vertexShader='attribute float pan; varying float vPan; varying float vH; varying float vW;\n'+RICE_GLSL+'\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.); float w=waveAt(ip.xz); float h=clamp(position.y,0.,1.); vec2 d=normalize(uWind+vec2(1e-4));
      float b=(uAmp*(.55+.45*w)+.06*sin(uTime*3.+ip.x*2.1))*h*h; transformed.x+=d.x*b; transformed.z+=d.y*b; transformed.y-=b*.35*h; vPan=pan; vH=h; vW=w;`);
    sh.fragmentShader='varying float vPan; varying float vH; varying float vW;\n'+RICE_GLSL+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb=riceCol(vPan)*(.55+.55*vH)*(.82+.24*vW);`); };
  const R=24, SP=.55, CAP=Math.ceil((2*R/SP)**2*.8); const im=new THREE.InstancedMesh(g,m,CAP); im.frustumCulled=false; im.count=0; scene.add(im); ZL_DYN.push(im); LAND.rice={im,R,SP,cx:1e9,cz:1e9}; }
// ---- each frame
// rain everywhere outside: the same falling streaks as in the courtyards, in a 70 m square that travels with you; no drops
// under the house's roofs (the courtyards have their own rain) or in the front court
const WORLD_RAIN=(()=>{
  const n=3200, R=35, TOP=26, pos=new Float32Array(n*6), velocity=new Float32Array(n);
  const geometry=new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const material=new THREE.LineBasicMaterial({color:0xc9d3dc,transparent:true,opacity:.3,depthWrite:false});
  const points=new THREE.LineSegments(geometry,material); points.frustumCulled=false; points.visible=false; scene.add(points); ZL_DYN.push(points);
  const B=LAND.BLOCK, F=LAND.FORE, roofed=(x,z)=>(x>B.x0&&x<B.x1&&z>B.z0&&z<B.z1)||(x>F.x0&&x<F.x1&&z>F.z0&&z<F.z1);
  const drop=(i,cx,cz,any)=>{ const x=cx+(Math.random()*2-1)*R, z=cz+(Math.random()*2-1)*R; pos[i*6]=x; pos[i*6+2]=z; pos[i*6+1]=any?Math.random()*TOP:TOP*(.7+Math.random()*.3); velocity[i]=.75+Math.random()*.5; };
  for(let i=0;i<n;i++) drop(i,0,0,true);
  return {points,positions:pos,velocity,n,R,roofed,drop};
})();
const RI={m:new THREE.Matrix4(),q:new THREE.Quaternion(),s:new THREE.Vector3(),v:new THREE.Vector3(),up:new THREE.Vector3(0,1,0)};
function fillRice(cx,cz){ const L=LAND.rice, im=L.im; let n=0; const R=L.R, SP=L.SP, x0=Math.floor((cx-R)/SP)*SP, z0=Math.floor((cz-R)/SP)*SP;
  for(let x=x0;x<cx+R;x+=SP) for(let z=z0;z<cz+R;z+=SP){ const jx=x+(hash2(x,z)-.5)*SP*.6, jz=z+(hash2(z,x)-.5)*SP*.6; if((jx-cx)**2+(jz-cz)**2>R*R||!LAND.paddy(jx,jz)) continue; if(n>=im.instanceMatrix.count) break;
    RI.q.setFromAxisAngle(RI.up,hash2(jx*3,jz*3)*6.28); const sc=.85+hash2(jx,jz*2)*.35; RI.s.set(sc,sc*(.9+hash2(jz,jx)*.25),sc); RI.v.set(jx,LAND.GY,jz); RI.m.compose(RI.v,RI.q,RI.s); im.setMatrixAt(n++,RI.m); }
  im.count=n; im.instanceMatrix.needsUpdate=true; L.cx=cx; L.cz=cz; }
let landT=0;
ZL_ANIM.push(dt=>{ dt=dt||.016; const now=Date.now(), t=performance.now()/1000; U.uTime.value=t;
  // wind from the live weather: direction and a gusting amplitude; stronger in rain
  const wd=(typeof WIND!=='undefined'?WIND.dir:.6)||.6, ws=(typeof WIND!=='undefined'?WIND.speed:2)||2, rainy=(()=>{ try{ return raining(); }catch{ return false; } })();
  U.uWind.value.set(Math.cos(wd),Math.sin(wd)); const gust=.5+.5*Math.sin(t*.23)*Math.sin(t*.071); U.uAmp.value=Math.min(.9,.18+ws*.05+gust*.22+(rainy?.25:0));
  { const ey=ME.fly?ME.fy:0; sky.position.set(ME.x,ey,ME.z); if(STAR_DOME) STAR_DOME.position.set(ME.x,ey,ME.z); }
  WORLD_RAIN.points.visible=WX.rain>.04;
  if(WORLD_RAIN.points.visible){
    const W=WORLD_RAIN, P=W.positions, dir=typeof WIND!=='undefined'?WIND.dir:.6, wx=Math.cos(dir)*.12, wz=Math.sin(dir)*.12, fall=dt*(20+WX.rain*16), len=.45+WX.rain*.25;
    W.points.material.opacity=.16+.22*Math.min(1,WX.rain*1.4);
    const live=Math.round(W.n*Math.min(1,.25+WX.rain));   // light rain: fewer streaks
    for(let i=0;i<W.n;i++){ const o=i*6; let x=P[o], z=P[o+2], y=P[o+1]-fall*W.velocity[i];
      if(y<-.15||Math.abs(x-ME.x)>W.R||Math.abs(z-ME.z)>W.R){ W.drop(i,ME.x,ME.z,y>=-.15); x=P[o]; z=P[o+2]; y=P[o+1]; }
      const hide=i>=live||W.roofed(x,z); P[o+1]=y; P[o+3]=x+wx*len; P[o+4]=hide?y:y+len; P[o+5]=z+wz*len; if(hide){ P[o+3]=x; P[o+5]=z; } }
    W.points.geometry.attributes.position.needsUpdate=true;
  }
  sunDirection.copy(daylight.position).sub(daylight.target.position).normalize();
  landLight.uLandDay.value=SKY_DAY;
  { const k=SKY_DAY, wl=WATER_U.uWaterLight.value; wl.setRGB(.05+.9*k,.07+.88*k,.12+.8*k).lerp(skyHorizon,.12*k).multiplyScalar(1-.22*(WX.cloud||0)); }
  const L=LAND.rice; if(Math.hypot(ME.x-L.cx,ME.z-L.cz)>9) fillRice(ME.x,ME.z);
  if(now-landT<120) return; landT=now;
  // the season, checked now and then
  if(!LAND.seasonT||now-LAND.seasonT>600000){ LAND.seasonT=now; const S=season(); U.uRipe.value=S.ripe; U.uPale.value=S.pale; } });
}

// {% endraw %}
