// {% raw %}
/* ================= 宅外：稻田、地面與水 =================
   2026-12-25 學鳩齋搬到磺水嶺西南的山坳、坐南朝北；這裡照推定圖鋪宅外的地（資料與算高度的 TWP 在 18z-township.js）。
   LAND.FIELD 這一塊是平的田，田埂可以走；再往外是真的地形：宅後南稜、東邊磺水嶺、北邊大陂溪，畫的地面就是能走的地面。
   路、橋、房子、樹、光電板、門前水塘的岸和水草在 19d-near.js。
   The rice always carries ears, its colour follows the month; it waves in the live wind. */
// Render the outdoor scenery at reduced resolution from the mirrored viewpoint.
const outdoorReflection={
  layer:5, target:null, camera:new THREE.PerspectiveCamera(), matrix:new THREE.Matrix4(),
  forward:new THREE.Vector3(), up:new THREE.Vector3(), rotation:new THREE.Quaternion(),
  clip:[new THREE.Plane(new THREE.Vector3(0,1,0),.105)],
  strength:{value:0}, texture:{value:null}, last:-Infinity
};
function reflectOutdoors(now=false){   // now: drawn whatever the hour or the place, by the loading page (22) — the shaders of this picture are its own, and are made there
  const R=outdoorReflection, time=performance.now();
  camera.updateMatrixWorld(); const eye=camera.getWorldPosition(R.eye||(R.eye=new THREE.Vector3()));   // the camera rides in the player's rig
  const visible=window.__entered&&eye.y>-.06&&window.__landOut&&window.__landOut(eye);
  if(!visible&&!now){ R.strength.value=0; return; }
  if(POCKET&&!now){ R.strength.value=0; return; }
  if(!now&&typeof FPS!=='undefined'&&QUALITY.mode!=='best'&&(QUALITY.mode==='light'||FPS.v<34)){ R.strength.value=0; return; }
  if(!now&&time-R.last<340) return;
  if(!R.target){
    R.target=new THREE.WebGLRenderTarget(320,180,{depthBuffer:true,stencilBuffer:false,samples:0});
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
  const shadows=renderer.shadowMap.enabled;
  try{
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
  }
}
const RIVER_HALF_WIDTH=9;
const LAND=(()=>{
  const C={x:19,z:9.8}, BLOCK={x0:-15.6,x1:46.9,z0:-6.6,z1:26.2}, FORE={x0:46.9,x1:53.55,z0:-4.55,z1:24.15};   // the front court with its low walls: the paths outside stop at the wall
  const WALL={x0:-14.1,x1:BLOCK.x1,z0:-4.3,z1:23.9};   // the outer faces of the house's walls: between them and BLOCK's edge is the way along under the eaves
  const YARD={x0:BLOCK.x0-1.4,x1:FORE.x1+1.4,z0:BLOCK.z0-1.4,z1:BLOCK.z1+1.4}, FIELD=TWP.FIELD, DIKE={dx:32,dz:36,ox:3,oz:3.8,w:.45};
  const GY=-.18, WATER_Y=-.125;   // shallow standing water sits just above the paddy soil
  const inBlock=(x,z)=>x>BLOCK.x0&&x<BLOCK.x1&&z>BLOCK.z0&&z<BLOCK.z1, inFore=(x,z)=>x>FORE.x0&&x<FORE.x1&&z>FORE.z0&&z<FORE.z1;
  const DRY={x0:25.2,x1:33.8,z0:26.2,z1:31};   // the laundry's drying yard behind the west wing (LDRY.yard)
  const inYard=(x,z)=>((x>YARD.x0&&x<YARD.x1&&z>YARD.z0&&z<YARD.z1)||(x>DRY.x0&&x<DRY.x1&&z>DRY.z0&&z<DRY.z1))&&!inBlock(x,z)&&!inFore(x,z);
  const inField=(x,z)=>x>FIELD.x0&&x<FIELD.x1&&z>FIELD.z0&&z<FIELD.z1;
  const dikeX=x=>{ const u=((x-DIKE.ox)%DIKE.dx+DIKE.dx)%DIKE.dx; return Math.min(u,DIKE.dx-u); }, dikeZ=z=>{ const u=((z-DIKE.oz)%DIKE.dz+DIKE.dz)%DIKE.dz; return Math.min(u,DIKE.dz-u); };
  const onDike=(x,z)=>inField(x,z)&&!inBlock(x,z)&&!noRice(x,z)&&!EXR.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)&&(dikeX(x)<DIKE.w||dikeZ(z)<DIKE.w);
  const gatePass=(x,z)=>x>BLOCK.x1-.5&&x<FORE.x1+1&&Math.abs(z-9.8)<1.65;
  const eavePass=(x,z)=>inFore(x,z)&&Math.abs(z-9.8)<1.8;
  const underEave=(x,z)=>inBlock(x,z)&&(x<WALL.x0-.25||z<WALL.z0-.25||z>WALL.z1+.25);
  const walk=(x,z)=>(inBlock(x,z)&&(gatePass(x,z)||underEave(x,z)))||(!inBlock(x,z)&&(!inFore(x,z)||eavePass(x,z))&&(inYard(x,z)||onDike(x,z)||onLevee(x,z)||gatePass(x,z)||eavePass(x,z)||TWP.walk(x,z)));
  
  // the river through the fields, drawn once into top-down masks (2 px a metre) so the rice, the dikes, the ground and the
  // walking can look it up cheaply: water = the bed; noRice = the bed and a grass bank on each side; the bank is walkable (onLevee).
  const LEVEE=RIVER_HALF_WIDTH+7, LW=1.1;
  const MASK=(()=>{ const PX=2, x0=FIELD.x0-30, x1=FIELD.x1+30, z0=FIELD.z0-30, z1=FIELD.z1+30;
    const W=Math.ceil((x1-x0)*PX), H=Math.ceil((z1-z0)*PX);
    const draw=fn=>{ const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); c.lineJoin=c.lineCap='round';
      const path=P=>{ c.beginPath(); P.forEach((p,i)=>{ const X=(p[0]-x0)*PX, Y=(p[1]-z0)*PX; i?c.lineTo(X,Y):c.moveTo(X,Y); }); };
      const rivers=(extra,col)=>{ c.strokeStyle=col; for(const R of TWP.RIVERS){ if(R.id==='river') continue; if(R.rim){ path(R.rim(extra)); c.closePath(); c.fillStyle=col; c.fill(); continue; } c.lineWidth=(R.hw+(R.hw<3?Math.min(extra,1.2):extra))*2*PX; path(R.P); c.stroke(); } };
      fn(rivers); const d=c.getImageData(0,0,W,H).data, a=new Uint8Array(W*H); for(let i=0;i<W*H;i++) a[i]=d[i*4]; return a; };
    const noRice=draw(rivers=>rivers(7,'#fff')), levee=new Uint8Array(W*H), water=draw(rivers=>rivers(.5,'#fff'));
    const at=(a,x,z)=>{ const X=Math.floor((x-x0)*PX), Y=Math.floor((z-z0)*PX); return X>=0&&Y>=0&&X<W&&Y<H&&a[Y*W+X]>127; };
    return {x0,z0,x1,z1,W,H,noRice,levee,water,at}; })();
  const noRice=(x,z)=>MASK.at(MASK.noRice,x,z), inRiver=(x,z)=>MASK.at(MASK.water,x,z);
  // the grass bank along the river (between the paddies and the water) is a path: walk along the river, keep 0.6 m off the water
  const onLevee=(x,z)=>noRice(x,z)&&!inRiver(x,z)&&!inRiver(x+.6,z)&&!inRiver(x-.6,z)&&!inRiver(x,z+.6)&&!inRiver(x,z-.6);
  const EXCL=[], EXR=TWP.LANES.slice(), inExcl=(x,z)=>EXCL.some(e=>(x-e.x)**2+(z-e.z)**2<e.r*e.r)||EXR.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
  const paddy=(x,z)=>!inExcl(x,z)&&inField(x,z)&&!inYard(x,z)&&!inBlock(x,z)&&!inFore(x,z)&&!noRice(x,z)&&dikeX(x)>DIKE.w+.15&&dikeZ(z)>DIKE.w+.15;
  return {C,BLOCK,WALL,FORE,YARD,FIELD,DIKE,GY,walk,paddy,inYard,inRiver,EXCL,EXR,inExcl,LEVEE,MASK,noRice,onLevee};
})();
{
const RAND=(()=>{ let s=20261118; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; })();
const hash2=(x,z)=>{ const h=Math.sin(x*127.1+z*311.7)*43758.5453; return h-Math.floor(h); };
const vnoise=(x,z)=>{ const xi=Math.floor(x), zi=Math.floor(z), xf=x-xi, zf=z-zi, u=xf*xf*(3-2*xf), v=zf*zf*(3-2*zf); const a=hash2(xi,zi), b=hash2(xi+1,zi), c=hash2(xi,zi+1), d=hash2(xi+1,zi+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; };
const U={uTime:{value:0},uWind:{value:new THREE.Vector2(1,0)},uAmp:{value:.4},uRipe:{value:.5},uPale:{value:0},uWaterVis:{value:.4},uKind:{value:null},uBlk:{value:(()=>{ const t=new THREE.DataTexture(new Uint16Array(1),1,1,THREE.RedIntegerFormat,THREE.UnsignedShortType); t.internalFormat='R16UI'; t.needsUpdate=true; return t; })()},uBlp:{value:(()=>{ const t=new THREE.DataTexture(new Float32Array(8),2,1,THREE.RGBAFormat,THREE.FloatType); t.needsUpdate=true; return t; })()},uBlkBox:{value:new THREE.Vector4(0,0,0,0)},uKindBox:{value:new THREE.Vector4(0,0,0,0)},uRiv:{value:null},uRivBox:{value:new THREE.Vector4(0,0,0,0)}};
// the land masks for the ground shader: red = the riverbed (painted, so no paddy shows through the water from afar),
// green = no paddy (the grass bank inside the levee, the island)
{ const K=LAND.MASK, n=K.W*K.H, d=new Uint8Array(n*4); for(let i=0;i<n;i++){ d[i*4]=K.water[i]; d[i*4+1]=K.noRice[i]; d[i*4+3]=255; }
  const tex=new THREE.DataTexture(d,K.W,K.H,THREE.RGBAFormat); tex.magFilter=tex.minFilter=THREE.LinearFilter; tex.needsUpdate=true;
  U.uRiv.value=tex; U.uRivBox.value.set(K.x0,K.z0,1/(K.x1-K.x0),1/(K.z1-K.z0)); }
window.__LAND={U,LAND,RAND,vnoise,hash2,WATER_MAT:null,HAZE_GLSL:null};
const reflect=window.__LAND.reflect=o=>{ o.traverse(m=>m.layers.enable(outdoorReflection.layer)); };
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
const landLight={uLandSun:{value:sunDirection},uCliffShadows:cliffShadows,uLandDay:{value:0}}; window.__LAND.landLight=landLight;
const wakes={value:[new THREE.Vector4(),new THREE.Vector4()]};
window.__landWalk=(x,z)=>LAND.walk(x,z); window.__landOut=p=>!(p.x>LAND.WALL.x0-.25&&p.x<LAND.WALL.x1&&p.z>LAND.WALL.z0-.25&&p.z<LAND.WALL.z1+.25)&&!(p.x>LAND.FORE.x0-.1&&p.x<LAND.FORE.x1-.4&&p.z>LAND.FORE.z0&&p.z<LAND.FORE.z1);
// paths outside: straight if the line is clear, otherwise along the dike grid (to the nearest crossing, across, along)
window.__landRoute=(a,b)=>{ if(clearLine(a,b)) return [b]; const p=landPath(a,b); return p&&p.length?p:[b]; };
// a path outside: A* over a 0.25 m grid of where you can walk outside (the dikes, the levee, the yard round the house,
// the boardwalk, the far bank), then pulled tight with clearLine. The old way (along the dike lines) ran through the
// paddies and the house itself, and the walk stopped at the first step.
function landPath(a,b){ const S=.25, pad=24, W=window.__landWalk, D0=LAND.DIKE;
  // the grid lines fall on the dikes' centre lines (32 m and 36 m apart: whole multiples of 0.25 m)
  // by the house the grid takes in the whole yard, so there is always a way round to the other side
  const Y0=LAND.YARD, near0=[a,b].some(p=>p.x>Y0.x0&&p.x<Y0.x1&&p.z>Y0.z0&&p.z<Y0.z1), lo=(k,y)=>Math.min(a[k]-pad,b[k]-pad,near0?y-2:1e9), hi=(k,y)=>Math.max(a[k]+pad,b[k]+pad,near0?y+2:-1e9);
  const x0=D0.ox+Math.floor((lo('x',Y0.x0)-D0.ox)/S)*S, z0=D0.oz+Math.floor((lo('z',Y0.z0)-D0.oz)/S)*S, nx=Math.ceil((hi('x',Y0.x1)-x0)/S)+1, nz=Math.ceil((hi('z',Y0.z1)-z0)/S)+1, N=nx*nz;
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
const HAZE_GLSL='{ float hz=1.-exp(-length(vWP-cameraPosition)/5200.); outgoingLight=mix(outgoingLight,uSkyH,smoothstep(.06,.95,hz)); }';
// ---- the ground: paddies with rows of rice, raised dikes, the waves seen from afar; water shows between the rice
// (most in spring when the rice is young, little at harvest) and mirrors the hills when you look across it
{ const cv=document.createElement('canvas'); cv.width=cv.height=256; const g=cv.getContext('2d'); g.fillStyle='#808080'; g.fillRect(0,0,256,256);
  for(let i=0;i<256;i+=8){ for(let j=0;j<256;j+=3){ const v=150+Math.random()*90; g.fillStyle=`rgb(${v},${v},${v})`; g.fillRect(i+1+Math.random()*2,j,4,2); } }
  const tex=new THREE.CanvasTexture(cv); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.anisotropy=4; tex.repeat.set(9600,9600);
  const m=new THREE.MeshLambertMaterial({map:tex,color:0xffffff});
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U,landLight,WATER_U); sh.vertexShader='varying vec3 vWP; varying vec3 vWN;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz; vWN=normal;');
    sh.fragmentShader='varying vec3 vWP;\nuniform float uWaterVis;\nuniform sampler2D uRiv, uKind, uBlp; uniform highp usampler2D uBlk; uniform vec4 uRivBox, uKindBox, uBlkBox;\nfloat bj(float i,float s){ i=mod(i,101.); return (mod(i*i*3.+i*s+s,101.)/101.-.5)*.56; }\nvarying vec3 vWN;\nvec3 pAdd;\nfloat gh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\nfloat gn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+vec2(1.,1.)),f.x),f.y); }\n'+RICE_GLSL+CLIFF_SHADE+WATER_GLSL+'\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float w=mix(waveAt(vWP.xz),.5,smoothstep(120.,520.,length(cameraPosition-vWP)));   // 風吹的稻浪只在近處看得到，遠了會變成一條一條
      vec3 rc=mix(riceCol(.0),riceCol(1.),.35)*(.74+.3*w);
      float away=1.-step(${LAND.FIELD.x0.toFixed(1)},vWP.x)*step(vWP.x,${LAND.FIELD.x1.toFixed(1)})*step(${LAND.FIELD.z0.toFixed(1)},vWP.z)*step(vWP.z,${LAND.FIELD.z1.toFixed(1)});
      float n1=gn(vWP.xz*.035), n2=gn(vWP.xz*.16+9.), n3=gn(vWP.xz*.9); float inF=1., dry=0., inK=1.; vec3 meadow=vec3(.30,.40,.18)*(.8+.4*diffuseColor.r);
      if(uKindBox.z>0.&&away>0.){ vec2 kv=(vWP.zx-uKindBox.xy+(vec2(n2,gn(vWP.xz*.16+31.))-.5)*9.)*uKindBox.zw; vec4 kt=texture2D(uKind,kv); float steep=1.-clamp(vWN.y,0.,1.);
        inF=smoothstep(.4,.6,kt.a); vec3 g=kt.rgb*(.72+.5*n1)*(.86+.28*n2)*(.9+.2*n3);
        float nd=1.-smoothstep(14.,70.,length(cameraPosition-vWP)); if(nd>0.){ float a4=gn(vWP.xz*3.7), a5=gn(vWP.xz*13.+5.), a6=gn(vWP.xz*41.); g*=mix(1.,.62+.34*a4+.3*a5+.22*a6,nd); g=mix(g,g*vec3(.62,.86,.42),nd*smoothstep(.42,.7,a4*.6+n2*.4)*.8); g=mix(g,vec3(.25,.2,.13)*(.7+.6*a6),nd*smoothstep(.72,.9,gn(vWP.xz*.8+17.)*.7+.3*a5)*.6); }   // 近處看得到草和土
        { float sh_=vWP.y-(${(TWP.J?-TWP.J.E0-.15:-999).toFixed(2)}), sandy=smoothstep(.5,.6,kt.r)*smoothstep(.02,.1,kt.r-kt.b); g=mix(g,vec3(.62,.55,.40)*(.82+.24*n2)*(.9+.2*n3),sandy); g=mix(g,g*vec3(.55,.53,.5),(1.-smoothstep(.15,1.5+.7*n2,sh_))*step(sh_,3.)*.9); float sl=sqrt(max(0.,1.-vWN.y*vWN.y))/max(.2,vWN.y), ph=.5+.5*sin(uTime*.55+vWP.x*.021+gn(vWP.xz*.03)*5.), run=.06+ph*sl*5.5, lace=smoothstep(.3,.62,gn(vWP.xz*1.3+uTime*.15)*.6+gn(vWP.xz*3.9)*.4); g=mix(g,g*vec3(.6,.58,.56),sandy*smoothstep(run+sl*3.,run,sh_)); g=mix(g,vec3(.9,.94,.94),sandy*step(sh_,3.)*(smoothstep(.05+sl*1.1,.0,abs(sh_-run))*(.55+.45*lace)+step(sh_,run)*lace*.45)); }   // 浪花來回，離水近的沙是濕的   // 沙灘，靠水的濕沙深一點
        float wood=smoothstep(.06,.2,kt.g-max(kt.r,kt.b))*step(kt.r,.34); { float cd=length(cameraPosition-vWP), c1=gn(vWP.xz*.115), c2=gn(vWP.xz*.31+7.); g=mix(g,vec3(.045,.085,.028)*(.45+1.5*c1*c1+.8*c2*c1)*(.8+.5*n1),wood*.9*smoothstep(30.,160.,cd)); }   // 遠山的樹冠
        g=mix(g,g*vec3(.55,.66,.5)+vec3(.035,.05,.01)*n3,wood*smoothstep(.35,.6,gn(vWP.xz*.11)));   // 樹冠一叢一叢的明暗
        meadow=mix(g,vec3(.34,.31,.24)*(.7+.6*n2),smoothstep(.34,.52,steep+.1*(n2-.5))*.75);
        dry=smoothstep(.1,.16,min(kt.r,kt.g)-kt.b)*smoothstep(.0,.02,kt.r-kt.g)*(1.-smoothstep(.01,.03,steep))*(1.-smoothstep(.5,.6,kt.r));
        float bank=smoothstep(.006,.022,steep+.006*(n2-.5)); meadow=mix(meadow,vec3(.27,.34,.16)*(.7+.4*n1)*(.8+.4*n3),bank*inF); inF*=1.-bank; }   // 田只在平的地方，斜坡長草
      vec2 ruv=(vWP.xz-uRivBox.xy)*uRivBox.zw; vec2 rm=(uRivBox.z>0.&&ruv.x>0.&&ruv.x<1.&&ruv.y>0.&&ruv.y<1.)?texture2D(uRiv,ruv).rg:vec2(0.); float riv=rm.x; inF*=1.-rm.y; inF*=1.-clamp(${LAND.EXR.map(r=>`step(${r.x0.toFixed(2)},vWP.x)*step(vWP.x,${r.x1.toFixed(2)})*step(${r.z0.toFixed(2)},vWP.z)*step(vWP.z,${r.z1.toFixed(2)})`).join('+')||'0.'},0.,1.);
      vec2 grid=(vWP.xz-vec2(${LAND.DIKE.ox},${LAND.DIKE.oz}))/vec2(${LAND.DIKE.dx.toFixed(1)},${LAND.DIKE.dz.toFixed(1)});
      vec2 plot=floor(grid); float gw=max(fwidth(grid.x),fwidth(grid.y)), gk=1.-smoothstep(.12,.55,gw), dk=gk;   // the plots melt together where they are finer than a pixel
      float ru=vWP.x, rv=vWP.z, town=0., bmix=1344., bs0=0.; vec2 pq0=mod(plot,512.); vec2 edge=(.5-abs(fract(grid)-.5))*vec2(${LAND.DIKE.dx.toFixed(1)},${LAND.DIKE.dz.toFixed(1)}); vec2 bseed=vec2(0.);
      if(away>.5&&uBlkBox.z>0.){   // 田塊：每一區有自己的方向、寬、深、彎度（vr/douan/fields.bin，tools/make-fields.py 算的）；寬度一條一條不同
        ivec2 bi=ivec2(floor((vWP.zx-uBlkBox.xy)*uBlkBox.z)); ivec2 bs=textureSize(uBlk,0); int id=(bi.x<0||bi.y<0||bi.x>=bs.x||bi.y>=bs.y)?0:int(texelFetch(uBlk,bi,0).r);
        if(id>0){ vec4 a=texelFetch(uBlp,ivec2(0,id),0), b=texelFetch(uBlp,ivec2(1,id),0); if(b.x<0.){ town=b.x<-1.5?.5:1.; edge=vec2(99.); plot=vec2(0.); gk=dk=0.; } else { vec2 d=vWP.xz-a.xy; float u=dot(d,a.zw), v=dot(d,vec2(-a.w,a.z)); bmix=b.z; bs0=b.w;
          ru=u; rv=v; float row=floor(v/b.y), cu=u/b.x+bj(row+40.,b.w)*3., k=floor(cu), s2=b.w+row*7.; s2=mod(s2,101.); if(cu<k+bj(k,s2)) k-=1.; else if(cu>=k+1.+bj(k+1.,s2)) k+=1.; float fy=v/b.y-row;
          edge=vec2(min(cu-k-bj(k,s2),k+1.+bj(k+1.,s2)-cu)*b.x,min(fy,1.-fy)*b.y); plot=vec2(k,row)+vec2(b.w*5.,b.w*3.); pq0=vec2(k,row); float pxm=max(length(vec2(dFdx(vWP.x),dFdx(vWP.z))),length(vec2(dFdy(vWP.x),dFdy(vWP.z)))); gw=pxm/b.x; gk=1.-smoothstep(.3,1.1,gw); dk=1.-smoothstep(.5,2.2,pxm); } } }
      vec2 big=floor(grid/vec2(9.,11.));  float plotTone=mix(.25+.5*fract(sin(dot(big,vec2(12.98,78.23)))*4375.85),fract(sin(dot(mod(plot,512.),vec2(37.71,67.13)))*2718.15),gk);
      float wetEdge=(1.-smoothstep(.5,1.45,min(edge.x,edge.y)))*dk;
      float paddyMask=inF*mix(1.,step(.5,edge.x)*step(.5,edge.y),dk);
      vec3 V=normalize(cameraPosition-vWP); float dist=length(cameraPosition-vWP);
      float rows=.5+.5*cos(vWP.x*20.94)*(1.-smoothstep(6.,26.,dist));
      float wet=paddyMask*clamp(uWaterVis*(.25+.75*sqrt(max(V.y,0.)))*(.55+.45*rows)+wetEdge*.35,0.,1.);
      vec3 mud=vec3(.17,.155,.10)*(.85+.3*plotTone);
      vec3 field=mix(rc*(.71+.40*diffuseColor.r)*(.87+.21*plotTone),vec3(.20,.25,.14),wetEdge*.45);
      int kd=3; if(away>.5){   // 每一塊田種的不一樣（和下面 plotKind 同一個算法）：顏色和種法跟近處長出來的作物一致
        float hk=floor(pq0.x/2.), p1=mod(hk*hk*3.+pq0.y*pq0.y*5.+hk*pq0.y*7.+bs0*11.,101.)/101., p2=mod(pq0.x*pq0.x*7.+pq0.y*pq0.y*3.+pq0.x*pq0.y*5.+bs0*13.,101.)/101., c0=p1<.58?mod(bmix,16.):p1<.86?mod(floor(bmix/16.),16.):floor(bmix/256.);
        kd=int(c0+.5); if(kd==0) kd=uPale<=.1?3:p2<.36?2:p2<.6?0:p2<.78?11:p2<.92?1:10;
        float n9=gn(vWP.xz*2.7), h7=fract(p2*57.), nr=1.-smoothstep(14.,46.,dist), no=1.-smoothstep(60.,260.,dist);
        #define RW(g,a,b) mix(.5,smoothstep(a,b,.5+.5*cos(ru*6.2832/(g))),1.-smoothstep((g)*26.,(g)*90.,dist))
        vec3 soil=vec3(.20,.15,.10)*(.8+.4*n9), c=field;
        if(kd==0) c=mix(vec3(.33,.28,.16),vec3(.50,.43,.25),RW(.3,.3,.8)*.55+.3*gn(vWP.xz*2.1)), c=mix(c,vec3(.25,.33,.12),smoothstep(.42,.8,gn(vWP.xz*.07+bs0)*.65+.35*n9)*.75), c*=.8+.28*RW(2.6,.15,.7);
        else if(kd==1) c=mix(mud*.85,vec3(.24,.40,.09),RW(.3,.5,.95)*(.4+.35*n2));
        else if(kd==2) c=mix(vec3(.22,.33,.06),vec3(.60,.52,.05),(.3+.5*gn(vWP.xz*.9)+.2*n2)*(1.-.75*nr));
        else if(kd==4) c=mix(soil,(h7<.4?vec3(.15,.31,.07):h7<.7?vec3(.27,.41,.12):vec3(.12,.25,.10))*(.65+.6*n9),RW(1.2,.25,.55));
        else if(kd==5) c=mix(soil*.8,vec3(.20,.31,.07)*(.7+.5*n9),mix(.78,.1+.6*RW(.75,.2,.8),nr));
        else if(kd==6) c=mix(mix(vec3(.17,.24,.06),vec3(.33,.39,.15),.25+.6*n9),soil*1.1,nr*(.85-.6*RW(1.3,.1,.9)));
        else if(kd==7) c=mix(vec3(.32,.20,.12)*(.8+.3*n9),vec3(.19,.29,.17)*(.75+.5*n9),RW(1.5,.2,.6));
        else if(kd==8||kd==9){ float gp=kd==8?3.:5.; vec2 tc=(fract(vec2(ru,rv)/gp+.5)-.5)*gp; float crown=1.-smoothstep(gp*.26,gp*.42,length(tc)+(n9-.5)*.8); c=mix(mix(vec3(.24,.33,.11),vec3(.33,.30,.17),.6*n2)*(.8+.3*n3),kd==8?vec3(.17,.30,.07):vec3(.075,.14,.035),mix(.55,crown,no)); }
        else if(kd==10) c=mix(vec3(.23,.31,.10),vec3(.42,.38,.19),smoothstep(.3,.75,.6*n2+.4*n9))*(.8+.35*n3);
        else if(kd==11) c=vec3(.215,.16,.105)*(.72+.4*RW(.9,.1,.9)+.3*(n9-.5));
        vec3 mix_=mix(vec3(.25,.33,.11),field,.3); c*=.88+.24*plotTone; field=mix(mix_,c,gk);
        if(kd!=3) wet*=1.-gk; if(kd==1) wet=max(wet,gk*paddyMask*(.55-.2*RW(.3,.5,.95))); if(kd==11) wet=max(wet,gk*paddyMask*.5*smoothstep(.62,.72,gn(vWP.xz*.12+bs0))); }
      { float outF=1.-step(${LAND.FIELD.x0.toFixed(1)},vWP.x)*step(vWP.x,${LAND.FIELD.x1.toFixed(1)})*step(${LAND.FIELD.z0.toFixed(1)},vWP.z)*step(vWP.z,${LAND.FIELD.z1.toFixed(1)});   // beyond the real dikes, painted ones
        field=mix(field,vec3(.25,.31,.13),outF*dk*(1.-smoothstep(.35,.85,min(edge.x,edge.y)))); wet*=1.-outF*dk*(1.-smoothstep(.35,.85,min(edge.x,edge.y))); }
      if(away>.5){ vec2 dq=mod(plot,512.); float d1=mod(dq.x*dq.x*5.+dq.y*dq.y*3.+dq.x*dq.y*11.,97.)/97.; vec3 cr=d1<.2?vec3(.34,.25,.15):d1<.38?vec3(.20,.32,.08):d1<.5?vec3(.30,.42,.13):d1<.62?vec3(.46,.41,.22):d1<.7?vec3(.15,.25,.09):meadow; float rw=.5+.5*sin(dot(vWP.xz,vec2(.8,.6))*(d1<.38?7.:4.)); meadow=mix(meadow,cr*(.78+.3*n3)*(1.-.22*rw*(1.-smoothstep(12.,60.,length(cameraPosition-vWP)))),dry*gk*.8); }   // 旱田：翻好的土、菜、甘蔗、收完的
      meadow*=mix(1.,.80+.40*plotTone-.22*dk*(1.-smoothstep(.3,.8,min(edge.x,edge.y))),dry);   // 旱田也分得出一塊一塊
      float shade=cliffShade(vWP);
      vec2 s=ripples(vWP.xz*1.7,uWind*.5,uTime)*(.018+.05*uAmp); vec3 n=normalize(vec3(-s.x,1.,-s.y));
      float F=waterFresnel(V,n);
      field=mix(field,mud,wet)*(1.-F*wet);
      diffuseColor.rgb=mix(meadow,field,inF)*(1.-.48*shade);
      if(town>0.&&away>.5){   // 聚落裡的地面：水泥地，接縫、補過的痕跡；村子裡夾著菜園和泥土
        float q1=gn(vWP.xz*.21+3.), q2=gn(vWP.xz*1.9), q3=gn(vWP.xz*9.), nr=1.-smoothstep(18.,70.,dist); vec3 cc=mix(vec3(.335,.33,.31),vec3(.25,.25,.245),q1)*(.84+.22*q2)*(1.-nr*.2*(q3-.5)); vec2 jt=abs(fract(vWP.xz/3.2)-.5)*3.2; cc*=1.-.28*nr*(1.-smoothstep(.0,.035,1.6-max(jt.x,jt.y)));
        float gd=smoothstep(.0,.06,gn(vWP.xz*.083+40.)-(town>.9?.74:.56)); vec3 so=mix(vec3(.25,.2,.13),vec3(.2,.3,.1),smoothstep(.35,.6,gn(vWP.xz*.6+5.)))*(.8+.4*q3); diffuseColor.rgb=mix(diffuseColor.rgb,mix(cc,so,gd),inK); }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.34,.29),riv);
      pAdd=(waterSky(vWP,V,n,.025)*F*(1.-shade*.3)+waterGlint(V,n)*(1.-shade)*.6)*wet*inF*(1.-riv);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=pAdd;').replace('#include <opaque_fragment>',HAZE_GLSL+'\n#include <opaque_fragment>'); };
  m.polygonOffset=true; m.polygonOffsetFactor=2; m.polygonOffsetUnits=30;   // kept a little behind the roads and the water, which lie almost on it
  // 地面的種類：一格 10 公尺的顏色，a＝這裡是不是水田
  window.__LAND.ground={m,U}; const BLK=window.__LAND.blk={}; const bj=(i,s)=>{ i=((i%101)+101)%101; return ((i*i*3+i*s+s)%101/101-.5)*.56; }, m101=x=>((x%101)+101)%101;
  /* 這一點在哪塊田：{a,b}＝田塊編號，e＝離田埂幾公尺（和上面的 shader 同一個算法） */
  const plotAt=window.__LAND.plotAt=(x,z)=>{ const D=LAND.DIKE; if(BLK.I&&TWP.fieldOut(x,z)>0){ const i=Math.floor((x-BLK.x0)/BLK.s), j=Math.floor((z-BLK.z0)/BLK.s), id=i<0||j<0||i>=BLK.h||j>=BLK.w?0:BLK.I[i*BLK.w+j]; if(id){ const q=id*8, P=BLK.P; if(P[q+4]<0) return {a:0,b:0,e:99,c:1,s:0,town:P[q+4]<-1.5?.5:1}; const dx=x-P[q], dz=z-P[q+1], c=P[q+2], s=P[q+3], du=P[q+4], dv=P[q+5], mx=P[q+6], r=P[q+7], u=dx*c+dz*s, v=-dx*s+dz*c;
      const row=Math.floor(v/dv), s2=m101(r+row*7), cu=u/du+bj(row+40,r)*3; let k=Math.floor(cu); if(cu<k+bj(k,s2)) k--; else if(cu>=k+1+bj(k+1,s2)) k++; const fy=v/dv-row; return {a:k+r*5,b:row+r*3,e:Math.min((cu-k-bj(k,s2))*du,(k+1+bj(k+1,s2)-cu)*du,fy*dv,(1-fy)*dv),c,s,u,v,k,r:row,w:r,mx,id}; } }
    const u=(x-D.ox)/D.dx, v=(z-D.oz)/D.dz, f=(t,d)=>{ t-=Math.floor(t); return Math.min(t,1-t)*d; }; return {a:Math.floor(u),b:Math.floor(v),e:Math.min(f(u,D.dx),f(v,D.dz)),c:1,s:0,u:x,v:z,k:((Math.floor(u)%512)+512)%512,r:((Math.floor(v)%512)+512)%512,w:0,mx:1344,id:0}; };
  window.__LAND.setBlocks=buf=>{ const V=new DataView(buf), n=V.getUint32(0,true), w=V.getUint32(4,true), h=V.getUint32(8,true); Object.assign(BLK,{w,h,x0:V.getFloat32(12,true),z0:V.getFloat32(16,true),s:V.getFloat32(20,true),P:new Float32Array(buf,24,n*8),I:new Uint16Array(buf,24+n*32,w*h)}); const t=new THREE.DataTexture(BLK.I,w,h,THREE.RedIntegerFormat,THREE.UnsignedShortType); t.internalFormat='R16UI'; t.unpackAlignment=2; t.needsUpdate=true; const p=new THREE.DataTexture(BLK.P,2,n,THREE.RGBAFormat,THREE.FloatType); p.needsUpdate=true; U.uBlk.value=t; U.uBlp.value=p; U.uBlkBox.value.set(BLK.z0,BLK.x0,1/BLK.s,0); };
  /* 這塊田種什麼：−1 聚落 0 稻樁 1 剛插秧 2 油菜 3 稻子 4 蔬菜 5 玉米 6 甘蔗 7 鳳梨 8 香蕉 9 果園 10 休耕 11 剛翻的土。每一區有三種作物（mx），相鄰兩塊一組 */
  window.__LAND.plotKind=(x,z,q)=>{ const p=q||plotAt(x,z); if(p.town) return -1; const h=Math.floor(p.k/2), a=m101(h*h*3+p.r*p.r*5+h*p.r*7+p.w*11)/101, b=m101(p.k*p.k*7+p.r*p.r*3+p.k*p.r*5+p.w*13)/101, c=a<.58?p.mx%16:a<.86?Math.floor(p.mx/16)%16:Math.floor(p.mx/256); return c?c:U.uPale.value<=.1?3:b<.36?2:b<.6?0:b<.78?11:b<.92?1:10; };
  if(TWP.J){ const PAL=window.__LAND.PAL={canal:[0x7f9a55,1],spring:[0x6f9a5c,1],terrace:[0x74995a,1],tannan:[0x709a5c,1],minor:[0x86995c,1],east:[0x8c9a5a,1],dry:[0x98985e,1],pine:[0x919a5a,1],wet:[0x6f8f6c,0],landfill:[0x8a8378,0],bed:[0xb9b4a8,0],bedfarm:[0x9a9c6c,0],quarry:[0xa39d90,0],scrub:[0x7d8b58,0],hill:[0x52703a,0],mtn:[0x4a6836,0],sand:[0xcfc49c,0],wind:[0x49683f,0],vterr:[0x7f9a58,0],tea:[0x66823f,0],hdry:[0x86895a,0],pond:[0x4c5a44,0],tang:[0x66743f,0],water:[0x6a7460,0],sea:[0x8f8a6c,0],yard:[0x7f8462,0]};
    const W=(TWP.NZ+1)>>1, N=(TWP.NX+1)>>1, d=new Uint8Array(W*N*4), c=new THREE.Color(); for(let i=0;i<W*N;i++){ const [h,a]=PAL[TWP.J.kinds[TWP.KIND[i]]]||PAL.scrub; c.setHex(h); d[i*4]=c.r*255; d[i*4+1]=c.g*255; d[i*4+2]=c.b*255; d[i*4+3]=a*255; }
    const t=new THREE.DataTexture(d,W,N,THREE.RGBAFormat); t.magFilter=t.minFilter=THREE.LinearFilter; t.needsUpdate=true; U.uKind.value=t; U.uKindBox.value.set(TWP.Z0-5,TWP.X0-5,1/(W*10),1/(N*10)); }
  const addG=(g,o)=>{ const q=new THREE.Mesh(g,m); q.receiveShadow=true; q.userData={type:'floor'}; pickables.push(q); scene.add(q); reflect(q); ZL_DYN.push(q); return q; };
  if(!TWP.J){ const F0=LAND.FIELD, g=new THREE.PlaneGeometry(12000,12000,24,24); g.rotateX(-Math.PI/2); g.translate((F0.x0+F0.x1)/2,LAND.GY,(F0.z0+F0.z1)/2); addG(g); }
  else { const {S,X0,Z0,NX,NZ,node,FINE}=TWP, up=(i,j)=>{ const a=Math.max(0,i-1), b=Math.min(NX-1,i+1), c=Math.max(0,j-1), d=Math.min(NZ-1,j+1), dx=(node(b,j)-node(a,j))/((b-a)*S), dz=(node(i,d)-node(i,c))/((d-c)*S), l=Math.hypot(dx,1,dz); return [-dx/l,1/l,-dz/l]; };
    // 一塊地：格子 i0…i1 × j0…j1，每 k 格一點；fix＝細格的外緣要貼著粗格的邊；edge＝最外圈往下垂一道裙邊，和遠山之間不露縫
    const patch=(i0,i1,j0,j1,k,hole)=>{ const P=[], Q=[], UV=[], I=[], n=(j1-j0)/k+1, rows=(i1-i0)/k+1; for(let i=i0;i<=i1;i+=k) for(let j=j0;j<=j1;j+=k){ let y=node(i,j); const x=X0+i*S, z=Z0+j*S; if(k===1&&FINE){ if((x===FINE.x0||x===FINE.x1)&&j%2) y=(node(i,j-1)+node(i,j+1))/2; if((z===FINE.z0||z===FINE.z1)&&i%2) y=(node(i-1,j)+node(i+1,j))/2; } P.push(x,y,z); Q.push(...up(i,j)); UV.push((x+6000)/12000,(6000-z)/12000); }
      for(let a=0;a<rows-1;a++) for(let b=0;b<n-1;b++){ if(hole&&hole(i0+a*k,j0+b*k)) continue; const v=a*n+b; I.push(v,v+1,v+n+1,v,v+n+1,v+n); }
      const skirt=(L)=>{ for(let q=0;q<L.length;q++){ const v=L[q]; P.push(P[v*3],P[v*3+1]-45,P[v*3+2]); Q.push(Q[v*3],Q[v*3+1],Q[v*3+2]); UV.push(0,0); const w=P.length/3-1; if(q){ const u=L[q-1]; I.push(u,v,w-1,v,w,w-1,u,w-1,v,v,w-1,w); } } }, row=a=>Array.from({length:n},(_,b)=>a*n+b), col=b=>Array.from({length:rows},(_,a)=>a*n+b);
      if(i0===0) skirt(row(0)); if(i1===NX-1) skirt(row(rows-1)); if(j0===0) skirt(col(0)); if(j1===NZ-1) skirt(col(n-1));
      if(!I.length) return; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2)); g.setIndex(I); addG(g); };
    const at=(v,o)=>Math.round((v-o)/S), f=FINE&&[at(FINE.x0,X0),at(FINE.x1,X0),at(FINE.z0,Z0),at(FINE.z1,Z0)];
    if(f) for(let i=f[0];i<f[1];i+=40) for(let j=f[2];j<f[3];j+=40) patch(i,i+40,j,j+40,1);
    for(let i=0;i<NX-1;i+=80) for(let j=0;j<NZ-1;j+=80) patch(i,Math.min(NX-1,i+80),j,Math.min(NZ-1,j+80),2,f&&((a,b)=>a>=f[0]&&a<f[1]&&b>=f[2]&&b<f[3])); } }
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
  for(let x=Math.ceil((F.x0-D.ox)/D.dx)*D.dx+D.ox;x<F.x1;x+=D.dx) cut(F.z0,F.z1,z=>!(z>LAND.YARD.z0&&z<LAND.YARD.z1&&x>LAND.YARD.x0&&x<LAND.YARD.x1)&&!LAND.inYard(x,z)&&!LAND.inRiver(x,z)&&!LAND.noRice(x,z)&&!LAND.inExcl(x,z),(a,b)=>ridge(x,a,x,b));
  for(let z=Math.ceil((F.z0-D.oz)/D.dz)*D.dz+D.oz;z<F.z1;z+=D.dz) cut(F.x0,F.x1,x=>!(z>LAND.YARD.z0&&z<LAND.YARD.z1&&x>LAND.YARD.x0&&x<LAND.YARD.x1)&&!LAND.inYard(x,z)&&!LAND.inRiver(x,z)&&!LAND.noRice(x,z)&&!LAND.inExcl(x,z),(a,b)=>ridge(a,z,b,z));
  { const R=TWP.POND.rim(7), n=R.length; for(let i=0;i<n;i+=2){ const a=R[i], b=R[Math.min(n,i+2)%n]; if((a[0]+b[0])/2>70) ridge(a[0],a[1],b[0],b[1]); } }   // 水塘草地外圍一圈順順的田埂
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); geo.setIndex(idx); geo.computeVertexNormals();
  const berm=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})); berm.receiveShadow=true; scene.add(berm); }
