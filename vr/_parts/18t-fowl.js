// {% raw %}
/* ================= 前埕的雞和鵝 =================
   二十八隻：家雞一公五母、五隻小雞、原雞一對、絲羽烏骨雞、波蘭雞、塞布萊特、剪了飛羽的環頸雉一對、日本長尾雞、九隻鵝。
   身體在 vr/fowl.bin、羽色在 vr/fowl.webp（tools/make-fowl.mjs 算出來的），低頭、轉頭、走路、坐下都在著色器裡：全部的雞一次畫完，全部的鵝一次畫完。
   雞在前埕和大門外那一條自己走、啄、張望，一群一群的；傍晚或下雨走斜板回雞舍。每個人畫面上的雞各走各的。
   鵝永遠一群：開門以後由褐色的公鵝帶頭，出大門、走田埂到門前水塘，游水、上岸吃草理毛，傍晚原路回來。位置全部由時鐘算（COOP.TM，跟著後台 plan.yu），每個人看到的一樣。
   座標：鳥自己的前方是 +x，轉角 yaw 的方向是 (cos,-sin)。說明文字在後台 texts 的 fw 開頭那幾則。 */
for(const [key,title,body] of [
  ['fwhen','家雞','一隻紅羽黑尾的公雞帶著五隻母雞，黃褐、麻花、黑的都有。白天滿埕啄，天快黑自己排隊走斜板回去睡。'],
  ['fwchick','小雞','跟著麻花母雞走，一步都不肯離遠。黃的和帶條紋的都有。'],
  ['fwjungle','原雞','家雞的祖先，東南亞林子裡的紅原雞。公雞一身金紅，尾巴墨綠發亮；母雞是落葉的顏色，比家雞小一圈，也機警得多。'],
  ['fwsilkie','絲羽烏骨雞','羽毛沒有鉤子，摸起來像絲。白毛、烏臉、藍色的耳朵，脾氣最好。'],
  ['fwpolish','波蘭雞','一身黑，頭上一球白冠，遮得牠常常要歪頭才看得到前面。'],
  ['fwseb','塞布萊特矮雞','個子很小，每一根羽毛都鑲著一圈黑邊，英國人花了三十年才培育出來。'],
  ['fwpheasant','環頸雉','剪短了一邊的飛羽，飛不起來，就在埕裡過日子。公的一身銅紅、白頸圈；母的是枯草的顏色，躲起來很難找。'],
  ['fwonaga','日本長尾雞','土佐的尾長雞，尾羽不換，一直長。平常待在高架上讓尾巴垂下來，一天下來走幾趟，拖著尾巴很小心地走。'],
  ['fwgoose','鵝','六白三褐，做什麼都一起。早上貞姨拿竹竿趕牠們走田埂去門前水塘游水，傍晚再帶回來，睡在雞舍的下層。看門比狗還凶。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
const FOWL=(()=>{
  const V=THREE.Vector3, PI=Math.PI, TAU=PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a)); return t*t*(3-2*t); }, R=Math.random, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), hsh=(a,b=0)=>{ const h=Math.sin(a*127.1+b*311.7)*43758.5453; return h-Math.floor(h); };
  const {nowS,TM,isOpen}=COOP;

  // ------------------------------------------------------------ one drawing for a whole flock: every point knows whose it is, and each bird is five vec4
  //   A x,y,z,yaw   B 低頭 0–1（負的是仰頭）、轉頭、走路的相位、步子大小   C 坐下、左右搖、尾巴、大小（0 不畫）   D 步幅、抬腳、臀高、頸根   E 臀的 x、坐下降多少、仰俯
  const BIRD=`
    attribute vec3 aPk; attribute vec2 aIn; uniform vec4 uF[NB*5];
    void fowl(inout vec3 p,inout vec3 n,float neck){ int i=int(aIn.x+.5)*5; vec4 A=uF[i],B=uF[i+1],C=uF[i+2],D=uF[i+3],E=uF[i+4]; float lw=abs(aIn.y), s=sign(aIn.y);
      p+=aPk*B.x; p.x+=neck*neck*sin(B.z*2.)*.016*B.w; float a=B.y*neck, c=cos(a), k=sin(a); p.x-=D.w; p.xz=vec2(c*p.x+k*p.z,-k*p.x+c*p.z); p.x+=D.w; n.xz=vec2(c*n.x+k*n.z,-k*n.x+c*n.z);
      if(lw>0.){ p.x+=lw*s*sin(B.z)*D.x*B.w; p.y+=lw*max(0.,s*cos(B.z))*D.y*B.w; p=mix(p,vec3(E.x,D.z,p.z*.7),C.x*min(1.,lw*3.)); }
      p.y-=E.y*C.x; float up=1.-lw, r=C.y*up; p.yz=vec2(cos(r)*p.y-sin(r)*p.z,sin(r)*p.y+cos(r)*p.z); r=E.z*up; vec2 q=p.xy-vec2(E.x,D.z); p.xy=vec2(E.x,D.z)+vec2(cos(r)*q.x-sin(r)*q.y,sin(r)*q.x+cos(r)*q.y);
      float t=max(0.,-p.y); p.z+=C.z*t*t; p*=C.w; c=cos(A.w); k=sin(A.w); p=vec3(c*p.x+k*p.z,p.y,-k*p.x+c*p.z)+A.xyz; n=vec3(c*n.x+k*n.z,n.y,-k*n.x+c*n.z); }`;
  const tex=new THREE.TextureLoader().load('fowl.webp?v=1'); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  function flock(kinds){ const N=kinds.length, u={uF:{value:Array.from({length:N*5},()=>new THREE.Vector4())}}, head='\n#define NB '+N+BIRD+'\n';
    const mat=new THREE.MeshStandardMaterial({map:tex,vertexColors:true,alphaTest:.45,roughness:.66,side:THREE.DoubleSide}); mat.onBeforeCompile=q=>{ q.uniforms.uF=u.uF; q.vertexShader=head+q.vertexShader.replace('#include <color_vertex>','vColor=vec4(pow(color.rgb,vec3(2.2)),1.);').replace('#include <beginnormal_vertex>','vec3 fP=position, objectNormal=normal; fowl(fP,objectNormal,color.a);').replace('#include <begin_vertex>','vec3 transformed=fP;');
      q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')); }; mat.customProgramCacheKey=()=>'hk-fowl'+N;
    const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}); dep.onBeforeCompile=q=>{ q.uniforms.uF=u.uF; q.vertexShader=head+'\nattribute vec4 color;\n'+q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position, fN=vec3(0.,1.,0.); fowl(transformed,fN,color.a);'); }; dep.customProgramCacheKey=()=>'hk-fowld'+N;
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3)); g.setAttribute('aPk',new THREE.Float32BufferAttribute(new Float32Array(9),3)); g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(6),2)); g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(12),4)); g.setAttribute('aIn',new THREE.Float32BufferAttribute(new Float32Array(6),2)); g.setIndex([0,1,2]);
    const m=new THREE.Mesh(g,mat); m.customDepthMaterial=dep; m.castShadow=m.receiveShadow=true; m.raycast=()=>{}; m.matrixAutoUpdate=false; g.boundingSphere=new THREE.Sphere(new V(50,0,10),20); scene.add(m); NPC_DYN.push(m);
    const F={m,u:u.uF.value,N,kinds,C:[]};
    F.ready=FOWLBIN.then(G=>{ let n=0,ni=0; for(const k of kinds){ n+=G[k].v; ni+=G[k].i; } const P=new Float32Array(n*3),M=new Float32Array(n*3),Nn=new Int8Array(n*4),U=new Uint16Array(n*2),K=new Uint8Array(n*4),A=new Float32Array(n*2),I=new Uint32Array(ni); let o=0,oi=0;
      kinds.forEach((k,b)=>{ const h=G[k], s=h.s/32767; F.C[b]=h; for(let i=0;i<h.v*3;i++){ P[o*3+i]=h.P[i]*s; M[o*3+i]=h.M[i]*s; } for(let i=0;i<h.v;i++){ A[(o+i)*2]=b; A[(o+i)*2+1]=h.N[i*4+3]/127; } Nn.set(h.N,o*4); U.set(h.U,o*2); K.set(h.K,o*4); for(let i=0;i<h.i;i++) I[oi+i]=h.I[i]+o; o+=h.v; oi+=h.i; const u=F.u; u[b*5+3].set(h.st,h.lift,h.hy,h.nx); u[b*5+4].set(h.hx,h.drop,0,0); });
      const q=new THREE.BufferGeometry(), at=(k,a,s,nm)=>q.setAttribute(k,new THREE.BufferAttribute(a,s,nm)); at('position',P,3); at('aPk',M,3); at('normal',Nn,4,true); at('uv',U,2,true); at('color',K,4,true); at('aIn',A,2); q.setIndex(new THREE.BufferAttribute(I,1)); q.boundingSphere=m.geometry.boundingSphere; m.geometry.dispose(); m.geometry=q; F.ok=true; }); LATE.push(F.ready.catch(()=>{}));
    // where they all are: an honest sphere, for what is out of sight
    F.bound=(L,pad)=>{ let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y=0; for(const b of L){ x0=Math.min(x0,b.x); x1=Math.max(x1,b.x); z0=Math.min(z0,b.z); z1=Math.max(z1,b.z); y=Math.max(y,b.y||0); } const s=m.geometry.boundingSphere; s.center.set((x0+x1)/2,y/2+.2,(z0+z1)/2); s.radius=Math.hypot(x1-x0,z1-z0,y)/2+pad; };
    return F; }
  const put=(F,i,b)=>{ const u=F.u, o=i*5; u[o].set(b.x,b.y||0,b.z,b.yaw); u[o+1].set(b.pk||0,b.tn||0,b.ph||0,b.am||0); u[o+2].set(b.sit||0,b.roll||0,b.sway||0,b.sc??1); u[o+4].z=b.pitch||0; };
  // what the mouse finds: a box round each bird, never drawn
  const boxes=(L,type,w,h)=>L.map(b=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*.8)); m.userData={type:b.type||type,aim:()=>VRT[b.type||type].title}; m.geometry.translate(0,h/2,0); m.matrixAutoUpdate=false; pickables.push(m); return b.box=m; }), boxAt=b=>{ const m=b.box; m.position.set(b.x,b.sc===0?-50:b.y||0,b.z); m.rotation.y=b.yaw; m.updateMatrix(); m.matrixWorld.copy(m.matrix); };
  // a soft dark patch under each, so they stand on the ground on a dull day too
  const soft=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), q=g.createRadialGradient(32,32,2,32,32,31); q.addColorStop(0,'rgba(0,0,0,.55)'); q.addColorStop(.45,'rgba(0,0,0,.3)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
  const flat=(n,map,o={})=>{ const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,...o}),n); m.frustumCulled=false; m.raycast=()=>{}; m.visible=false; scene.add(m); NPC_DYN.push(m); return m; };
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _y=new V(0,1,0), _p=new V(), _s=new V(), lay=(m,i,x,y,z,yaw,a,b)=>m.setMatrixAt(i,_m.compose(_p.set(x,y,z),_q.setFromAxisAngle(_y,yaw),_s.set(a,1,b)));
  const stride=(b,d,h,dt)=>{ const v=d/Math.max(dt,1e-3), am=v<.02?0:clamp(.45+v*1.1,0,1.15); b.am=lerp(b.am||0,am,Math.min(1,dt*9)); if(h&&am) b.ph=((b.ph||0)+d*PI/(2*h.st*am))%(TAU*50); return v; };

  /* ============================================================ 雞 ============================================================ */
  // 種類、哪一群、說明；0 家雞 1 原雞 2 觀賞雞 3 環頸雉；in 白天留在雞舍裡、mom 跟著誰
  const HENS=[['cock',0,'fwhen'],['henBuff',0,'fwhen'],['henBuff',0,'fwhen',{in:1}],['henPart',0,'fwhen'],['henPart',0,'fwhen'],['henBlack',0,'fwhen'],['jungleCock',1,'fwjungle'],['jungleHen',1,'fwjungle'],['silkie',2,'fwsilkie'],['polish',2,'fwpolish'],['sebSilver',2,'fwseb'],['pheasant',3,'fwpheasant'],['pheasantHen',3,'fwpheasant'],['chickY',0,'fwchick',{mom:4}],['chickB',0,'fwchick',{mom:4}],['chickY',0,'fwchick',{mom:4}],['chickB',0,'fwchick',{mom:4}],['chickY',0,'fwchick',{mom:4}],['onaga',4,'fwonaga'],['onagaPerch',4,'fwonaga']];
  const hens=HENS.map(([k,g,type,o],i)=>({i,k,g,type,...o,x:49,y:0,z:18,yaw:R()*TAU,st:'look',t:R()*3,pk:0,tn:0,ph:R()*6,am:0,sit:0,sc:1,v:0,pace:/chick/.test(k)?.5:/Cock|cock|pheasant$/.test(k)?.34:.28}));
  const HF=flock(HENS.map(h=>h[0])), onG=hens[18], onP=hens[19], PERCH={x:48.985,y:1.78,z:23.0};
  boxes(hens.slice(0,13),'fwhen',.36,.46); boxes(hens.slice(13,18),'fwchick',.14,.14); boxes([onG,onP],'fwonaga',.4,.5); onP.box.geometry.translate(0,-.5,0); onP.box.geometry.scale(1,2,1);
  // their beds: two poles, the pheasants in their own bay, the hen with chicks in the straw
  const BEDS=[[51.8,1.29,19.5],[51.8,1.29,19.85],[52.3,1.56,19.6],[51.8,1.29,20.25],[51.75,.99,20.75],[52.3,1.56,19.95],[52.3,1.56,20.7],[52.3,1.56,21.0],[52.35,.99,21.4],[52.3,1.56,20.35],[52.3,1.56,21.35],[51.8,1.29,22.5],[52.3,1.56,22.75]]; hens.forEach((b,i)=>{ b.bed=BEDS[i]||[51.75+.16*Math.cos(i*2.3),.985,20.75+.16*Math.sin(i*2.3)]; });
  const FEEDAT=[51.18,.985,21.0], WAY=[[49.15,0,21.3],[49.42,.0,21.3],[50.62,.965,21.3],[51.12,.985,21.3]];
  // where they may go: the front court and the strip outside the gate, on a quarter-metre grid, looked over again now and then (the trays come out, the gate shuts)
  const GR={x0:46.95,z0:-4.1,s:.25,nx:32,nz:111}, ok=new Uint8Array(GR.nx*GR.nz), dist=new Int16Array(GR.nx*GR.nz), cell=(x,z)=>{ const i=Math.floor((x-GR.x0)/GR.s), j=Math.floor((z-GR.z0)/GR.s); return i<0||j<0||i>=GR.nx||j>=GR.nz?-1:j*GR.nx+i; }, cx=c=>GR.x0+(c%GR.nx+.5)*GR.s, cz=c=>GR.z0+(Math.floor(c/GR.nx)+.5)*GR.s, free=(x,z)=>{ const c=cell(x,z); return c>=0&&ok[c]===1; };
  let look=0, seenAt=-1e9; const scan=n=>{ const w=NPC_WALK; NPC_WALK=true; try{ for(let k=0;k<n;k++){ const c=look, x=cx(c), z=cz(c); ok[c]=walkable(x,z)&&!(x>50.4&&z>3.1&&z<6.85&&x<53)&&!(x>48.7&&x<51.2&&z>20.7&&z<21.9)?1:0; if(++look>=ok.length){ look=0; field(); return true; } } }finally{ NPC_WALK=w; } return false; };
  // how far every cell is from the foot of the ramp: going home is walking down this slope
  function field(){ dist.fill(-1); const L=[]; for(const [x,z] of [[48.6,21.3],[48.6,21.05],[48.6,21.55]]){ const c=cell(x,z); if(ok[c]){ dist[c]=0; L.push(c); } } for(let q=0;q<L.length;q++){ const c=L[q], a=c%GR.nx; for(const n of [a>0?c-1:-1,a<GR.nx-1?c+1:-1,c-GR.nx,c+GR.nx]) if(n>=0&&n<ok.length&&ok[n]&&dist[n]<0){ dist[n]=dist[c]+1; L.push(n); } } }
  const clear=(x0,z0,x1,z1)=>{ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.15); for(let i=1;i<=n;i++) if(!free(lerp(x0,x1,i/n),lerp(z0,z1,i/n))) return false; return true; };
  const homeTime=()=>{ const s=nowS(); return s<TM.open||s>=TM.hensIn||raining(); };
  const FEED=()=>{ const s=nowS(), W=COOP.W; return s>=W.feed[0]&&s<W.feed[1]; };
  const LEAD=[0,6,8,11];
  function aim(b){ const ld=LEAD[b.g], boss=b.i===ld, mo=b.mom!=null?hens[b.mom]:null; b.go=null; if(b.i===18&&Math.hypot(b.x-48.3,b.z-21.6)>3.2){ b.go={x:48.3,z:21.9}; return; }
    let ax=b.x, az=b.z, r0=.5, r1=2.4; if(mo){ ax=mo.x; az=mo.z; r0=.16; r1=.6; } else if(!FEED()&&window.__dogLie&&b.g!==1&&b.g!==3&&b.i!==18&&(Math.hypot(window.__dogLie.x-b.x,window.__dogLie.z-b.z)<7)&&R()<.75){ ax=window.__dogLie.x; az=window.__dogLie.z; r0=.5; r1=1.0; }   /* 小黑趴下來了，圍過去看 */
    else if(FEED()&&b.g<3){ ax=48.7; az=19.9; r0=.2; r1=1.2; } else if(boss){ r0=1.4; r1=7; } else if(b.i!==18){ const L=hens[ld]; if(Math.hypot(L.x-b.x,L.z-b.z)>3){ ax=L.x; az=L.z; r1=2.2; } }
    for(let k=0;k<9;k++){ const a=R()*TAU, r=r0+(r1-r0)*R(), x=ax+Math.cos(a)*r, z=az+Math.sin(a)*r; if(!free(x,z)||!clear(b.x,b.z,x,z)||hens.some(o=>o!==b&&o.sc&&!o.y&&Math.hypot(o.x-x,o.z-z)<(mo?.13:.42))) continue; b.go={x,z}; return; }
    // cut off from the others: along the slope that everything here knows
    if(!mo&&!free(b.x,b.z)){ let best=1e9; for(let c=0;c<ok.length;c++) if(ok[c]){ const d=Math.hypot(cx(c)-b.x,cz(c)-b.z); if(d<best){ best=d; b.go={x:cx(c),z:cz(c)}; } } } else if(mo) b.go={x:mo.x+(R()-.5)*.5,z:mo.z+(R()-.5)*.5}; }
  function next(b){ const q=R(), chick=b.mom!=null, wild=b.g===1||b.g===3; b.pkN=0; if(chick&&Math.hypot(hens[b.mom].x-b.x,hens[b.mom].z-b.z)>.75){ aim(b); if(b.go){ b.st='walk'; b.t=9; return; } }
    if(q<.42){ b.st='peck'; b.t=2.5+R()*6; } else if(q<(chick?.85:.74)){ aim(b); b.st=b.go?'walk':'look'; b.t=b.go?14:1.5; } else if(q<.93){ b.st='look'; b.t=(wild?1.6:1)*(1+R()*2.4); } else if(q<.965&&/ock/.test(b.k)&&!FEED()){ b.st='crow'; b.t=2.6; } else { b.st=chick||wild?'look':'rest'; b.t=chick||wild?1:9+R()*16; } b.tw=(R()-.5)*(b.st==='look'?1.9:.5); }
  const steer=(b,x,z,v,dt)=>{ const dx=x-b.x, dz=z-b.z, d=Math.hypot(dx,dz)||1e-6, w=Math.atan2(-dz,dx), e=wrap(w-b.yaw); b.yaw+=e*Math.min(1,dt*7); const k=v*Math.max(.1,1-Math.abs(e)/1.6), s=Math.min(d,k*dt); b.x+=dx/d*s; b.z+=dz/d*s; return d-s; };
  // set down where the hour says, without the walk there: on arriving, or when they were out of sight for long
  function settle(){ while(!scan(ok.length)); const inn=homeTime(), L=[]; for(let c=0;c<ok.length;c++) if(ok[c]&&dist[c]>=0&&cx(c)<52.6) L.push(c); let lead={}; for(const b of hens){ if(b.i===19) continue; b.pt=null; if(b.i!==18&&(inn||b.in)){ bed(b); continue; } b.home=0; b.y=0; b.sit=0; const c0=L[Math.floor(R()*L.length)], a=b.mom!=null?hens[b.mom]:lead[b.g]; for(let k=0;k<40;k++){ const x=a?a.x+(R()-.5)*(b.mom!=null?.8:3):cx(c0), z=a?a.z+(R()-.5)*(b.mom!=null?.8:3):cz(c0); if(free(x,z)){ b.x=x; b.z=z; break; } } if(!lead[b.g]) lead[b.g]=b; next(b); } onG.x=48.4; onG.z=21.9; onG.y=0; onP.up=1; }
  const bed=b=>{ b.home=2; [b.x,b.y,b.z]=b.in&&!homeTime()?FEEDAT:b.bed; b.sit=b.in&&!homeTime()?0:1; b.yaw=b.in&&!homeTime()?0:PI+(hsh(b.i)-.5)*.6; b.st='bed'; b.tn=0; };
  // the ramp and the way through the door, there and back
  const along=(b,L,dt)=>{ if(!b.pt) b.pt=L.slice(); let left=(b.home===1?.42:.5)*dt; while(left>0&&b.pt.length){ const [x,y,z]=b.pt[0], dx=x-b.x, dz=z-b.z, dy=y-b.y, d=Math.hypot(dx,dy,dz); if(d<.01){ b.pt.shift(); continue; } const s=Math.min(left,d); b.x+=dx/d*s; b.y+=dy/d*s; b.z+=dz/d*s; if(Math.hypot(dx,dz)>.02) b.yaw+=wrap(Math.atan2(-dz,dx)-b.yaw)*Math.min(1,dt*7); left-=s; } return !b.pt.length; };
  let last=0; const LAST={peck:8,walk:9,look:3,crow:2.6,rest:20}, WAIT=()=>[...WAY].reverse();
  function hen(b,dt,inn){ const x0=b.x, z0=b.z; let pk=0, tn=0, sit=0;
    if(CRE.led){ // where they are comes from whoever runs them (07c-creatures.js); how they hold themselves is worked out here
      const q=FLK.pos(b.i,dt); if(q){ b.x=q.x; b.z=q.z; b.y=q.y; b.yaw=q.r; } b.t-=dt;
      if(b.home===2){ sit=b.sitT||0; b.sit=sit; if(b.in&&!sit&&!inn&&nowS()%23<15) pk=.42+.4*Math.max(0,Math.sin(performance.now()/160+b.i)); tn=sit&&b.mom==null?2.3*(b.i%2?1:-1):0; }
      else if(b.home) {} else if(inn){ if(b.st!=='walk'&&b.am<.05) pk=Math.max(0,Math.sin(performance.now()/260+b.i))>.5?1:0; }
      else if(b.st==='peck'){ const c=(Math.max(0,b.t)*1.25+b.i*.37)%1.6; pk=c<1.05?.78+.22*Math.sin(c*19):.1; } else if(b.st==='look') tn=b.tw*(Math.floor(b.t*1.3)%2?1:-.6); else if(b.st==='crow') pk=b.t>0?-.34*ss(0,.4,2.6-b.t)*ss(0,.5,b.t):0; else if(b.st==='rest'){ sit=1; tn=b.tw; } }
    else if(b.home===2){ const stay=inn||b.in&&!homeTime(); b.pt=null; if(b.in&&!b.sit&&!inn&&nowS()%23<15) pk=.42+.4*Math.max(0,Math.sin(performance.now()/160+b.i)); if(!stay&&isOpen()&&(b.wait=(b.wait??R()*70)-dt)<0){ b.wait=null; b.home=3; } else { sit=b.sit; tn=sit&&b.mom==null?2.3*(b.i%2?1:-1):0; if(b.in&&(b.sit>0)!==inn) bed(b); } }
    else if(b.home===3){ if(along(b,[...WAY].reverse(),dt)){ b.home=0; b.y=0; b.pt=null; next(b); } }
    else if(b.home===1){ if(along(b,[...WAY,[(51.3+b.bed[0])/2,.985,b.bed[2]],b.bed],dt)) bed(b); }
    else if(inn){ // down the slope to the ramp, one after another
      if((b.wait=(b.wait??R()*(raining()?14:90))-dt)<0){ const c=cell(b.x,b.z), v=b.pace*1.7; if(c>=0&&dist[c]>1){ let n=c; const a=c%GR.nx; for(const q of [a>0?c-1:-1,a<GR.nx-1?c+1:-1,c-GR.nx,c+GR.nx,a>0?c-GR.nx-1:-1,a<GR.nx-1?c-GR.nx+1:-1,a>0?c+GR.nx-1:-1,a<GR.nx-1?c+GR.nx+1:-1]) if(q>=0&&q<dist.length&&dist[q]>=0&&dist[q]<dist[n]) n=q; steer(b,cx(n),cz(n),v,dt); } else if(steer(b,WAY[0][0],WAY[0][2],v,dt)<.06){ b.home=1; b.wait=null; b.pt=null; } }
      else pk=Math.max(0,Math.sin(performance.now()/260+b.i))>.5?1:0; }
    else { b.t-=dt; let run=0;
      // out of the way of anybody walking through
      if(!b.flee) for(const p of [ME,...near]) if(!(p===ME&&ME.fly)&&Math.hypot(p.x-b.x,p.z-b.z)<(b.g===1||b.g===3?1.15:.75)){ const a=Math.atan2(b.z-p.z,b.x-p.x); for(const q of [0,.6,-.6,1.2,-1.2,2,-2]){ const x=b.x+Math.cos(a+q)*1.5, z=b.z+Math.sin(a+q)*1.5; if(free(x,z)){ b.go={x,z}; b.st='walk'; b.t=3; b.flee=1; break; } } break; }
      if(b.t<=0){ b.flee=0; next(b); }
      if(b.st==='walk'){ const mo=b.mom!=null?hens[b.mom]:null, far=mo?Math.hypot(mo.x-b.x,mo.z-b.z):0, v=b.pace*(b.flee?3.4:mo?clamp(far*1.6,.5,1.5):1), px=b.x, pz=b.z; const d=steer(b,b.go.x,b.go.z,v,dt); if(!free(b.x,b.z)&&free(px,pz)){ b.x=px; b.z=pz; b.t=0; } else if(d<.03){ b.flee=0; b.t=0; } }
      else if(b.st==='peck'){ const c=(b.t*1.25+b.i*.37)%1.6; pk=c<1.05?.78+.22*Math.sin(c*19):.1; b.yaw+=Math.sin(b.t*.7+b.i)*dt*.12; }
      else if(b.st==='look'){ tn=b.tw*(Math.floor(b.t*1.3)%2?1:-.6); } else if(b.st==='crow'){ pk=-.34*ss(0,.4,2.6-b.t)*ss(0,.5,b.t); b.pt0=pk; } else if(b.st==='rest'){ sit=ss(0,1,b.t); tn=b.tw; }
      // a hand's breadth between one and the next
      for(const o of hens) if(o!==b&&o.sc&&!o.home&&o.i<18){ const r=b.mom!=null||o.mom!=null?.12:.27, dx=b.x-o.x, dz=b.z-o.z, d=Math.hypot(dx,dz); if(d<r&&d>1e-4){ const k=(r-d)*Math.min(1,dt*3)/d, x=b.x+dx*k, z=b.z+dz*k; if(free(x,z)){ b.x=x; b.z=z; } } } }
    const q=Math.min(1,dt*(b.home===0&&b.st==='peck'?14:6)); b.pk+=(pk-b.pk)*q; b.tn+=(tn-b.tn)*Math.min(1,dt*8); if(b.home!==2) b.sit+=(sit-b.sit)*Math.min(1,dt*2.5);
    stride(b,Math.hypot(b.x-x0,b.z-z0),HF.C[b.i],dt); b.roll=Math.sin(b.ph)*.035*b.am; b.pitch=(b.home===1||b.home===3)&&b.y>.03&&b.y<.93?(b.home===1?.55:-.55):0; }
  // the long-tailed cock: most of the day on his high perch; for a quarter of an hour or so in every two hours he goes down, his tail drawn along behind him
  function onaga(dt){ const s=nowS(), m=s/60, down=!homeTime()&&s>8*3600&&m%120>=60&&m%120<78, t=performance.now()/1000; onP.x=PERCH.x; onP.z=PERCH.z; onP.y=PERCH.y; onP.yaw=0; onP.sway=.018*Math.sin(t*.8)+.012*Math.sin(t*1.9);
    if(onP.jump!=null){ onP.jump+=dt/1.1; const u=Math.min(1,onP.jump), k=onP.up?u:1-u, G=onP.gx||(onP.gx={x:48.5,z:21.8}); onG.x=lerp(G.x,PERCH.x,k); onG.z=lerp(G.z,PERCH.z,k); onG.y=PERCH.y*k+.35*Math.sin(u*PI); onG.yaw+=wrap((onP.up?Math.atan2(-(PERCH.z-G.z),PERCH.x-G.x):Math.atan2(PERCH.z-G.z,-(PERCH.x-G.x)))-onG.yaw)*Math.min(1,dt*9); onG.am=1; onG.ph+=dt*14; onG.pitch=.35*Math.sin(u*PI); if(u>=1){ onP.jump=null; onG.pitch=0; if(!onP.up){ onG.y=0; onG.home=0; next(onG); } } onP.sc=0; onG.sc=1; return; }
    if(onP.up===undefined) onP.up=1; if(onP.up&&down){ onP.up=0; onP.jump=0; onP.gx={x:48.35,z:21.9}; return; } if(!onP.up&&!down){ onP.up=1; onP.jump=0; onP.gx={x:onG.x,z:onG.z}; return; }
    onP.sc=onP.up?1:0; onG.sc=onP.up?0:1; if(onP.up){ const n=Math.floor(t/2.7), day=isOpen(); onP.sit+=((day?0:.9)-(onP.sit||0))*Math.min(1,dt*2); onP.tn+=((day?(hsh(n,3)-.5)*1.9:2.3)-onP.tn)*Math.min(1,dt*6); onP.pk+=((day&&hsh(n,5)>.86?-.3:0)-onP.pk)*Math.min(1,dt*5); } else { onG.home=0; hen(onG,dt,false); } }
  let near=[], shut=true;
  const FLK=CRE.flock('hens',hens.slice(0,19),{ idle:()=>!HF.ok||performance.now()-seenAt>1000, state:b=>({s:b.st,h:b.home||0,w:Math.round((b.tw||0)*100)/100,k:b.home===2&&b.sit>.5?1:0}),
    hear:(b,s)=>{ if(b.st!==s.s||s.s==='peck') b.t=LAST[s.s]||3; b.st=LAST[s.s]||s.s==='bed'?s.s:'look'; b.home=num(s.h); b.tw=num(s.w); b.sitT=s.k?1:0; b.flee=0; },
    take:()=>{ if(performance.now()-seenAt>1000) return; while(!scan(ok.length)); for(const b of hens){ if(b.i===19) continue; b.pt=null; b.wait=null; b.go=null; b.flee=0; if(b.home===1||b.home===3){ const L=b.home===3?WAIT():[...WAY,[(51.3+b.bed[0])/2,.985,b.bed[2]],b.bed]; let k=0, d=9; L.forEach(([x,y,z],i)=>{ const e=Math.hypot(x-b.x,y-b.y,z-b.z); if(e<d){ d=e; k=i; } }); b.pt=L.slice(k); } else if(b.home!==2) next(b); } } });
  // -------- blobs: one for every bird on the ground
  const blob=flat(29,soft), SZ={chick:.17,seb:.34}; hens.forEach(b=>{ b.bl=/chick/.test(b.k)?.16:/seb/.test(b.k)?.38:.56; });
  function court(dt){ const d=Math.hypot(ME.x-50,ME.z-10), on=d<48||HF.m.visible&&d<90; if(HF.m.visible!==on) HF.m.visible=on; if(!on&&!CRE.by(50,10,60)||!HF.ok) return; const t=performance.now(); if(t-seenAt>4000&&!CRE.led) settle(); seenAt=t; if(!CRE.led) scan(24); near.length=0; for(const p of CRE.folk()) if(!p.me&&!p.fly&&p.x>46.5&&p.x<55.5) near.push(p); for(const id in NPC){ const n=NPC[id]; if(n.g.visible&&n.x>46.5&&n.x<55.5) near.push(n); } for(const c of window.__CATS?.cats||[]) if(c.dog&&c.root.visible&&c.x>46.5&&!c.up&&!(c.st==='rest'&&(c.pose==='sphinx'||c.pose==='loaf'))) near.push(c);   /* 黑狗走過來也讓 */
    dt=Math.min(dt,.1); const inn=homeTime(); for(const b of hens) if(b.i<18) hen(b,dt,inn); onaga(dt); for(const b of hens){ put(HF,b.i,b); boxAt(b); } HF.bound(hens,onG.sc?2.3:1.1); }

  /* ============================================================ 鵝 ============================================================ */
  const GK=['gooseBrown','gooseWhite','gooseWhite','gooseBrown','gooseWhite','gooseWhite','gooseWhite','gooseBrown','gooseWhite'], GF=flock(GK), SPEED=.5;
  // the road, from the arches to the water; each goose has a bed of its own and joins the road through its own arch
  const ROAD=[[50.1,17.7],[50.5,13.2],[51.5,10.6],[53,9.8],[54.0,9.9],[54.45,11],[54.45,14.4],[55.2,15.55],[57,15.8],[91,15.8],[98.2,15.5],[104,15.2]], ROW=[[0,.05],[.8,-.2],[1.05,.2],[1.85,-.05],[2.6,.22],[2.8,-.2],[3.6,.05],[4.35,.2],[4.6,-.18]];
  const BED=[[51.45,19.75],[51.9,19.55],[51.9,20.1],[52.4,19.75],[51.45,22.45],[51.45,22.95],[51.9,22.6],[52.35,23.0],[52.4,22.4]];
  const poly=P=>{ const L=[0]; for(let i=1;i<P.length;i++) L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); return {P,L,len:L[L.length-1]}; }, on1=(Q,s,o)=>{ s=clamp(s,0,Q.len); let i=1; while(i<Q.P.length-1&&Q.L[i]<s) i++; const a=Q.P[i-1], b=Q.P[i], t=(s-Q.L[i-1])/((Q.L[i]-Q.L[i-1])||1); o.x=lerp(a[0],b[0],t); o.z=lerp(a[1],b[1],t); return o; }, _a={}, _b={}, _c={}, on=(Q,s,o)=>{ on1(Q,s-.45,_a); on1(Q,s,_b); on1(Q,s+.45,_c); o.x=(_a.x+_b.x*2+_c.x)/4; o.z=(_a.z+_b.z*2+_c.z)/4; const dx=_c.x-_a.x, dz=_c.z-_a.z, l=Math.hypot(dx,dz)||1; o.nx=-dz/l; o.nz=dx/l; return o; };
  const geese=GK.map((k,i)=>{ const [x,z]=BED[i], far=i>3, az=COOP.ARC[far?1:0]; return {i,k,type:'fwgoose',lag:ROW[i][0],off:ROW[i][1],bed:BED[i],way:poly([BED[i],[51.2,az],[50.5,az],...(far?[[50.0,22.35],[48.95,21.95],[48.95,20.6]]:[]),...ROAD]),x,z,y:0,yaw:PI,pk:0,tn:0,ph:R()*6,am:0,sit:0,sc:1}; });
  boxes(geese,'fwgoose',.6,.75);
  const L0=geese[0].way.len, LONG=(L0+ROW[8][0]+3)/SPEED;   // from the first step out to the last one in the water
  const FLOW=(t,o)=>{ o.x=113+4*Math.sin(t/211); o.z=15.2+2.4*Math.sin(t/143+1); return o; }, _f={}, _g={};
  // on the water: loosely round a middle that drifts up and down the river; on the bank: each on its own patch of grass, a few steps now and then
  const swim=(b,t,o)=>{ FLOW(t,_f); const a=b.i*2.4+.25*Math.sin(t/61+b.i), r=.55+.75*Math.sqrt(b.i)+.25*Math.sin(t/29+b.i*1.7); o.x=_f.x+Math.cos(a)*r*1.25+.35*Math.sin(t/17+b.i*2.1); o.z=_f.z+Math.sin(a)*r*.9+.3*Math.cos(t/19+b.i*1.3); return o; };
  const grass=(b,t,o)=>{ const T=21+b.i, n=Math.floor(t/T+b.i*.31), u=ss(0,.24,t/T+b.i*.31-n), at=(k,q)=>{ const a=hsh(k*3+b.i*17,1)*TAU, r=2.3*Math.sqrt(hsh(k*3+b.i*17,2)); return q?14.4+Math.sin(a)*r:95+Math.cos(a)*r*.8; }; o.x=lerp(at(n-1),at(n),u); o.z=lerp(at(n-1,1),at(n,1),u); o.still=u>=1; o.n=n; return o; };
  const WATER=-.235, SHORE=[99.8,101.4], groundAt=(x,z)=>x<SHORE[0]?0:x>SHORE[1]?WATER:lerp(0,WATER,ss(SHORE[0],SHORE[1],x));
  // where goose b is at second s of the day: how far along its way, then how much of the day by the water
  function place(b,s,o){ const a0=TM.gooseOut, h0=TM.gooseHome, W=b.way, D=W.len-L0; let e; o.mode='road';
    if(s<a0||s>=h0+LONG+60){ o.x=b.bed[0]; o.z=b.bed[1]; o.y=.11; o.mode='bed'; return o; }
    if(s<a0+LONG+30&&s<h0) e=clamp(L0-(s-a0)*SPEED+b.lag,0,W.len); else if(s<h0) e=0; else e=clamp((s-h0)*SPEED-b.lag,0,W.len);
    on(W,W.len-e,o); const side=b.off*ss(0,2,e)*ss(W.len,W.len-4,e); o.x+=o.nx*side; o.z+=o.nz*side; o.y=o.x>50.9?o.x<52.9&&o.z>18.5?.11:groundAt(o.x,o.z):lerp(0,.11,ss(50.6,50.9,o.x)); if(e>=W.len-.05){ o.mode='bed'; return o; }
    if(e<=0){ const ar=a0+(L0+b.lag)/SPEED, w=ss(ar,ar+30,s)*(1-ss(h0-34,h0,s)); swim(b,s,_g); let x=_g.x, z=_g.z; // from twenty to ten to a quarter past the hour… : half an hour in every ninety minutes on the grass
      const m=(s-a0-LONG)/60%90, k=ss(0,1,(m-48-b.i*.05)/.95)*(1-ss(0,1,(m-76-b.i*.05)/.95)); if(s>h0-150||s<a0+LONG+60) o.k=0; else o.k=k; if(o.k>0){ grass(b,s,_g); x=lerp(x,_g.x,o.k); z=lerp(z,_g.z,o.k); } o.x=lerp(o.x,x,w); o.z=lerp(o.z,z,w); o.y=groundAt(o.x,o.z); o.mode=o.k>=1?'grass':'water'; }
    return o; }
  const rings=(()=>{ const c=document.createElement('canvas'); c.width=256; c.height=128; const q=c.getContext('2d'); for(const s of [-1,1]) for(let i=0;i<4;i++){ const g=q.createLinearGradient(250,0,0,0); g.addColorStop(0,`rgba(240,246,244,${.5-.1*i})`); g.addColorStop(1,'rgba(240,246,244,0)'); q.strokeStyle=g; q.lineWidth=2.2; q.beginPath(); q.moveTo(245-i*17,64+s*5); q.quadraticCurveTo(150-i*10,64+s*23,0,64+s*(56-i*7)); q.stroke(); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })(), wake=flat(9,rings);
  const O={}; let gAt=-1e9;
  function river(dt){ const s=nowS(); place(geese[0],s,O); const d=Math.hypot(ME.x-O.x,ME.z-O.z), on=d<110; if(GF.m.visible!==on) GF.m.visible=on; if(!on||!GF.ok){ if(wake.visible) wake.visible=false; return; } const t=performance.now(), snap=t-gAt>1500; gAt=t; dt=Math.min(dt,.1); let wet=0;
    for(const b of geese){ place(b,s,O); const dx=O.x-b.x, dz=O.z-b.z, D=Math.hypot(dx,dz), jump=snap||D>1.2; const v=jump?0:D/Math.max(dt,1e-3); b.x=O.x; b.z=O.z; b.y=O.y; b.v=lerp(b.v||0,v,Math.min(1,dt*4)); const float=O.mode!=='bed'&&b.x>100.8;
      if(v>.02&&!jump) b.yaw+=wrap(Math.atan2(-dz,dx)-b.yaw)*Math.min(1,dt*(float?1.6:4)); else if(jump){ place(b,s+1,_f); b.yaw=O.mode==='bed'?PI+(hsh(b.i,9)-.5):Math.atan2(-(_f.z-b.z),_f.x-b.x); }
      stride(b,jump||float?0:D,GF.C[b.i],dt); if(float) b.am=0; const n=Math.floor(s/(7+b.i*.6)), h=hsh(n,b.i); let pk=0, tn=0, sit=0, roll=Math.sin(b.ph)*.075*b.am, pitch=0;
      if(O.mode==='bed'){ sit=1; tn=2.4*(b.i%2?1:-1); pk=.1; } else if(float){ sit=1; roll=.02*Math.sin(s*1.3+b.i); pitch=.014*Math.sin(s*1.1+b.i*2); if(b.v<.3){ if(h<.16){ pk=1.02; pitch=-.1; } else if(h<.4){ tn=2.2*(h<.28?1:-1); pk=.16+.05*Math.sin(s*7); } else tn=(hsh(n,b.i+40)-.5)*1.4; } }
      else if(O.mode==='grass'&&O.still){ if(h<.5) pk=.93+.07*Math.sin(s*6+b.i); else if(h<.68){ tn=2.2*(h<.6?1:-1); pk=.16+.05*Math.sin(s*7); } else if(h<.8) tn=(h-.74)*20; if(hsh(O.n,b.i+7)<.3){ sit=1; pk=Math.min(pk,.2); } }
      else { tn=(hsh(n,b.i+40)-.5)*.5; const D=(window.__CATS?.cats||[]).find(c=>c.dog&&c.root.visible&&!c.up), me=ME.fly?99:Math.hypot(ME.x-b.x,ME.z-b.z), dg=D?Math.hypot(D.x-b.x,D.z-b.z):99, W=dg<me?D:ME, q=Math.min(me,dg); if(q<2.6){ const w=wrap(Math.atan2(-(W.z-b.z),W.x-b.x)-b.yaw); tn=clamp(w,-1.6,1.6); pk=b.k==='gooseBrown'?.34:0; } }   // the brown ones stretch their necks at whoever comes too near
      const k=jump?1:Math.min(1,dt*4); b.pk+=(pk-b.pk)*k; b.tn+=(tn-b.tn)*k; b.sit+=((float?1:sit)-b.sit)*(jump?1:Math.min(1,dt*(float?6:2))); b.roll=roll; b.pitch=pitch; put(GF,b.i,b);
      if(float&&b.v>.06){ const a=Math.min(1,b.v*3); lay(wake,wet++,b.x-Math.cos(b.yaw)*.55,-.085,b.z+Math.sin(b.yaw)*.55,b.yaw,1.7,.7+.7*a); } boxAt(b); }
    // on the water the drawing sits lower than the ground: `sit` tucks the legs in, y does the rest
    GF.bound(geese,1.1); wake.material.opacity=.15+.85*SKY_DAY; wake.count=wet; wake.instanceMatrix.needsUpdate=true; if(wake.visible!==wet>0) wake.visible=wet>0; }
  window.__GEESE={speed:SPEED,long:LONG,moving:()=>{ const s=nowS(); return s>=TM.gooseOut&&s<TM.gooseOut+LONG||s>=TM.gooseHome&&s<TM.gooseHome+LONG; },
    way:out=>{ const L=ROAD.slice(0,-2).map(([x,z])=>({x,z})); L[L.length-1].x=94; if(!out){ L.reverse(); } return L; },
    // how far n is behind the last goose, along the road
    behind:(n,out)=>{ place(geese[8],nowS(),_f); return out?(_f.x-n.x)+(n.x<56||_f.x<56?Math.abs(_f.z-n.z):0):(n.x-_f.x)+(n.x<56||_f.x<56?Math.abs(_f.z-n.z):0); }};
  window.__FOWL={hens,geese,place,settle:()=>{ seenAt=-1e9; gAt=-1e9; },HF,GF};
  ZL_ANIM.push(dt=>{ dt=dt||.016; court(dt); river(dt);
    let n=0; const add=(b,k,w)=>{ if(b.sc&&(b.y||0)<.03&&b.y>-.03) lay(blob,n++,b.x,.006+n*.0002,b.z,b.yaw,k,w); }; if(HF.m.visible) for(const b of hens) if(b!==onP) add(b,b.bl,b.bl*.66); if(GF.m.visible) for(const b of geese) add(b,.95,.6); blob.count=n; blob.instanceMatrix.needsUpdate=true; if(blob.visible!==n>0) blob.visible=n>0; });
  return window.__FOWL; })();
// {% endraw %}
