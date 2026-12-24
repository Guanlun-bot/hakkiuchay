// {% raw %}
/* ================= 煮菜：鴻師在灶腳的動作、火光、油煙與聲音 =================
   What 鴻師 does goes by the clock, so everybody in the kitchen sees the same: in the half hour before a meal the menu is
   made one dish after the other (each has its share of the time), and how it is made comes from DISH_BOOK (12a-dishes.js):
     wok     cut → fry over a high flame → garnish        pot     cut → stir, lift the ladle, taste → garnish
     steam   shape → lift the lid of the steamer          noodle  cut → cook in the baskets, shake them dry
     cold    cut → garnish                                fry     cut → in the fryer → garnish
   The finished dish stands on the work table until he carries it, on his tray, to the round table. Between meals he goes
   from one of these to the next (IDLE). Each kind of work is a loop of some seconds, timed by Date.now().
   Where he stands is worked out from the thing he works at (COOK.at), never written down twice: move the wok (KWOK.g, or
   the first ring KGAS[0] while there is none), NP.noodle or NP.stove and he goes along.
   All fire, steam, smoke, sparks and drops are one mesh and one draw (PUFF); what is in the wok is one instanced mesh. */
const COOK=(()=>{
  const V=THREE.Vector3, up=new V(0,1,0), sm=THREE.MathUtils.smoothstep, huo=NPC.huo, TX=(KIT.x0+KIT.x1)/2, TT=.846, mt=(c,r=.6,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
  const near=r=>Math.hypot(ME.x-44.4,ME.z+.6)<r, clockT=c=>(Date.now()/1000)%c;
  const dyn=o=>{ NPC_DYN.push(o); return o; }, add=(geo,m,x,y,z,p=scene)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); p.add(o); return o; };

  // ------------------------------------------------------------ fire, steam, smoke, sparks, drops
  const PUFF=(()=>{ const N=240, L=[...Array(N)].map(()=>({t:1,T:0})); let at=0, live=0; const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]);
    const iP=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4), iD=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4), iC=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3); for(const a of [iP,iD,iC]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP',iP); g.setAttribute('iD',iD); g.setAttribute('iC',iC); g.instanceCount=0;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uL:{value:1}},
      // colours here are as shown on the screen (premultiplied, so they cannot go through the tone mapping). iP: place and size; iD: strength, kind (0 steam, 1 flame, 2 spark, 3 drop or crumb), turn, age
      vertexShader:'attribute vec4 iP,iD; attribute vec3 iC; varying vec2 vU; varying vec4 vD; varying vec3 vC; void main(){ vU=position.xy; vD=iD; vC=iC; float c=cos(iD.z),s=sin(iD.z); vec2 q=position.xy*iP.w; if(iD.y>.5&&iD.y<1.5) q*=vec2(.62,1.35); vec4 p=modelViewMatrix*vec4(iP.xyz,1.); p.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*p; }',
      fragmentShader:`uniform float uL; varying vec2 vU; varying vec4 vD; varying vec3 vC;
        float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float d=length(vU), a; vec3 c;
          if(vD.y<.5){ a=vD.x*pow(max(0.,1.-d),1.3)*(.55+.7*ns(vU*2.2+vD.zw*vec2(1.7,3.)+7.)); c=vC*uL; gl_FragColor=vec4(c*a*.93,a); }
          else if(vD.y<1.5){ float y=vU.y*.5+.5, w=(1.-y)*(.35+.9*sqrt(y))*1.25+.02, x=abs(vU.x+(ns(vec2(vU.y*2.2-vD.w*6.,vD.z*9.))-.5)*.7*y); a=smoothstep(w,w*.25,x)*smoothstep(0.,.14,y)*vD.x; vec3 hot=mix(vec3(1.,.86,.42),vec3(1.,.36,.05),smoothstep(.1,.85,y+x*.6)); gl_FragColor=vec4(mix(hot,vC,.2)*a,a*.5); }
          else { a=smoothstep(1.,.35,d)*vD.x; gl_FragColor=vec4(vC*a*(vD.y<2.5?1.2:uL),vD.y<2.5?0.:a); }
        }`});
    const mesh=dyn(new THREE.Mesh(g,m)); mesh.frustumCulled=false; mesh.raycast=()=>{}; mesh.renderOrder=6; scene.add(mesh);
    const col=new THREE.Color();
    // k: kind; r0→r1: size over its life; vy: rise; g: how fast it falls
    const put=(k,x,y,z,o)=>{ const q=L[at]; at=(at+1)%N; col.set(o.c??0xffffff).convertLinearToSRGB(); Object.assign(q,{k,x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,g:o.g||0,r0:o.r0??.05,r1:o.r1??.2,a:o.a??.3,T:o.T??1,t:0,rot:o.rot??Math.random()*6.28,sp:o.sp||0,cr:col.r,cg:col.g,cb:col.b}); };
    const step=dt=>{ live=0; for(const q of L){ if(q.t>=q.T) continue; q.t+=dt; const u=Math.min(1,q.t/q.T); q.vy-=q.g*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; q.rot+=q.sp*dt; if(q.k===0){ const e=Math.exp(-dt*1.1); q.vx*=e; q.vz*=e; q.vy*=Math.exp(-dt*.35); }
        const i=live++; iP.setXYZW(i,q.x,q.y,q.z,q.r0+(q.r1-q.r0)*(q.k===0?Math.sqrt(u):u)); iD.setXYZW(i,q.a*(q.k===0?Math.min(1,u*6)*(1-u):q.k===1?Math.min(1,u*8)*(1-u*u):1-u*u),q.k,q.rot,u); iC.setXYZ(i,q.cr,q.cg,q.cb); }
      g.instanceCount=live; mesh.visible=live>0; if(live){ iP.needsUpdate=iD.needsUpdate=iC.needsUpdate=true; m.uniforms.uL.value=.5+.5*Math.max(SKY_DAY,(DINE.lamps[0].intensity>0)*.5); } };
    return {put,step,mesh}; })();
  const R=(a,b)=>a+(b-a)*Math.random();
  const steam=(x,y,z,s=1,o={})=>PUFF.put(0,x+R(-.07,.07)*s,y,z+R(-.07,.07)*s,{vx:R(-.05,.05),vy:R(.28,.5),vz:R(-.05,.05),r0:.05*s,r1:R(.24,.36)*s,a:.2,T:R(1.4,2.3),sp:R(-.4,.4),c:0xf6f3ec,...o});
  // so many a second, whatever the frame rate
  const rate=(()=>{ const m={}; return (k,n,dt,f)=>{ let a=(m[k]||0)+n*dt; if(a>6) a=6; while(a>=1){ f(); a--; } m[k]=a; }; })();

  // ------------------------------------------------------------ the places
  // the wok on the quick stove (KWOK, 18n); until that is there, one of our own on the first gas ring
  const own=new THREE.Group(); { const im=mt(0x1f1d1c,.38,{metalness:.55,side:THREE.DoubleSide}); const w=lathe([[0,0],[.06,.004],[.12,.024],[.165,.055],[.198,.092],[.207,.1],[.2,.098]],im,30); own.add(w); const h=add(new THREE.CylinderGeometry(.013,.015,.17,10),mt(0x5a3a24,.6),0,.105,.285,own); h.rotation.x=Math.PI/2+.22; add(new THREE.CylinderGeometry(.008,.008,.06,8),im,0,.09,.2,own).rotation.x=Math.PI/2+.22; } scene.add(own); own.traverse(dyn); dyn(own);
  const WK={g:null,p:new V(),q:new THREE.Quaternion(),r:.2,h:.095,f:new V(1,0,0),s:new V(0,0,1)};
  function wok(){ const K=typeof KWOK!=='undefined'&&KWOK&&KWOK.g?KWOK:null, g=K?K.g:own; if(WK.g===g) return WK; own.visible=!K; if(!K){ const f=KGAS[0].fl.position; own.position.set(f.x,.972,f.z); own.rotation.y=-Math.PI/2; }
    WK.g=g; g.updateWorldMatrix(true,false); g.getWorldPosition(WK.p); WK.q.copy(g.quaternion); WK.lp=g.position.clone(); WK.r=(K&&K.r?K.r:.207)*.96; WK.h=K&&K.h?K.h:.1; return WK; }
  const BOARD={x:TX+.2,z:-1.0}, POT={x:NP.stove.x+.5,y:1.05,z:-3.72}, STEAMER={x:NP.stove.x-.45,y:1.37,z:-3.72}, WELL={x:NP.noodle.x+.61,y:.93,z:NP.noodle.z};
  // finished dishes on the work table: two abreast, between the ingredients and the noodle machine; closer together when there are many
  const slot=j=>({x:TX+(j%2?.17:-.17),z:-.17+Math.floor(j/2)*(C.L&&C.L.length>8?.25:.3)});
  // where he stands for each kind of work, and what he looks at
  function at(k){ if(k==='wok'){ const w=wok().p; return {x:w.x-.6,z:w.z,f:{x:w.x,z:w.z}}; } if(k==='cut') return {x:BOARD.x+.5,z:BOARD.z,f:BOARD}; if(k==='pot') return {x:POT.x,z:POT.z+.76,f:POT}; if(k==='fry'){ const F=KGEAR.fryer; return {x:F.fx-.6,z:F.fz,f:{x:F.fx,z:F.fz}}; } if(k==='basket') return {x:STEAMER.x,z:STEAMER.z+.74,f:STEAMER}; if(k==='noodle') return {x:NP.noodle.x+.02,z:WELL.z,f:WELL};
    const s=slot(C.j||0); return {x:TX-.62,z:s.z,f:{x:TX,z:s.z}}; }
  const C={D:null,j:0,d:null,ready:0,served:0,tray:-1,id:''};

  // ------------------------------------------------------------ what stands about: board, ingredients, the stewing pot, buns
  { const kb=DISH.maker(91); kb.put(new THREE.CylinderGeometry(1,1,1,36),0xc99a62,0,.0,0,.165,.05,.165,0,0,0,0xe3bd86,(x,y)=>y>0?1:0); kb.turn([[.04,.0256,0xd2a56c],[.06,.0258,0xb98a54],[.08,.0256,0xd8ae76],[.11,.0258,0xbd8e58],[.14,.0256,0xd8ae76],[.166,.025,0x9a6c3c]],36); const g=kb.done(); g.translate(BOARD.x,TT+.025,BOARD.z); const b=new THREE.Mesh(g,DISH_MAT); b.castShadow=b.receiveShadow=true; b.userData={type:'kwork'}; scene.add(b); dyn(b);
    // a flat bamboo sieve of vegetables, a bowl for what is cut
    const k=DISH.maker(37); k.turn([[0,.004,0xd9bd7c],[.15,.006,0xcfae6a],[.165,.03,0xe0c486],[.172,.032,0xa98548],[.168,.01,0xb8965a],[.15,0,0xa98548]],32); const y=.012;
    for(const [x,z,r] of [[-.055,-.05,.05]]){ k.ball(0xc9dd96,x,y+r*.9,z,r,.92); for(let i=0;i<11;i++) k.leaf(i%2?0xa9cc6c:0xc4dd94,0xeef6d2,x+Math.cos(i*2.4)*r*.7,y+r*(.5+.06*i),z+Math.sin(i*2.4)*r*.7,.07,.034,i*2.4,1.6,.25,.2); }
    for(let i=0;i<3;i++){ const z=.045+i*.03; k.tube([[-.09,y+.016,z],[-.03,y+.018,z+.003],[.03,y+.014,z],[.075,y+.009,z-.003]],.0155-i*.001,0xf07a1a,0xe0660e,8); for(let q=0;q<4;q++) k.leaf(0x4f9a34,0x8cc45a,-.095,y+.02,z,.045,.008,3.1+(q-1.5)*.4,.3); }
    for(const [x,z,c] of [[.055,-.06,0xe0281c],[.1,-.02,0xf6b61c]]){ for(let i=0;i<3;i++) k.ball(c,x+Math.cos(i*2.1)*.011,y+.026,z+Math.sin(i*2.1)*.011,.024,1.1); k.tube([[x,y+.048,z],[x+.004,y+.066,z]],.0045,0x4a7a2c,0x4a7a2c,5); }
    for(let i=0;i<6;i++) k.cap(0x5a3520,.03+(i%3)*.034,y+.012,.03+Math.floor(i/3)*-.03-.002,.0165,i%2,0xe0cda6);
    const s=new THREE.Mesh(k.done(),DISH_MAT); s.position.set(TX-.13,TT,-.74); s.castShadow=true; s.userData={type:'kwork'}; scene.add(s); dyn(s); pickables.push(b,s);
    // sauces and salt by the wok would crowd the counter: four small bowls stand on the table instead
    const c=DISH.maker(53); [[0xc0301c,0],[0x3a1a0c,1],[0xf6f2e8,2],[0x3f9a34,3]].forEach(([cc,i])=>{ const p0=c.P.length; c.turn([[0,.006,0xf8f5ee],[.022,.007,0xf8f5ee],[.034,.026,0xf8f5ee],[.036,.027,0x2c55a0],[.034,.02,0xf8f5ee],[.022,0,0xe9e4d8]],18); c.mound(cc,.03,.016,i===1?0:.009,cc); if(i===3) for(let q=0;q<9;q++) c.leaf(0x3f9a34,0x9ccf6a,c.rr(-.016,.016),.024,c.rr(-.016,.016),.02,.008,q,.2); for(let q=p0;q<c.P.length;q+=3) c.P[q]+=(i-1.5)*.08; }); const cm=new THREE.Mesh(c.done(),DISH_MAT); cm.rotation.y=Math.PI/2; cm.position.set(TX-.27,TT,-1.12); scene.add(cm); dyn(cm);
    // the right-hand mouth of the big stove: a pot of soy-braised things, always on
    const p=DISH.maker(77); p.turn([[.235,-.03,0x2a2726],[.262,0,0x3a3634],[.278,.022,0x4a4643],[.29,.024,0x5a5552],[.292,.01,0x2a2726],[.284,-.05,0x2a2726]],36); p.pool(0x5a2a10,.262,.004,0x7a3c18); const B=DISH.B, L=[B.egg,B.gan,B.mush,B.kelp,B.radish,B.carrot,B.fu]; p.pile(34,.225,.002,.008,(x,y0,z,i)=>L[i%7](p,x*1,y0,z)); p.specks(0xfff1cf,20,.2,.012,.004,.0016);
    const pm=new THREE.Mesh(p.done(),DISH_MAT); pm.position.set(POT.x,POT.y,POT.z); pm.userData={type:'kstove'}; pickables.push(pm); scene.add(pm); dyn(pm);
    // buns under the lid of the steamer
    const u=DISH.maker(29); for(let i=0;i<9;i++){ const a=i*.785, r=i<8?.19:0, x=Math.cos(a)*r, z=Math.sin(a)*r; u.put(new THREE.SphereGeometry(1,12,5,0,6.2832,0,1.5708),i%3===1?0xc9b0dc:0xfbf7ec,x,0,z,.055,.043,.055,0,i,0,0xe4d8c0,(X,Y)=>1-Y*2); } const um=new THREE.Mesh(u.done(),DISH_MAT); um.position.set(STEAMER.x,1.361,STEAMER.z); scene.add(um); dyn(um); C.buns=um; }
  // what he cuts: six vegetables in turn, whole on the left of the knife, in slices on the right
  const VEG=[[0x2f7d2c,0xd8eeb0,.019],[0xf07a1a,0xfaa648,.017],[0xf4f0e2,0xffffff,.028],[0xe0281c,0xf6a08c,.021],[0xe0c79a,0xfffaf0,.022],[0x7a2c6a,0xf3e6cf,.024]], NS1=18;
  const vegG=new THREE.CylinderGeometry(1,.93,1,16); vegG.rotateX(Math.PI/2); vegG.translate(0,0,.5); const veg=dyn(add(vegG,mt(0xffffff,.5),0,0,0)), face=dyn(add(new THREE.CircleGeometry(1,16),mt(0xffffff,.5),0,0,0)); face.rotation.y=Math.PI;
  const slG=new THREE.CylinderGeometry(1,1,1,14); slG.rotateX(Math.PI/2); const sl=dyn(new THREE.InstancedMesh(slG,mt(0xffffff,.5),NS1)); scene.add(sl); sl.frustumCulled=false; sl.raycast=veg.raycast=face.raycast=()=>{};
  // what is in the wok
  const NW=58, ch=(()=>{ const g=new THREE.BoxGeometry(1,.34,.72,3,1,2), p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); p.setY(i,p.getY(i)+.22*(1-4*x*x)); p.setX(i,x*(1-.35*z*z*4*.5)); } g.computeVertexNormals(); return g; })(), wf=dyn(new THREE.InstancedMesh(ch,mt(0xffffff,.36),NW)); wf.frustumCulled=false; wf.raycast=()=>{}; scene.add(wf);
  const oil=dyn(add(new THREE.CircleGeometry(1,26),mt(0xc98a2a,.12,{transparent:true,opacity:.75}),0,0,0)); oil.rotation.x=-Math.PI/2; oil.raycast=()=>{};
  const BIT=[...Array(NW)].map((_,i)=>({q:Math.sqrt((i+.5)/NW),a:i*2.39996,d:R(0,.16),s:R(.75,1.25),l:R(.7,1.25),h:R(.75,1.2),tx:R(-3,3),tz:R(-3,3),ry:R(0,6),out:Math.random()<.16}));
  const PALS={idle:[0xb7d873,0xf0831e,0x5a3520,0xe6f0c4,0x3f9a34,0xe2281c,0xf6cf4a].map(c=>new THREE.Color(c))}; let palOf=null;
  const glow=new THREE.PointLight(0xff9a48,0,4.2,2); glow.position.set(46.05,1.42,-2.72); scene.add(glow);

  // ------------------------------------------------------------ the tools, in his right hand when they are needed
  const T={}; { const steel=mt(0xc4c8ca,.3,{metalness:.75,side:THREE.DoubleSide}), wd=mt(0x6a4228,.6), hand=huo.g.userData.parts.hands[1], tool=(k,f)=>{ const g=new THREE.Group(); f(g); g.visible=false; g.traverse(o=>{ o.raycast=()=>{}; }); hand.add(g); T[k]=g; };
    tool('spat',g=>{ add(new THREE.CylinderGeometry(.012,.013,.16,10),wd,0,.01,0,g); add(new THREE.CylinderGeometry(.0055,.0055,.24,8),steel,0,-.18,0,g); const b=add(new THREE.CylinderGeometry(.048,.055,.085,14,1,true,-1.05,2.1),steel,0,-.335,-.045,g); b.rotation.y=Math.PI; });
    tool('knife',g=>{ const h=add(new THREE.CylinderGeometry(.013,.015,.125,10),wd,0,0,.01,g); h.rotation.x=Math.PI/2; const s=new THREE.Shape(); s.moveTo(0,.022); s.lineTo(.185,.022); s.lineTo(.19,-.052); s.quadraticCurveTo(.1,-.068,.004,-.062); s.lineTo(0,.022); const b=add(new THREE.ExtrudeGeometry(s,{depth:.0028,bevelEnabled:false}),steel,0,0,-.05,g); b.rotation.y=Math.PI/2; });
    tool('net',g=>{ add(new THREE.CylinderGeometry(.011,.012,.13,10),mt(0x1c1b1a,.5),0,.0,0,g); add(new THREE.CylinderGeometry(.005,.005,.2,8),steel,0,-.16,0,g); const k=new THREE.Group(); k.position.set(0,-.33,0); k.quaternion.setFromUnitVectors(new V(0,-1,0),new V(0,-.62,-.78)).invert(); g.add(k);
      add(new THREE.CylinderGeometry(.08,.05,.1,16,4,true),mt(0xd0d3d4,.35,{metalness:.7,wireframe:true}),0,-.03,0,k); const rm=add(new THREE.TorusGeometry(.08,.005,6,22),steel,0,.02,0,k); rm.rotation.x=Math.PI/2; const nd=DISH.maker(13); nd.noodles(0xf4dc92,.07,-.03,26,.0032,.05,0xfbeab4); const m=new THREE.Mesh(nd.done(),DISH_MAT); k.add(m); }); }
  huo.g.updateMatrixWorld(true);
  const _a=new V(), _b=new V(), _c=new V(), _q=new THREE.Quaternion(), _m=new THREE.Matrix4(), _s=new V(), _e=new THREE.Euler(), DOWN=new V(0,-1,0);
  const right=n=>_c.set(Math.cos(n.vy??n.yaw),0,-Math.sin(n.vy??n.yaw)), fwd=n=>new V(-Math.sin(n.vy??n.yaw),0,-Math.cos(n.vy??n.yaw));
  // hold a tool at grip so that its end points to tip (both in the world)
  function point(n,g,grip,tip,o={}){ const U=n.g.userData.parts.U; U.updateWorldMatrix(true,false); _a.copy(grip); U.worldToLocal(_a); _b.copy(tip); U.worldToLocal(_b); _b.sub(_a).normalize(); handTo(n,1,{at:grip,n:[-.75,-.5,0],g:[-.3,-.15,-1],sh:'grip',grip:true,...o}); handHold(n,1,g,new V(),new THREE.Quaternion().setFromUnitVectors(DOWN,_b)); }

  // ------------------------------------------------------------ the loops: what happens when
  // the wok, 17 s: in it goes (0) – stirred (1.3) – tossed ×4 (5) – seasoned (8.6) – tossed ×3 (10.4) – stirred (13.1) – out (15.4)
  const WC=17, wokT=()=>{ const u=clockT(WC), a=u>=5&&u<8.6?(u-5)/.9:u>=10.4&&u<13.1?(u-10.4)/.9:-1; return {u,toss:a>=0?a%1:-1,stir:a<0&&u>1.3&&(u<8.6||u>12.9),salt:u>=8.6&&u<10.4,n:a>=0?Math.floor(a):0}; };
  const CC=8.5, HZ=3.7, cutT=()=>{ const u=clockT(CC), k=Math.floor(Date.now()/1000/CC)%VEG.length, on=u>.7&&u<6.6, f=on?((u-.7)*HZ)%1:0; return {u,k,on,f,p:sm(u,.7,6.6)*0+Math.max(0,Math.min(1,(u-.7)/5.9)),sweep:sm(u,6.8,7.6)}; };
  const PC=15, NCY=9, BC=12;
  Object.assign(NHAND_ACT,{
    wok:(n)=>{ C.tool=null; const W=wok(), t=wokT(), f=fwd(n), r=right(n).clone(), g=W.g; const c=_s.setFromMatrixPosition(g.matrixWorld).clone(); // the wok where it is now
      // left hand on its handle, right hand with the spatula, or a pinch of salt
      handTo(n,0,{at:c.clone().addScaledVector(f,-W.r-.115).addScaledVector(up,.125),n:[-.2,-1,.1],g:[-.35,-.25,-1],sh:'grip',grip:true,quick:true});
      if(t.salt){ const w=performance.now()/1000; handTo(n,1,{at:c.clone().addScaledVector(up,.36+.02*Math.sin(w*15)).addScaledVector(f,-.04).addScaledVector(r,.05+.03*Math.sin(w*3)),n:[-.2,-1,0],g:[-.2,-.4,-.9],sh:'pinch'}); return; }
      const w=t.u*5.2, R1=W.r*.5, e=t.toss>=0?.3:1, tip=c.clone().addScaledVector(up,.045+(t.toss>=0?.05:.018*Math.max(0,Math.sin(w*2)))).addScaledVector(f,Math.sin(w)*R1*e+.02).addScaledVector(r,Math.cos(w)*R1*e+.03);
      point(n,T.spat,tip.clone().addScaledVector(up,.27).addScaledVector(f,-.23).addScaledVector(r,.08),tip); C.tool='spat'; },
    cut:(n)=>{ const t=cutT(), v=VEG[t.k], y=TT+.05, f=fwd(n), r=right(n).clone(), K=new V(BOARD.x,y,BOARD.z), L=.045+.15*(1-t.p); const lift=t.on?.5+.5*Math.cos(t.f*Math.PI*2):t.sweep>0&&t.sweep<1?.05:.9;
      const g=K.clone().addScaledVector(f,-.115).addScaledVector(up,.062+.045*lift); if(t.sweep>0&&t.sweep<1) g.addScaledVector(r,.12*Math.sin(t.sweep*Math.PI)).addScaledVector(f,.05*t.sweep);
      handTo(n,1,{at:g,n:[-1,-.25,0],g:[-.1,-.2,-1],sh:'grip',grip:true,quick:true}); handHold(n,1,T.knife,new V(),new THREE.Quaternion().setFromEuler(_e.set(.12+.2*lift,0,0))); C.tool='knife';
      // the fingertips tucked in on the vegetable, giving way before the knife
      handTo(n,0,{at:K.clone().addScaledVector(r,-Math.min(L*.6,.085)-.02).addScaledVector(up,v[2]*2+.028).addScaledVector(f,-.045),n:[-.15,-1,.1],g:[-.55,-.45,-.8],sh:t.u>7.6||t.u<.5?'open':'cup'}); },
    pot:(n)=>{ C.tool=null; const u=clockT(PC), f=fwd(n), r=right(n).clone(), c=new V(POT.x,POT.y,POT.z), H=n.g.userData.parts.head; const tas=sm(u,8,9.2)-sm(u,11,12), w=u*2.3; const tip=c.clone().addScaledVector(f,Math.sin(w)*.1-.06).addScaledVector(r,Math.cos(w)*.12).addScaledVector(up,-.075), grip=tip.clone().addScaledVector(up,.215).addScaledVector(f,-.17).addScaledVector(r,.05);
      if(tas>0){ H.updateWorldMatrix(true,false); _a.set(0,-.055,-.15).applyMatrix4(H.matrixWorld); const g2=_a.clone().addScaledVector(r,.2).addScaledVector(up,-.02).addScaledVector(f,.06); grip.lerp(g2,tas); tip.lerp(_a,tas); }
      point(n,n.ladle,grip,tip); if(u>12.2&&u<14) handTo(n,0,{at:c.clone().addScaledVector(up,.3+.015*Math.sin(u*14)).addScaledVector(f,-.13).addScaledVector(r,-.1),n:[-.2,-1,0],g:[-.2,-.4,-.9],sh:'pinch'}); else handHip(n,0); },
    // pushing what is in the fryer about with the ladle, in the oil between the two baskets
    fry:(n)=>{ C.tool=null; const F=KGEAR.fryer, f=fwd(n), r=right(n).clone(), w=clockT(600)*2.1, tip=new V(F.fx,F.top-.07,F.fz).addScaledVector(f,.08*Math.sin(w)-.03).addScaledVector(r,.05*Math.cos(w)); point(n,n.ladle,tip.clone().addScaledVector(up,.215).addScaledVector(f,-.17).addScaledVector(r,.05),tip); handHip(n,0); },
    basket:(n)=>{ C.tool=null; const l=lidUp(), r=right(n).clone(), c=new V(STEAMER.x,STEAMER.y+.03+l.y,STEAMER.z+.17); if(l.hold) for(const i of [0,1]) handTo(n,i,{at:c.clone().addScaledVector(r,i?.26:-.26),n:[-.9,.4,0],g:[-.15,.1,-1],sh:'cup'}); else { handTo(n,1,{p:[.13,1.12,-.36],n:[-.3,.9,0],g:[-.3,.1,-1],sh:'open'}); handHip(n,0); } },
    noodle:(n)=>{ const u=clockT(NCY), f=fwd(n), r=right(n).clone(), l=sm(u,3.6,4.2)-sm(u,7.4,8), sh=u>4.3&&u<6.2?Math.abs(Math.sin((u-4.3)*8)):0; const tip=new V(WELL.x-.06,WELL.y-.03+l*.26-sh*.07,WELL.z).addScaledVector(r,l<.1?.05*Math.sin(u*3):0); point(n,T.net,tip.clone().addScaledVector(up,.2).addScaledVector(f,-.255),tip,{quick:sh>0}); C.tool='net'; handTo(n,0,{p:[.14,1.02,-.33],n:[-.4,-.8,0],g:[-.2,-.1,-1],sh:'soft'}); },
    plate:(n)=>{ C.tool=null; const s=slot(C.j||0), w=performance.now()/1000, f=fwd(n), r=right(n).clone(), c=new V(s.x,TT+.05,s.z), d=c.clone().addScaledVector(f,-.02); const q=(w*.6)%1, l=.5-.5*Math.cos(q*Math.PI*2); handTo(n,1,{at:d.clone().addScaledVector(up,.055+.09*l).addScaledVector(r,.03+.05*Math.sin(w*.9)).addScaledVector(f,-.03),n:[-.3,-1,0],g:[-.25,-.6,-.8],sh:'pinch'}); handTo(n,0,{at:c.clone().addScaledVector(r,-.13).addScaledVector(f,-.05),n:[-.9,.2,0],g:[-.3,-.1,-1],sh:'soft'}); } });
  function lidUp(){ const u=clockT(BC), y=(sm(u,3,4)-sm(u,8,9)); return {y:y*.2,k:y,hold:u>2.2&&u<9.6,u}; }
  const ACTS=new Set(['wok','cut','pot','fry','basket','noodle','plate']); for(const a of ACTS) D_WORK.add(a);
  // how the body goes with it (called from the pose of 11-npc.js)
  window.__cookPose=(n,o)=>{ const a=n.act; if(!ACTS.has(a)) return false; if(a==='wok'){ const t=wokT(), k=t.toss>=0?Math.sin(t.toss*Math.PI*2):0; o.lean=.1-.07*k; o.turn=t.toss>=0?.05*k:.07*Math.sin(t.u*2.6); o.headX=.42-(t.toss>=0?.16*Math.max(0,Math.sin(t.toss*Math.PI)):0); o.y=-.025*Math.max(0,k); if(t.toss>=0) n._quick=true; }
    else if(a==='cut'){ o.lean=.13; o.headX=.5; o.turn=.03*Math.sin(performance.now()/900); } else if(a==='pot'){ const u=clockT(PC), k=sm(u,8,9.2)-sm(u,11,12); o.lean=.16*(1-k); o.headX=.42-.3*k+(k>.9?.06*Math.sin(u*9):0); } else if(a==='basket'){ const l=lidUp(); o.lean=.03; o.headX=.12+.2*l.k; } else if(a==='noodle'||a==='fry'){ o.lean=.08; o.headX=.36; o.turn=.04*Math.sin(performance.now()/500); } else { o.lean=.2; o.headX=.5; } return true; };

  // ------------------------------------------------------------ the sounds, for those who are near
  const heard=(p,r=7)=>Math.max(0,1-Math.hypot(ME.x-p.x,ME.z-p.z)/r); let sizAt=0, chopK=-1, tossK=-1, bubAt=0;

  // ------------------------------------------------------------ every frame
  const base=new V(), col=new THREE.Color(); let wasNear=true;
  function tick(dt){ const close=near(13); if(!close){ if(wasNear){ wasNear=false; veg.visible=face.visible=sl.visible=wf.visible=oil.visible=false; PUFF.step(99); } glow.intensity=0; window.__lidUp=0; return; } wasNear=true;
    const n=huo, a=n.act, w=performance.now()/1000, talk=performance.now()<n.talk&&!n.scene, here=ACTS.has(a)&&n.g.visible&&!talk; for(const k in T) if(T[k].visible!==(C.tool===k&&here)) T[k].visible=C.tool===k&&here; if(!here) C.tool=null;
    const W=wok();
    // ---- frying
    { const on=here&&a==='wok', t=wokT(), f=new V(1,0,0); wf.visible=oil.visible=on; let fire=0; const g=W.g; g.position.copy(W.lp); g.quaternion.copy(W.q);
      if(on){ const yaw=n.vy??n.yaw; f.set(-Math.sin(yaw),0,-Math.cos(yaw)); const s=new V(-f.z,0,f.x); let tilt=0; if(t.toss>=0){ const p=t.toss, k=Math.sin(p*Math.PI*2); g.position.addScaledVector(f,.05*k).addScaledVector(up,.045*Math.max(0,Math.sin((p-.12)*Math.PI*2))); tilt=.3*Math.sin((p-.08)*Math.PI*2); } else if(t.stir) g.position.addScaledVector(s,.004*Math.sin(w*11));
        g.quaternion.premultiply(_q.setFromAxisAngle(s,tilt*.7)); g.updateWorldMatrix(true,false); base.setFromMatrixPosition(g.matrixWorld);
        if(palOf!==(C.d&&C.d.how==='wok'?C.d:null)||!wf.instanceColor){ palOf=C.d&&C.d.how==='wok'?C.d:null; const P=palOf?palOf.pal:PALS.idle; for(let i=0;i<NW;i++) wf.setColorAt(i,col.copy(P[(i*7)%P.length]).multiplyScalar(R(.85,1.15))); wf.instanceColor.needsUpdate=true; }
        const spin=t.u*1.5, bowl=r=>W.h*Math.pow(r/W.r,2)*.9; oil.position.copy(base); oil.position.y+=.018; oil.scale.setScalar(W.r*.42);
        for(let i=0;i<NW;i++){ const b=BIT[i], an=b.a+(t.stir||t.toss>=0?spin*(1.2-b.q):0), rr=W.r*.74*b.q; let x=Math.cos(an)*rr, z=Math.sin(an)*rr, y=bowl(rr)+.012+.03*(1-b.q*b.q), rx=b.tx*.2, rz=b.tz*.2, k=1;
          if(t.u<1.3){ const q=Math.min(1,Math.max(0,(t.u-b.d*4)/.42)); y+=.34*(1-q*q); k=q>0?1:0; } if(t.u>15.4) k=Math.max(0,1-(t.u-15.4-b.d*3)/.7);
          if(t.toss>=0){ const q=(t.toss-.2-b.d)/.62; if(q>0&&q<1){ const e=4*q*(1-q); y+=.34*b.h*e; const far=W.r*.55*(1-q)-W.r*.35*q; x=x*(1-e*.45)+f.x*far*e; z=z*(1-e*.45)+f.z*far*e; rx+=b.tx*q*3; rz+=b.tz*q*3; } } else if(t.stir) y+=.012*Math.max(0,Math.sin(w*9+i));
          _m.compose(_a.set(base.x+x,base.y+y,base.z+z),_q.setFromEuler(_e.set(rx,b.ry+an,rz)),_b.set(.044*b.l*k,.021*b.s*k,.034*b.s*k)); wf.setMatrixAt(i,_m); } wf.instanceMatrix.needsUpdate=true;
        // the flame licks round the wok; it leaps up when he tosses
        const big=t.toss>=0?.55+.45*Math.sin(Math.max(0,Math.min(1,(t.toss-.1)/.7))*Math.PI):t.u<1.3?.5:.16; fire=big; rate('fl',26+70*big,dt,()=>{ const q=R(0,6.28), r=W.r*R(.55,.98), y=big>.3?R(-.02,.07):R(-.05,.0); PUFF.put(1,W.p.x+Math.cos(q)*r,W.p.y+y+.03,W.p.z+Math.sin(q)*r,{vy:R(.35,.7)*(.5+big),vx:Math.cos(q)*.05,vz:Math.sin(q)*.05,r0:.03+.045*big,r1:.045+.1*big,a:.8,T:R(.18,.34)+.16*big,rot:R(-.16,.16),c:0xff8a2a}); });
        if(t.toss>=0&&t.toss>.15&&t.toss<.75) rate('bl',46,dt,()=>PUFF.put(1,base.x+f.x*R(.02,.18)+R(-.12,.12),base.y+.09+R(0,.12),base.z+f.z*R(.02,.18)+R(-.12,.12),{vy:R(.5,1.05),vx:f.x*.1,vz:f.z*.1,r0:.07,r1:R(.12,.19),a:.72,T:R(.24,.42),rot:R(-.25,.25),c:0xffa040}));
        rate('sp',t.toss>=0?26:t.u<1.6?22:3,dt,()=>PUFF.put(2,base.x+R(-.1,.1),base.y+.07,base.z+R(-.1,.1),{vx:R(-.4,.4),vz:R(-.4,.4),vy:R(.7,1.6),g:3.4,r0:.006,r1:.002,a:1,T:R(.4,.8),c:0xffb050}));
        rate('st',t.u<2.2?16:t.toss>=0?9:6,dt,()=>steam(base.x,base.y+.1,base.z,t.u<2.2?1.25:1,{vy:R(.5,.85),a:t.u<2.2?.3:.17}));
        if(t.salt) rate('sa',34,dt,()=>PUFF.put(3,base.x+R(-.05,.05)-f.x*.03,base.y+.31,base.z+R(-.05,.05)-f.z*.03,{vy:-.2,g:4,r0:.0035,r1:.003,a:1,T:.32,c:Math.random()<.7?0xfffdf6:0xc0301c}));
        const v=heard(W.p); if(v>0){ if(w>sizAt){ sizAt=w+.85; noiseBurst(1.15,5200,.7,(t.u<2.4?.05:.026)*v); noiseBurst(1.1,320,.8,.03*v); } const k=Math.floor(t.u/.9*1)+(t.toss>=0?100:0); if(t.toss>.62&&tossK!==k){ tossK=k; noiseBurst(.07,2300,9,.06*v); noiseBurst(.4,5600,.6,.05*v); } } }
      glow.intensity=on?(.5+2.3*fire)*(.88+.12*Math.sin(w*31)+.1*Math.sin(w*17)):0; }
    // ---- cutting
    { const on=here&&a==='cut'; veg.visible=face.visible=sl.visible=on; if(on){ const t=cutT(), v=VEG[t.k], y=TT+.051+v[2], yaw=n.vy??n.yaw, r=right(n).clone(), L=.045+.15*(1-t.p), inn=sm(t.u,0,.5); veg.material.color.set(v[0]); face.material.color.set(v[1]); veg.scale.set(v[2],v[2],L); veg.position.set(BOARD.x,y+.12*(1-inn),BOARD.z).addScaledVector(r,-.004); veg.rotation.y=yaw; veg.visible=face.visible=t.u<7.6||inn<1; face.scale.setScalar(v[2]*.9); face.position.copy(veg.position).addScaledVector(r,.0012); face.rotation.y=yaw+Math.PI/2; veg.rotation.y=yaw-Math.PI/2; 
        const cn=Math.min(NS1,Math.floor(t.p*NS1)); sl.count=cn; const f=fwd(n); for(let i=0;i<cn;i++){ const ago=cn-1-i, s=.012+ago*.0062, fall=Math.min(1,.35+ago*.3); _a.set(BOARD.x,TT+.052+v[2]*(1-.55*fall)+.004,BOARD.z).addScaledVector(r,s).addScaledVector(f,((i*37%11)/11-.5)*.016); if(t.sweep>0){ _a.addScaledVector(f,.2*t.sweep).addScaledVector(r,.02*t.sweep); _a.y+=.02*Math.sin(t.sweep*Math.PI)-.03*t.sweep; } _q.setFromEuler(_e.set(0,yaw-Math.PI/2,0)); _q.multiply(new THREE.Quaternion().setFromAxisAngle(new V(1,0,0),1.05*fall)); const k=t.sweep>=1?0:1; _m.compose(_a,_q,_b.set(v[2]*k,v[2]*k,.0042*k)); sl.setMatrixAt(i,_m); } sl.material.color.set(v[1]); sl.instanceMatrix.needsUpdate=true;
        const k=t.on?Math.floor((t.u-.7)*HZ+.5):-1, vv=heard(BOARD); if(k!==chopK){ chopK=k; if(k>0&&vv>0){ noiseBurst(.035,820,3.5,.11*vv); noiseBurst(.02,2600,5,.03*vv); } } } }
    // ---- the stewing pot, always giving off a little; more while he stirs
    { const M=MEALRUN.M, busy=here&&a==='pot'||M&&M.phase==='cook'; rate('po',busy?5:1.6,dt,()=>steam(POT.x,POT.y+.04,POT.z,busy?1.25:.9,{a:busy?.15:.1})); if(here&&a==='pot'){ const u=clockT(PC); if(u>12.4&&u<14) rate('sa',22,dt,()=>PUFF.put(3,POT.x+R(-.06,.06)-.1,POT.y+.26,POT.z+.1+R(-.04,.04),{vy:-.2,g:3.6,r0:.0035,r1:.003,a:1,T:.36,c:0xfffdf6})); const v=heard(POT,5); if(v>0&&w>bubAt){ bubAt=w+1.7; noiseBurst(1.6,420,2,.03*v); } } }
    // ---- the steamer: the lid goes up in a cloud
    { const on=here&&a==='basket', l=lidUp(); window.__lidUp=on?l.y:0; NPCP.lid.rotation.x=on?-.5*l.k:0; NPCP.lid.position.z=STEAMER.z-(on?.1*l.k:0); if(on){ const open=l.k>.15&&l.u<8.5; rate('ba',open?(l.u<5?26:10):3,dt,()=>steam(STEAMER.x+R(-.16,.16),STEAMER.y+.04,STEAMER.z+R(-.1,.16),open?1.4:.9,{a:open?.3:.18,vy:R(.35,.75)})); const v=heard(STEAMER,6); if(l.u>3&&l.u<3.1&&v>0&&w>bubAt){ bubAt=w+2; noiseBurst(1.5,3400,.6,.05*v); } } }
    // ---- noodles: water runs out of the basket when he shakes it
    if(here&&a==='noodle'){ const u=clockT(NCY), y=WELL.y-.03+(sm(u,3.6,4.2)-sm(u,7.4,8))*.26; if(u>3.8&&u<6.6) rate('dr',46,dt,()=>PUFF.put(3,WELL.x-.06+R(-.05,.05),y-.05,WELL.z+R(-.05,.05),{vy:-.1,g:5,r0:.004,r1:.003,a:.85,T:.3,c:0xeef6f8})); rate('ns',9,dt,()=>steam(WELL.x-.04,WELL.y+.03,WELL.z,1.3)); const v=heard(WELL,6); if(v>0&&w>bubAt){ bubAt=w+1.3; noiseBurst(1.2,700,1.4,.03*v); } }
    if(here&&a==='plate'&&C.d) rate('ga',5,dt,()=>{ const s=slot(C.j); PUFF.put(3,s.x+R(-.03,.03),TT+.13,s.z+R(-.03,.03),{g:2,r0:.005,r1:.005,a:1,T:.3,c:0x3f9a34}); });
    dishes(dt); PUFF.step(dt); }

  // ------------------------------------------------------------ the dishes: made, set down, carried, served
  const PARK=[]; const parkM=j=>PARK[j]||(PARK[j]=(()=>{ const m=dyn(new THREE.Mesh(new THREE.BufferGeometry(),DISH_MAT)); m.castShadow=true; m.visible=false; m.userData={type:'kwork'}; scene.add(m); return m; })());
  const onTray=dyn(new THREE.Mesh(new THREE.BufferGeometry(),DISH_MAT)); onTray.position.y=.0135; onTray.visible=false; onTray.raycast=()=>{}; huo.tray.add(onTray);
  const servedBy=(r,N)=>r>=-.6?N:Math.max(0,Math.min(N,Math.floor((r+9.6)/8.6*N)+(r>-9.6?1:0)));
  let lastD=0;
  function dishes(dt){ lastD+=dt; if(lastD<.12) return; lastD=0; const M=MEALRUN.M; if(!M) return; const guest=!M.phase&&window.__guestMealOn&&window.__guestMealOn(); const T1=TABLEFUL.set(guest?NT('gm.menu'):M.k?menuOf(M.dow,M.k):menuOf(M.T.dow,nextMeal().k)), L=T1.L, N=L.length; C.L=L;
    if(M.k&&C.id!==M.id){ C.id=M.id; C.laid=null; C.took=servedBy(M.r,N); if(M.phase!=='serve') C.took=0; } const f=M.phase==='cook'?(M.r+40)/30*N:M.phase?N:0, done=Math.floor(f+1e-6); C.done=done;
    const srv=guest?N:M.phase==='eat'?N:M.phase==='serve'?(M.r>=-.6?N:Math.max(servedBy(M.r,N)-2,Math.min(C.took,N)-(huo.carry==='dish'?1:0),0)):0;
    L.forEach((e,j)=>{ e.ms[1].visible=DINE.out&&j<srv; e.ms[0].visible=j<srv||(huo.carry==='dish'&&C.laid===C.took&&j===C.took-1); const p=parkM(j), s=slot(j), made=M.phase==='cook'?(j<done||(j===done&&f%1>.86)):M.phase==='serve'&&j>=srv&&!(huo.carry==='dish'&&j===C.took-1); p.visible=made; if(made&&p.geometry!==e.d.geo) p.geometry=e.d.geo; if(made){ p.position.set(s.x,TT,s.z); p.rotation.y=j*.9; p.scale.setScalar(N>8?(e.d.r>.135?.82:.92):e.d.r>.135?.92:1); } }); for(let j=N;j<PARK.length;j++) PARK[j].visible=false;
    // steam over what is hot
    if(M.phase==='serve'||M.phase==='eat'&&M.r<9||guest||M.phase==='cook') for(const e of L){ if(!e.d.hot||Math.random()>(DINE.out?.24:.12)*(e.d.r>.13?2:1)) continue; const m=e.ms[DINE.out&&Math.random()<.5?1:0]; if(m.visible&&Math.hypot(ME.x-m.position.x,ME.z-m.position.z)<7) steam(m.position.x,DINE.top+e.d.top+.02,m.position.z,.55,{a:.13,vy:R(.14,.26)}); else { const j=L.indexOf(e), p=PARK[j]; if(p&&p.visible) steam(p.position.x,TT+e.d.top+.02,p.position.z,.5,{a:.12,vy:R(.14,.26)}); } }
    const ty=huo.carry==='dish'&&C.took>0?L[C.took-1]:null; onTray.visible=!!ty; if(ty&&onTray.geometry!==ty.d.geo) onTray.geometry=ty.d.geo; }

  // ------------------------------------------------------------ what he does next (asked by npcPlan and __mealPlan)
  function go(n,act,ms=2500){ const s=at(act); if(n.act===act&&Math.hypot(n.x-s.x,n.z-s.z)<.2){ n.busyUntil=Date.now()+ms; return true; } n.carry=null; npcGo(n,{x:s.x,z:s.z},m=>{ const q=at(act); npcPlace(m,{x:q.x,z:q.z}); npcFace(m,q.f); m.act=act; m.busyUntil=Date.now()+ms; }); return true; }
  const STAGE={wok:[['cut',.24],['wok',.86],['plate',1]],pot:[['cut',.24],['pot',.86],['plate',1]],steam:[['plate',.22],['basket',.86],['plate',1]],noodle:[['cut',.2],['noodle',.86],['plate',1]],fry:[['cut',.24],['fry',.86],['plate',1]],cold:[['cut',.7],['plate',1]]};
  // when the small table is out a tray holds the same dish for both: the big one first
  const lay2=n=>npcGo(n,NP.tableDrop2,q=>{ npcFace(q,DINE.tables[1]); q.carry=null; q.act='unload'; q.busyUntil=Date.now()+1500; });
  const lay=n=>C.laid===C.took&&DINE.out?lay2(n):npcGo(n,NP.tableDrop,q=>{ npcFace(q,DINE); C.laid=C.took; q.act='unload'; q.busyUntil=Date.now()+1300; if(DINE.out) q.next=()=>lay2(q); else q.carry=null; });
  window.__cookPlan=(n,M)=>{ const L=TABLEFUL.set(menuOf(M.dow,M.k)).L, N=L.length; if(!N) return go(n,'pot');
    if(M.phase==='cook'){ const f=Math.min(N-.001,(M.r+40)/30*N), j=Math.floor(f), u=f-j; C.j=j; C.d=L[j].d; return go(n,STAGE[C.d.how].find(s=>u<s[1])[0]); }
    if(C.id!==M.id||C.took==null){ C.id=M.id; C.laid=null; C.took=Math.max(0,servedBy(M.r,N)-1); }
    // carrying: one dish at a time, each when its moment comes
    if(n.carry==='dish'){ lay(n); return true; }
    if(C.took<servedBy(M.r,N)){ const s=slot(C.took); C.j=C.took; npcGo(n,{x:TX-.7,z:s.z},m=>{ npcFace(m,{x:TX,z:s.z}); m.act='load'; m.busyUntil=Date.now()+1300; m.next=()=>{ C.took++; m.carry='dish'; lay(m); }; }); return true; }
    C.j=Math.min(N-1,C.took); C.d=L[C.j].d; return go(n,'plate',1200); };
  const IDLE=['cut','wok','pot','cut','wok','basket'];
  // while the 甜粿 steams its lid stays shut, so he sees to the stewing pot; when it is done he cuts until 小穎 has fetched it
  window.__cookIdle=(n,cake)=>{ C.d=null; C.j=0; if(cake===2) return go(n,'pot'); if(cake===3) return go(n,'cut'); const k=Math.floor(Date.now()/42000)%IDLE.length; return go(n,IDLE[k]); };
  // a dish for the tea room from the pan, and the meal for guests: the same wok
  if(typeof KST!=='undefined') { KST.pan={at:()=>at('wok'),face:()=>at('wok').f,act:'wok'}; KST.fry={at:()=>at('fry'),face:()=>at('fry').f,act:'fry'}; }
  ZL_ANIM.push(tick);
  return {at,C,PUFF,slot,ACTS}; })();
// {% endraw %}