// the 曬穀場 round the house
{ const Y=LAND.YARD, B=LAND.WALL, earth=new THREE.MeshLambertMaterial({color:0xb5a07a});
  const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>new THREE.Vector2(x,-z));
  const sh=new THREE.Shape(rect(Y.x0,Y.x1,Y.z0,Y.z1));
  sh.holes.push(new THREE.Path(rect(B.x0+.1,B.x1-.3,B.z0+.1,B.z1-.1).reverse()));
  const yg=new THREE.ShapeGeometry(sh); yg.rotateX(-Math.PI/2);
  { const Dy=LDRY.yard, dg=new THREE.Mesh(new THREE.PlaneGeometry(Dy.x1-Dy.x0,Dy.z1-Dy.z0),earth); dg.rotation.x=-Math.PI/2; dg.position.set((Dy.x0+Dy.x1)/2,-.03,(Dy.z0+Dy.z1)/2); dg.userData={type:'floor'}; pickables.push(dg); scene.add(dg); }   // the drying yard
  const yard=new THREE.Mesh(yg,earth); yard.position.y=-.027; yard.receiveShadow=true; yard.userData={type:'floor'}; pickables.push(yard); scene.add(yard); }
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
  const course=R=>{ const c=new THREE.CatmullRomCurve3(R.P.map(([x,z,w])=>new THREE.Vector3(x,w-E0,z)),false,'catmullrom',.5), m=Math.max(8,Math.round(c.getLength()/(R.tw?1.5:R.hw<3?3:6))), out=[], segLen=c.getLength()/m;
    let prevY=null;
    for(let i=0;i<=m;i++){ const u=i/m, p=c.getPointAt(u), t=c.getTangentAt(u), l=Math.hypot(t.x,t.z)||1;
      const k=u*c.getLength(), width=R.tw?R.tw(u):R.hw<3?R.hw+.3*Math.sin(k*.2):R.hw+1.2*Math.sin(k*.02)+.7*Math.sin(k*.05);
      const slope=prevY==null?0:Math.max(0,(prevY-p.y)/segLen), rapid=ss(slope,.09,.4);
      if(R.tw){ const z=TWP.POND.Z0+(TWP.POND.Z1-TWP.POND.Z0)*u; p.set((TWP.POND.SO(z)+TWP.POND.NO(z))/2,p.y,z); }
      out.push({p,d:new THREE.Vector3(R.tw?0:t.x/l,0,R.tw?1:t.z/l),nx:R.tw?-1:-t.z/l,nz:R.tw?0:t.x/l,width,rapid}); prevY=p.y; } return out; };
  const COURSES=TWP.COURSES=TWP.RIVERS.map(course);
  const rivM=waterMat(1); window.__LAND.sea=()=>waterMat(2); rivM.polygonOffset=true; rivM.polygonOffsetFactor=-1; rivM.polygonOffsetUnits=-4;
  const RIVER_MESHES=[]; window.__LAND.water={strip,course,rivM};
  COURSES.forEach((S,ri)=>{ const w=new THREE.Mesh(strip(S,[[1,.15,0],[-1,.15,0]],true),rivM); scene.add(w); ZL_DYN.push(w); reflect(w); RIVER_MESHES.push({m:w,k:TWP.RIVERS[ri].id==='river'?1:.05}); });
  // 水位跟著天氣漲落: a modest rise in rain (WX.rain, set in 04-zhiliao from the weather fetch), the brooks flashier than the river
  ZL_ANIM.push(()=>{ const ry=WX.rain*.4; for(const r of RIVER_MESHES) r.m.position.y=ry*r.k; });
  // reeds along the banks: thick through the fields, thinner further off (none on the jetties)
  const reeds=[];
  const rg=new THREE.ConeGeometry(.06,1.1,4);
  rg.translate(0,.55,0);
  COURSES.forEach((S,ci)=>{ if(TWP.RIVERS[ci].tw) return; for(const {p,nx,nz,width} of S.slice(0,-1)){ const inF=TWP.fieldOut(p.x,p.z)<1, far=Math.hypot(p.x,p.z);
    for(const side of [1,-1]){
      if(RAND()>=(inF?.4:far<1500?.3:0)) continue;
      const r=(width+.2+RAND()*1.2)*side;
      const x=p.x+nx*r, z=p.z+nz*r, height=.55+RAND()*.85;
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
// ---- 阿翔's chopping stump by the wall, with split wood, and his pole and buckets set down beside it while he works
{ const C=CAI, st=new THREE.MeshLambertMaterial({color:0x6e5a42}), cut=new THREE.MeshLambertMaterial({color:0xc9a878}), wd=new THREE.MeshLambertMaterial({color:0x7b5b3e});
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.42,12),st); sp.position.set(C.stump.x,.21,C.stump.z); scene.add(sp);
  const top=new THREE.Mesh(new THREE.CircleGeometry(.29,14),cut); top.rotation.x=-Math.PI/2; top.position.set(C.stump.x,.425,C.stump.z); scene.add(top);
  for(let i=0;i<9;i++){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,6),i%3?st:cut); l.rotation.z=Math.PI/2; l.rotation.y=.6; l.position.set(C.stump.x+.75+(i%3)*.02,.07+Math.floor(i/3)*.11,C.stump.z-.45+(i%3)*.13); scene.add(l); }
  const g=new THREE.Group(); g.position.set(C.tree.x,0,C.tree.z-1.3); g.visible=false; scene.add(g); C.set=g;
  for(const dz of [-.55,.55]){ const b=new THREE.Mesh(new THREE.CylinderGeometry(.14,.12,.3,12),wd); b.position.set(0,.15,dz); g.add(b); const w=new THREE.Mesh(new THREE.CircleGeometry(.125,12),new THREE.MeshLambertMaterial({color:0x5f8f86})); w.rotation.x=-Math.PI/2; w.position.set(0,.28,dz); g.add(w); }
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.7,6),wd); pl.rotation.x=Math.PI/2; pl.position.set(.25,.03,0); g.add(pl); }
// ---- rice close by: thousands of clumps round you, swaying in waves with the wind (instanced, in 4 × 4 squares, so what is behind you or behind the house is not drawn)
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
  const R=24, SP=.55, N=4, T=2*R/N, CAP=Math.ceil((T/SP+2)**2);
  const ims=Array.from({length:N*N},()=>{ const im=new THREE.InstancedMesh(g,m,CAP); im.count=0; im.boundingSphere=new THREE.Sphere(); im.raycast=()=>{}; scene.add(im); ZL_DYN.push(im); return im; }); LAND.rice={ims,N,T,R,SP,cx:1e9,cz:1e9}; }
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
function fillRice(cx,cz){ const L=LAND.rice, {ims,N,T}=L, n=new Array(N*N).fill(0), sq=v=>Math.max(0,Math.min(N-1,Math.floor(v/T))); const R=L.R, SP=L.SP, x0=Math.floor((cx-R)/SP)*SP, z0=Math.floor((cz-R)/SP)*SP;
  for(let x=x0;x<cx+R;x+=SP) for(let z=z0;z<cz+R;z+=SP){ const jx=x+(hash2(x,z)-.5)*SP*.6, jz=z+(hash2(z,x)-.5)*SP*.6; if((jx-cx)**2+(jz-cz)**2>R*R||!LAND.paddy(jx,jz)) continue; const k=sq(jx-cx+R)*N+sq(jz-cz+R), im=ims[k]; if(n[k]>=im.instanceMatrix.count) continue;
    RI.q.setFromAxisAngle(RI.up,hash2(jx*3,jz*3)*6.28); const sc=.85+hash2(jx,jz*2)*.35; RI.s.set(sc,sc*(.9+hash2(jz,jx)*.25),sc); RI.v.set(jx,LAND.GY,jz); RI.m.compose(RI.v,RI.q,RI.s); im.setMatrixAt(n[k]++,RI.m); }
  ims.forEach((im,k)=>{ im.count=n[k]; im.visible=n[k]>0; im.instanceMatrix.needsUpdate=true; im.boundingSphere.center.set(cx-R+(Math.floor(k/N)+.5)*T,.5,cz-R+(k%N+.5)*T); im.boundingSphere.radius=T*.71+1; }); L.cx=cx; L.cz=cz; }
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
