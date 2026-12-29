// {% raw %}
/* ================= 人物的手：手掌、五指、手腕，和伸手去碰東西 =================
   One mesh for each hand (npcHand); its fingers are bent by working the points out again, only when the shape changes and
   somebody is near enough to see it.
   What a hand is asked to do is written afresh every frame, before npcMove():
     handTo(n,i,{…})  i: 0 left, 1 right
       p   where the palm goes, in the frame of the trunk (x: + is that hand's own side, y up from the floor, −z in front)
           head:true  measured from the middle of the head, and turning with it     at:Vector3  a point in the world instead
       n   which way the palm looks, g which way the fingers point (both as p)
       sh  the shape of the hand (HSH)      grip  the thing held lies at p, not the skin of the palm
       pole  where the elbow goes
   A hand asked for nothing goes back to the plain angles of the pose (aL, eL …) by itself. NHAND_ACT has the hands of each
   kind of work, NHAND_POSE those of the seated and evening poses, talkHands() those of someone talking. */
// shape: knuckle and finger bend for the index, middle, ring and little finger; the spread; the thumb: out, across, bent
const HSH={
  rest:[.22,.42,.3,.5,.38,.58,.45,.65,.1,.35,.35,.25], flat:[.02,.05,.0,.05,.0,.06,.03,.08,.1,.45,.1,.05], open:[.1,.18,.06,.16,.1,.2,.16,.28,.55,.8,.25,.1],
  soft:[.12,.25,.2,.32,.28,.4,.34,.46,.25,.5,.35,.2], fist:[1.5,2.2,1.5,2.25,1.5,2.25,1.5,2.2,.0,.35,1.25,.75], grip:[1.1,1.7,1.15,1.75,1.2,1.75,1.25,1.7,.0,.45,1.25,.55],
  cup:[.55,.8,.6,.85,.65,.85,.7,.85,.12,.7,1.25,.25], point:[.02,.06,1.4,2.15,1.45,2.2,1.45,2.15,.0,.35,1.2,.7], pinch:[.75,.95,.8,1.0,.75,1.05,.7,1.05,.12,.55,1.2,.35],
  cig:[.2,.4,.12,.38,.95,1.25,1.1,1.35,.34,.4,.85,.35], ok:[.8,1.05,.35,.5,.22,.4,.15,.35,.3,.6,1.2,.45], lap:[.3,.3,.32,.32,.36,.34,.4,.36,.2,.5,.3,.15], under:[.12,.3,.12,.3,.14,.32,.18,.34,.3,.9,.3,.05], two:[.02,.05,.02,.05,1.45,2.2,1.45,2.15,.45,.3,1.3,.8], phone:[.45,.75,.6,.95,.7,1.0,.75,.95,.05,.75,.7,.15] };
const HF_Z=[-.0285,-.0095,.0095,.027], HF_L=[.071,.079,.073,.058], HF_R=[.0094,.0098,.0093,.0082], HF_Y=[-.091,-.095,-.092,-.085], HF_N=8, HF_S=7;
// the palm: half width, half thickness and bulge towards the thumb at each height down from the wrist
const HP=[[.012,.029,.024,0],[-.004,.028,.021,0],[-.022,.0315,.019,-.001],[-.042,.038,.0185,-.002],[-.064,.0405,.017,-.001],[-.082,.0405,.0145,0],[-.094,.037,.0115,0],[-.1,.028,.006,0]], HP_S=14;
// the palm is mirrored for the left hand and its triangles with it; the fingers wind the same way on both
const HAND_IDX=[0,1].map(m0=>{ const I=[], tube=(b,rings,s,cap,m=1)=>{ for(let r=0;r<rings-1;r++) for(let i=0;i<s;i++){ const a=b+r*s+i, c=b+r*s+(i+1)%s, d=a+s, e=c+s; I.push(...(m?[a,c,d,c,e,d]:[a,d,c,c,d,e])); } if(cap){ const t=b+rings*s, q=b+(rings-1)*s; for(let i=0;i<s;i++) I.push(...(m?[q+i,q+(i+1)%s,t]:[q+i,t,q+(i+1)%s])); } };
  tube(0,HP.length,HP_S,true,m0); let b=HP.length*HP_S+1; for(let f=0;f<5;f++){ tube(b,HF_N,HF_S,true); b+=HF_N*HF_S+1; } return I; });
const HAND_V=HP.length*HP_S+1+5*(HF_N*HF_S+1);
function handShape(geo,s,v){ const p=geo.attributes.position.array, q=geo.attributes.normal.array; let k=0; const put=(x,y,z,a,b,c)=>{ const L=Math.hypot(a,b,c)||1; p[k]=x; p[k+1]=y; p[k+2]=z; q[k]=a/L; q[k+1]=b/L; q[k+2]=c/L; k+=3; };
  const curl=(v[2]+v[4]+v[6])/3;
  for(const [y,w,t,o] of HP){ const cup=curl*.004*Math.max(0,-y/.09); for(let i=0;i<HP_S;i++){ const a=i/HP_S*Math.PI*2, c=Math.cos(a), d=Math.sin(a), e=Math.sign(c)*Math.pow(Math.abs(c),.8), f=Math.sign(d)*Math.pow(Math.abs(d),.8); let x=e*t, z=f*w+o; if(e<0&&z<-.004&&y<-.01&&y>-.07) x-=.006*Math.min(1,-z/.02); x-=cup*(1-Math.abs(f))*-1; put(s*x,y,z,s*c/t,0,d/w); } }
  put(0,-.1045,0,0,-1,0);
  // a finger is a tube along a line that bends at the knuckle and twice more
  const tube=(bx,by,bz,tx,ty,tz,cx,cy,cz,L,R,b0,b1)=>{ let x=bx,y=by,z=bz, th=0; const nx=ty*cz-tz*cy, ny=tz*cx-tx*cz, nz=tx*cy-ty*cx, A=[0,.12,.3,.44,.58,.74,.88,1], B=[b0*.55,b0*.9,b0,b0+b1*.32,b0+b1*.62,b0+b1*.72,b0+b1,b0+b1];
    for(let r=0;r<HF_N;r++){ if(r){ const m=(B[r]+B[r-1])/2, ds=(A[r]-A[r-1])*L; x+=(tx*Math.cos(m)+cx*Math.sin(m))*ds; y+=(ty*Math.cos(m)+cy*Math.sin(m))*ds; z+=(tz*Math.cos(m)+cz*Math.sin(m))*ds; } th=B[r]; const c=Math.cos(th), d=Math.sin(th), ax=cx*c-tx*d, ay=cy*c-ty*d, az=cz*c-tz*d, rr=R*(r===HF_N-1?.7:1.04-.2*A[r]+(r===3||r===5?.04:0));
      for(let i=0;i<HF_S;i++){ const a=i/HF_S*Math.PI*2, e=Math.cos(a), f=Math.sin(a), ux=ax*e+nx*f, uy=ay*e+ny*f, uz=az*e+nz*f; put(x+ux*rr,y+uy*rr,z+uz*rr,ux,uy,uz); }
      if(r===HF_N-1) put(x+(tx*c+cx*d)*R*.42,y+(ty*c+cy*d)*R*.42,z+(tz*c+cz*d)*R*.42,tx*c+cx*d,ty*c+cy*d,tz*c+cz*d); } };
  for(let f=0;f<4;f++){ const sp=(f-1.35)*.16*v[8], c=Math.cos(sp), d=Math.sin(sp); tube(0,HF_Y[f]+.006,HF_Z[f],0,-c,d,-s,0,0,HF_L[f]+.006,HF_R[f],v[f*2],v[f*2+1]); }
  // the thumb: v[9] away from the palm, v[10] round in front of it, v[11] bent
  { const o=v[9], r=v[10], a=Math.sin(.35+o*.62), y=-Math.cos(.35+o*.62), x=-Math.sin(r*1.05)*a, z=-Math.cos(r*1.05)*a; let cx=-.55-.2*r, cy=-.35, cz=.75; const d=cx*x+cy*y+cz*z; cx-=d*x; cy-=d*y; cz-=d*z; const L=Math.hypot(cx,cy,cz)||1; tube(s*-.006,-.026,-.021,s*x,y,z,s*cx/L,cy/L,cz/L,.077,.0112,.12+v[11]*.45,v[11]*.8); }
  geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true; }
function npcHand(i,skin,k=1){ const s=i?1:-1, geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(HAND_V*3),3)); geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(HAND_V*3),3)); geo.setIndex(HAND_IDX[i]);
  handShape(geo,s,HSH.rest); geo.computeBoundingSphere(); geo.boundingSphere.radius=.24; const h=new THREE.Mesh(geo,skin); h.castShadow=true; h.position.y=-.236; h.scale.setScalar(k); h.rotation.order='YZX'; h.hand={s,v:HSH.rest.slice(),d:HSH.rest.slice()}; return h; }
// ================= asking for a hand
const nHands=n=>n.hd||(n.hd=[0,1].map(i=>({i,ask:null,last:null,w:0,wv:0,p:new THREE.Vector3(),pv:new THREE.Vector3(),q:new THREE.Quaternion(),pl:new THREE.Vector3(),off:.015,sh:'rest',tw:0,fl:0,tq:0,fq:0})));
function handTo(n,i,o){ nHands(n)[i].ask=o; }
function handFree(n,i,sh,tw=0,fl=0){ const h=nHands(n)[i]; h.ask=null; h.sh=sh||'rest'; h.tw=tw; h.fl=fl; }
// something held: it goes with the hand but keeps its own way up. a: the point of it in the palm; q: which way it lies in the frame of the trunk
function handHold(n,i,g,a,q){ (n.hold||(n.hold=[])).push({i,g,a,q}); }
const _hA=new THREE.Vector3(), _hB=new THREE.Vector3(), _hC=new THREE.Vector3(), _hD=new THREE.Vector3(), _hE=new THREE.Vector3(), _hS=new THREE.Vector3(), _hX=new THREE.Vector3(), _hY=new THREE.Vector3(), _hZ=new THREE.Vector3(), _hN=new THREE.Vector3(), _hG=new THREE.Vector3(), _hM=new THREE.Matrix4(), _hQ=new THREE.Quaternion(), _hQ2=new THREE.Quaternion(), _hQ3=new THREE.Quaternion(), _hR=new THREE.Quaternion(), _hEu=new THREE.Euler();
const HL1=.25, HL2=.236, _hUX=new THREE.Vector3(1,0,0);
// a hand that sets out slowly, travels and settles, without going past (critically damped)
const hSpring=(x,v,to,o,dt)=>{ const e=Math.exp(-o*dt), c=x-to, t=(v+o*c)*dt; return [to+(c+t)*e,(v-o*t)*e]; };
// after npcMove has set the plain angles: the arms go over to where the hands are asked to be, then the wrists and fingers
function handsTick(n,P,dt){ const H=nHands(n), d=Math.hypot(ME.x-n.x,ME.z-n.z), near=d<17&&n.g.visible&&!n.lie; let world=false;
  for(const h of H){ const i=h.i, s=i?1:-1, A=P.arms[i], E=P.elbows[i], M=P.hands[i], a=near?h.ask:null, U=M.hand; h.ask=null; if(a) h.last=a;
    if(!near&&h.w<.01&&!n.hold){ if(M.rotation.z||M.rotation.y) M.rotation.set(0,0,0); continue; }
    const o=a||h.last; { const r=hSpring(h.w,h.wv,a?1:0,a&&a.quick?17:a?8.5:7.5,dt); h.w=Math.max(0,Math.min(1,r[0])); h.wv=r[1]; if(!near) h.w=0; }
    // the plain wrist of the pose
    const kq=1-Math.exp(-dt*8); h.tq+=((a||h.w>.5?0:h.tw)-h.tq)*kq; h.fq+=((a||h.w>.5?0:h.fl)-h.fq)*kq; _hQ3.setFromEuler(_hEu.set(0,-s*h.tq,-s*h.fq,'YZX'));
    if(h.w>.002&&o){ if(a){
        if(a.at){ if(!world){ P.U.updateWorldMatrix(true,false); world=true; } P.U.worldToLocal(_hA.copy(a.at)); if(a.off) _hA.add(_hB.set(s*a.off[0],a.off[1],a.off[2])); }
        else if(a.head) _hA.set(s*a.p[0],a.p[1],a.p[2]).applyQuaternion(P.head.quaternion).add(P.head.position); else _hA.set(s*a.p[0],a.p[1],a.p[2]);
        if(h.w<.03) { h.p.copy(_hA); h.pv.set(0,0,0); } else for(const c of ['x','y','z']){ const r=hSpring(h.p[c],h.pv[c],_hA[c],a.quick?30:12,dt); h.p[c]=r[0]; h.pv[c]=r[1]; } }
      const ks=1-Math.exp(-dt*(o.quick?26:13)), off=o.grip?.034:.015; _hS.copy(A.position);
      // which way the hand lies in the frame of the trunk, and which way the elbow goes: these too are led over, not switched
      if(a){ _hN.set(s*a.n[0],a.n[1],a.n[2]).normalize(); _hG.set(s*a.g[0],a.g[1],a.g[2]).normalize(); if(a.head){ _hN.applyQuaternion(P.head.quaternion); _hG.applyQuaternion(P.head.quaternion); }
        _hG.addScaledVector(_hN,-_hG.dot(_hN)).normalize(); _hY.copy(_hG).negate(); _hX.copy(_hN).multiplyScalar(-s); _hZ.crossVectors(_hX,_hY); _hR.setFromRotationMatrix(_hM.makeBasis(_hX,_hY,_hZ)); if(a.pole) _hD.set(s*a.pole[0],a.pole[1],a.pole[2]); else _hD.set(s*.42,-1,.3); _hD.normalize();
        if(h.w<.03){ h.q.copy(_hR); h.pl.copy(_hD); h.off=off; } else { h.q.slerp(_hR,ks); h.pl.lerp(_hD,ks); h.off+=(off-h.off)*ks; } }
      _hG.set(0,-1,0).applyQuaternion(h.q); _hN.set(-s,0,0).applyQuaternion(h.q);
      // the wrist behind the palm, and the elbow where the two bones meet
      _hC.copy(h.p).addScaledVector(_hG,-.08*M.scale.x).addScaledVector(_hN,-h.off); _hB.copy(_hC).sub(_hS); const L=_hB.length()||1, r=Math.max(.13,Math.min(HL1+HL2-.004,L)), q=(HL1*HL1-HL2*HL2+r*r)/(2*r), k=Math.sqrt(Math.max(0,HL1*HL1-q*q)); _hB.divideScalar(L); _hC.copy(_hS).addScaledVector(_hB,r);
      _hE.copy(h.pl).addScaledVector(_hB,-h.pl.dot(_hB)).normalize().multiplyScalar(k).addScaledVector(_hB,q).add(_hS);
      // the turn of the upper arm and the bend of the elbow
      _hY.copy(_hS).sub(_hE).normalize(); _hX.copy(_hC).sub(_hE).normalize(); const bend=Math.acos(Math.max(-1,Math.min(1,-_hY.dot(_hX)))); _hZ.copy(_hX).addScaledVector(_hY,-_hX.dot(_hY)); if(_hZ.lengthSq()<1e-5) _hZ.set(0,0,-1).addScaledVector(_hY,_hY.z); _hZ.normalize().negate(); _hX.crossVectors(_hY,_hZ); _hQ.setFromRotationMatrix(_hM.makeBasis(_hX,_hY,_hZ));
      const w=h.w*h.w*(3-2*h.w); A.quaternion.slerp(_hQ,w); E.rotation.x+=(bend-E.rotation.x)*w; _hQ2.copy(_hQ).multiply(_hR.setFromAxisAngle(_hUX,bend)).invert().multiply(h.q); M.quaternion.copy(_hQ3).slerp(_hQ2,w); }
    else M.quaternion.copy(_hQ3);
    // the fingers
    const T=HSH[a?a.sh||'rest':h.sh]||HSH.rest, kr=a&&a.quick?22:9, live=d<5&&(!a||a.sh==='soft'||a.sh==='rest'||a.sh==='open'||a.sh==='lap'||a.sh==='cup'||!a.sh), tw=performance.now()/1000+(n.ioff||0)+i*7; let ch=0; for(let j=0;j<12;j++){ const f=j>>1, k=1-Math.exp(-dt*kr*(j<8?1.25-.17*f:1)); U.v[j]+=(T[j]+(live&&j<8?.065*Math.sin(tw*(.83+.11*f)+f*1.1):0)-U.v[j])*k; ch=Math.max(ch,Math.abs(U.v[j]-U.d[j])); }
    if(ch>(d<5?.012:.06)&&d<13){ handShape(M.geometry,U.s,U.v); for(let j=0;j<12;j++) U.d[j]=U.v[j]; }
    if(!a){ h.sh='rest'; h.tw=0; h.fl=0; } }
  // what is held keeps the way it lies
  if(n.hold){ for(const t of n.hold){ const M=P.hands[t.i]; _hQ.copy(P.arms[t.i].quaternion).multiply(_hQ2.setFromAxisAngle(_hUX,P.elbows[t.i].rotation.x)).multiply(M.quaternion).invert(); if(t.g.parent!==M) M.add(t.g); t.g.quaternion.copy(_hQ).multiply(t.q); t.g.position.copy(t.a).negate().applyQuaternion(t.g.quaternion); t.g.position.x-=(t.i?1:-1)*.03; t.g.position.y-=.08; } n.hold=null; } }
// the middle of the palm of someone's right hand, in the world
function palmPos(n,v,i=1){ const M=n.g.userData.parts.hands[i]; M.updateWorldMatrix(true,false); return v.set((i?-1:1)*.034,-.08,0).applyMatrix4(M.matrixWorld); }
// a place on somebody's body, in the world: shoulder, collar, ear (side: + their right)
function bodyAt(n,k,side,v){ const P=n.g.userData.parts, sx=Math.abs(P.arms[1].position.x); P.U.updateWorldMatrix(true,false); if(k==='ear'||k==='top'||k==='brow'){ P.head.updateWorldMatrix(true,false); return v.set(k==='ear'?side*.105:0,k==='top'?.125:k==='brow'?.05:-.01,k==='brow'?-.115:-.01).applyMatrix4(P.head.matrixWorld); }
  return (k==='shoulder'?v.set(side*(sx-.02),1.425,0):v.set(side*.055,1.375,-P.front*.72)).applyMatrix4(P.U.matrixWorld); }
// ================= the hands of the poses. rb: how far the front of the body is from its middle
const hq=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')), hv=(x,y,z)=>new THREE.Vector3(x,y,z), HQ0=hq(0,0,0);
const frontOf=n=>n.g.userData.parts.front;
// both hands folded in front, the right over the left
function handsClasp(n,y=.965,rub=0){ const z=-(frontOf(n)+.045); handTo(n,0,{p:[-.02+rub,y,z],n:[0,.15,1],g:[-.85,-.5,0],sh:'soft',pole:[.6,-1,.35]}); handTo(n,1,{p:[-.012-rub,y+.012,z-.034],n:[0,.1,1],g:[-.85,-.52,0],sh:'soft',pole:[.6,-1,.35]}); }
function handsBehind(n){ const z=frontOf(n)+.035; handTo(n,1,{p:[-.03,.93,z],n:[0,0,1],g:[-.8,-.6,0],sh:'soft',pole:[.7,-.4,.8]}); handTo(n,0,{p:[-.02,.945,z+.034],n:[0,0,-1],g:[-.75,-.65,0],sh:'cup',pole:[.7,-.4,.8]}); }
function handsLap(n,k=0){ const L=n._lap||0, dn=.24*L;   /* the thighs sloping down to the knees: the hands with them */ const o=x=>({p:[x,.978-dn,-.25],n:[0,-1,-.05-L],g:[-.22,-.05-L,-1],sh:'lap',pole:[.8,-1,.3]}); if(k){ handTo(n,0,{p:[.0,.985-dn*.7,-.2],n:[0,1,.1],g:[-.85,0,-.5],sh:'soft'}); handTo(n,1,{p:[-.02,1.02-dn*.7,-.205],n:[0,-1,-.1],g:[-.85,0,-.5],sh:'soft'}); } else { handTo(n,0,o(.095)); handTo(n,1,o(.095)); } }
function handsFold(n){ const z=frontOf(n)+n.g.userData.parts.bust*.7; handTo(n,0,{p:[-.135,1.115,-(z+.035)],n:[0,0,1],g:[-1,.12,.25],sh:'soft',pole:[.5,-1,0]}); handTo(n,1,{p:[-.12,1.165,-(z+.085)],n:[0,-.15,1],g:[-1,.16,.2],sh:'soft',pole:[.6,-1,-.1]}); }
function handHip(n,i){ handTo(n,i,{p:[.185,.935,-.045],n:[-1,0,.1],g:[-.1,-.35,-1],sh:'lap',pole:[1,-.1,.55]}); }
function handChin(n,i){ handTo(n,i,{head:true,p:[.012,-.118,-.105],n:[-.35,.35,1],g:[-.55,.8,.1],sh:'point',pole:[.25,-1,-.1]}); handTo(n,1-i,{p:[-.1,1.075,-(frontOf(n)+.05)],n:[0,.5,1],g:[-1,.05,.1],sh:'soft',pole:[.6,-1,.1]}); }
// ---- somebody talking: a hand comes up, says its piece, holds, and goes down again; everybody has their own habits.
//      Always one hand at a time: nobody holds up both
const TALK={
  offer:(n,i,u)=>handTo(n,i,{p:[.19+.05*u,1.08+.05*u,-.3-.09*u],n:[-.25,.95,-.1],g:[.12,.12,-1],sh:'open'}),
  wide:(n,i,u)=>handTo(n,i,{p:[.18+.1*u,1.07+.06*u,-.31-.03*u],n:[-.4,.88,-.1],g:[.25,.15,-1],sh:'open'}),
  beat:(n,i,u,w)=>handTo(n,i,{p:[.12,1.14+.035*Math.sin(w*5.2)*u,-.33],n:[-.8,-.55,-.1],g:[-.15,.25,-1],sh:'ok'}),
  chest:(n,i)=>handTo(n,i,{p:[-.035,1.235,-(frontOf(n)+n.g.userData.parts.bust*.9+.022)],n:[0,0,1],g:[-.88,.45,0],sh:'flat',pole:[.8,-1,0]}),
  count:(n,i,u,w)=>handTo(n,i,{p:[.12,1.16+.02*Math.sin(w*4.4),-.32],n:[-.2,.25,.95],g:[-.2,1,-.15],sh:['point','two','open'][Math.floor(w*.9)%3]}),
  there:(n,i)=>handTo(n,i,{p:[.34,1.2,-.34],n:[-.5,-.2,-.85],g:[.62,.12,-.78],sh:'soft',pole:[.5,-1,.2]}),
  no:(n,i,u,w)=>handTo(n,i,{p:[.13+.045*Math.sin(w*7),1.2,-.33],n:[0,-.1,-1],g:[.12*Math.sin(w*7),1,-.1],sh:'flat'}),
  // a hand on the side of the neck, the elbow down in front
  neck:(n,i,u,w)=>handTo(n,i,{head:true,p:[.058,-.1+.008*Math.sin(w*5),.03],n:[-1,.12,-.15],g:[-.12,.4,.9],sh:Math.sin(w*5)>0?'cup':'soft',pole:[.35,-1,-.6]}),
  up:(n,i,u,w)=>handTo(n,i,{p:[.13,1.15+.018*Math.sin(w*5),-.32],n:[-.8,-.3,-.35],g:[-.15,.75,-.62],sh:'point'}),
  // so-so: the flat hand tipped from side to side; a little: thumb and finger nearly meeting; the hand turned over as something is set aside
  soso:(n,i,u,w)=>{ const q=Math.sin(w*5.4)*.55*u; handTo(n,i,{p:[.13,1.11,-.35],n:[q,-1,0],g:[-.1,.12,-1],sh:'open'}); },
  bit:(n,i,u,w)=>handTo(n,i,{p:[.11,1.17+.008*Math.sin(w*4),-.32],n:[-.9,-.1,.3],g:[-.2,.7,-.7],sh:'ok'}),
  aside:(n,i,u,w)=>{ const q=.5-.5*Math.cos(w*2.1); handTo(n,i,{p:[.1+.13*q,1.09+.03*Math.sin(q*Math.PI),-.34],n:[-.75+.6*q,-.6+1.5*q,0],g:[-.25+.5*q,.1,-1],sh:q>.5?'open':'soft'}); },
  clasp:n=>handsClasp(n), hip:(n,i)=>handHip(n,i), behind:n=>handsBehind(n), fold:n=>handsFold(n), think:(n,i)=>handChin(n,i), down:()=>{},
  wring:(n,i,u,w)=>handsClasp(n,1.0,.012*Math.sin(w*3.2)) };
// what each says with their hands, and how they stand when listening
const TALK_OF={yu:['offer wide chest beat no bit','clasp clasp chinl'],xu:['beat offer aside there bit','behind clasp chinl'],chun:['chest offer wide soso aside','clasp arm fold'],shui:['offer there soso bit','behind hip pocket'],huo:['wide beat offer no aside bit','fold hip chinl'],cai:['neck offer there aside soso','hip pocket fold'],li:['chest offer wide bit','clasp clasp arm'],he:['wide count beat no aside bit','strap clasp arm'],fu:['up count wide bit','down behind arm'],lai:['neck offer soso bit','pocket arm down']};
const TALK_ANY=['offer wide beat chest aside bit','clasp behind'];
const TALK_ONE=['offer','beat','chest','there','no','neck','up','wide','count','soso','bit','aside'];
function talkHands(n,w,say,only){ const t=performance.now(), K=TALK_OF[n.id]||TALK_ANY; let c=n.tk; if(!c||t>c.t1||c.say!==say){ const L=K[0].split(' ').filter(k=>(!c||k!==c.k)&&(only==null||TALK_ONE.includes(k))), hold=1500+Math.random()*1300; const k=say?(Math.random()<.2||!L.length?'down':L[Math.floor(Math.random()*L.length)]):only!=null?'down':habPick(K[1].split(' '),c&&c.k); c=n.tk={k,say,i:only??(Math.random()<.72?1:0),t0:t,t1:t+(say?hold:k==='chinl'?3200:4e3+Math.random()*4e3)}; }
  const u=Math.min(1,(t-c.t0)/420); (TALK[c.k]||(c.k==='chinl'?TALK.think:STANCE[c.k])||TALK.down)(n,c.i,u,w); }
// at the dining table, as p for handTo: a point r to hand i's own side, up above the table top, f in front of the body; and one before the lips (head's own frame)
function overTable(n,i,r,up,f){ const U=n.g.userData.parts.U, a=n.vy??n.yaw, s=i?1:-1, c=Math.cos(a), d=Math.sin(a); U.updateWorldMatrix(true,false); U.worldToLocal(_hA.set(n.g.position.x+s*r*c-f*d,DINE.top+up,n.g.position.z-s*r*d-f*c)); return [s*_hA.x,_hA.y,_hA.z]; }
function toLips(n,x,y,z){ const H=n.g.userData.parts.head; _hA.set(x,y,z).applyQuaternion(H.quaternion).add(H.position); return [_hA.x,_hA.y,_hA.z]; }
// ---- work. o: the pose being worked out (lean, turn, headX …)
const NHAND_ACT={
  // both hands on the broom; it goes from side to side in front, the brush on the floor
  sweep:(n,w,o)=>{ const q=Math.sin(w*2.1), g=n.toolG; if(n.toolKind==='duster'){ const f=Math.sin(w*7)*.5+.5; handTo(n,1,{p:[.1+q*.1,1.18+f*.03,-.42],n:[-1,0,0],g:[-.1,.25,-1],sh:'grip',grip:true}); if(g&&g.visible) handHold(n,1,g,hv(0,.12,0),hq(-1.35-f*.35,q*.35,0)); handHip(n,0); return; }
    const r=hq(.44,-q*.34,0), a=hv(0,.05,0), top=hv(0,.27,0).applyQuaternion(r); const x=.05+q*.05, y=.94, z=-.46; handTo(n,1,{p:[x,y,z],n:[-1,0,0],g:[-.25,-.25,-1],sh:'grip',grip:true}); handTo(n,0,{p:[-(x+top.x),y+top.y,z+top.z],n:[-.85,0,.4],g:[-.6,.1,-1],sh:'grip',grip:true}); if(g&&g.visible) handHold(n,1,g,a,r); },
  book:(n,w)=>{ const f=(w*.13+(n.ioff||0))%1, u=f<.12?Math.sin(f/.12*Math.PI):0; handTo(n,0,{p:[.02,1.07,-.33],n:[-.1,.85,.5],g:[-.45,.35,-.8],sh:'under'}); handTo(n,1,{p:[.085-.12*u,1.13+.05*u,-.35],n:[-.9,-.3,.35],g:[-.25,.5,-.85],sh:'pinch'}); if(n.toolG&&n.toolG.visible) handHold(n,0,n.toolG,hv(-.02,-.02,.022),hq(-.95,0,0)); },
  write:(n,w)=>{ const x=.02+.035*Math.sin(w*.55); handTo(n,0,{p:[.09,1.05,-.33],n:[-.1,.9,.42],g:[-.55,.3,-.8],sh:'under'}); handTo(n,1,{p:[x+.006*Math.sin(w*9),1.13+.006*Math.cos(w*11),-.36],n:[-.7,-.65,.1],g:[-.3,-.3,-.9],sh:'pinch'}); if(n.toolG&&n.toolG.visible) handHold(n,0,n.toolG,hv(-.06,-.02,.022),hq(-1.15,0,0)); },
  prep:(n,w)=>{ const a=Math.sin(w*2.3), b=Math.sin(w*1.15); handTo(n,0,{p:[.07,.985,-.4+.012*b],n:[-.35,-.9,0],g:[-.35,-.25,-.9],sh:'lap'}); handTo(n,1,{p:[.03+.03*b,1.0+.018*Math.max(0,a),-.42+.03*a],n:[-.7,-.7,0],g:[-.3,-.35,-.9],sh:'pinch'}); },
  water:(n,w)=>{ const q=Math.sin(w*.55); handTo(n,1,{p:[.13,1.04+.015*Math.sin(w*1.4),-.4],n:[-.25,-1,0],g:[-.95,0,-.25],sh:'grip',grip:true}); handTo(n,0,{p:[.02,.97,-.33],n:[-.8,.3,-.4],g:[-.3,-.1,-1],sh:'cup'}); if(n.toolG&&n.toolG.visible) handHold(n,1,n.toolG,hv(0,.165,0),hq(-.38,q*.2,0)); },
  prune:(n,w)=>{ const c=Math.max(0,Math.sin(w*4.4)); handTo(n,0,{p:[.06,1.17,-.42+.01*c],n:[-.8,-.3,.2],g:[-.4,.2,-.9],sh:'pinch'}); handTo(n,1,{p:[.03,1.08,-.36],n:[-.9,.1,0],g:[-.35,.35,-.85],sh:c>.5?'fist':'grip',grip:true}); if(n.shears&&n.shears.visible) handHold(n,1,n.shears,hv(0,.0,0),hq(1.25,.3,0)); },
  cook:(n,w)=>{ const a=w*3.1; handTo(n,1,{p:[.1+.05*Math.cos(a),1.13+.02*Math.sin(a*2),-.38+.05*Math.sin(a)],n:[-.75,-.6,0],g:[-.25,-.05,-1],sh:'grip',grip:true}); handTo(n,0,{p:[.13,1.05,-.36],n:[-.2,-1,0],g:[-.1,-.1,-1],sh:'grip'}); if(n.ladle) handHold(n,1,n.ladle,hv(0,0,0),hq(.62+.12*Math.sin(a),.12*Math.cos(a),0)); },
  steam:(n,w)=>{ if(Math.sin(w*.8)>.6) handTo(n,1,{p:[.08,1.36,-.42],n:[0,-1,0],g:[-.5,0,-.85],sh:'grip',grip:true}); else handTo(n,1,{p:[.12+.05*Math.sin(w*1.9),1.05,-.36],n:[-.2,-1,0],g:[-.2,-.1,-1],sh:'lap'}); handTo(n,0,{p:[.12,1.05,-.34],n:[-.3,-1,0],g:[-.1,-.1,-1],sh:'lap'}); },
  fire:(n,w)=>{ const u=Math.max(0,Math.sin(w*1.3)); handTo(n,1,{p:[.07,.93,-.34-.12*u],n:[-.6,-.8,0],g:[-.1,-.2,-1],sh:'grip',grip:true}); handTo(n,0,{p:[.1,.99,-.27],n:[0,-1,-.1],g:[-.2,-.1,-1],sh:'lap'}); },
  load:(n,w)=>{ const u=.5+.5*Math.sin(w*2.2), sh=u>.25?'grip':'open'; for(const i of [0,1]) handTo(n,i,{p:[.13-.02*u,.86+.2*u,-.4+.05*u],n:[-.95,.15,.1],g:[-.05,-.45+.35*u,-.9],sh}); },
  iron:(n,w)=>{ const q=Math.sin(w*2.2); handTo(n,1,{p:[-.02+.13*q,1.03,-.38-.03*Math.cos(w*2.2)],n:[-.1,-1,0],g:[-.35,-.1,-1],sh:'fist'}); handTo(n,0,{p:[.16-.03*q,.985,-.35],n:[0,-1,0],g:[-.3,-.12,-1],sh:'flat'}); },
  mend2:(n,w)=>{ const f=(w*.42)%1, u=f<.55?0:Math.sin((f-.55)/.45*Math.PI); handTo(n,0,{p:[.035,1.06,-.29],n:[-.5,.5,.7],g:[-.7,.2,-.7],sh:'pinch'}); handTo(n,1,{p:[.025+.1*u,1.085+.09*u,-.31],n:[-.75,-.4,.4],g:[-.5,.1,-.85],sh:'pinch'}); },
  mill:(n,w)=>{ const a=w*2.2, u=Math.max(0,Math.sin(w*.7)); handTo(n,1,{p:[.02+.13*Math.cos(a),1.0,-.4+.09*Math.sin(a)],n:[-.2,-1,0],g:[-.4,-.1,-1],sh:'grip',grip:true}); handTo(n,0,{p:[.1-.08*u,1.02+.1*u,-.34-.07*u],n:[-.2,u>.5?-.4:.9,0],g:[-.4,.05,-1],sh:'cup'}); },
  tie:(n,w)=>{ const a=Math.sin(w*3); handTo(n,0,{p:[.04+.05*Math.max(0,a),.93+.03*a,-.34],n:[-.7,-.5,.4],g:[-.5,-.2,-.9],sh:'pinch'}); handTo(n,1,{p:[.04+.05*Math.max(0,-a),.93-.03*a,-.34],n:[-.7,-.5,.4],g:[-.5,-.2,-.9],sh:'pinch'}); },
  wash:(n,w)=>{ const a=Math.sin(w*6.2); handTo(n,0,{p:[.03,.99,-.38+.028*a],n:[-.6,.8,0],g:[-.45,-.2,-.9],sh:'soft'}); handTo(n,1,{p:[-.005,1.035,-.38-.028*a],n:[-.35,-.95,0],g:[-.45,-.2,-.9],sh:'soft'}); },
  noodle:(n,w)=>{ const a=w*4.2; handTo(n,1,{p:[.07+.06*Math.cos(a),1.1,-.4+.05*Math.sin(a)],n:[-.7,-.65,0],g:[-.2,-.15,-1],sh:'pinch'}); handTo(n,0,{p:[.13,1.03,-.36],n:[-.5,-.8,0],g:[-.15,-.1,-1],sh:'cup'}); if(n.ladle) handHold(n,1,n.ladle,hv(0,.05,0),hq(.35,0,0)); },
  chop:(n,w)=>{ const f=(w*.46)%1, k=f<.45?THREE.MathUtils.smoothstep(f,0,.45):f<.52?1:f<.62?1-(f-.52)/.1:0, q=f>.5&&f<.7; const y=1.0+.66*k, z=-.29+.06*k-.09*Math.sin(k*Math.PI), r=hq(-.32+2.05*k,0,0), up=hv(0,0,-.11-.05*k).applyQuaternion(r); handTo(n,0,{p:[.03,y,z],n:[-.95,-.15,0],g:[-.25,.55*k,-.8],sh:'grip',grip:true,quick:q,pole:[1,-.5,.1]}); handTo(n,1,{p:[-.03,y+up.y,z+up.z],n:[-.95,-.15,0],g:[-.25,.55*k,-.8],sh:'grip',grip:true,quick:q,pole:[1,-.5,.1]}); if(n.axe) handHold(n,0,n.axe,hv(0,0,0),r); },
  sit:n=>handsLap(n),
  // chopsticks between the bowl and the mouth, the other hand at the side of the bowl; whoever it is, tall or small, the tips come down in the bowl
  eat:(n,w)=>{ if(TABLEFUL.west()) return NHAND_ACT.eatWest(n,w); const f=((w*1.3+(n.ioff||0))/(Math.PI*2))%1, u=THREE.MathUtils.smoothstep(f,.12,.3)-THREE.MathUtils.smoothstep(f,.42,.6);
    const T=overTable(n,1,.03,.19,.31), M=toLips(n,.045,.0,-.285); handTo(n,1,{p:[T[0]+(M[0]-T[0])*u,T[1]+(M[1]-T[1])*u+.02*Math.sin(u*Math.PI),T[2]+(M[2]-T[2])*u],n:[-.6,-.6+.5*u,.4],g:[-.35,-.3+.5*u,-.85],sh:'pinch',pole:[.7,-1,.2]});
    handTo(n,0,{p:overTable(n,0,.075,.035,.375),n:[-.95,.2,.1],g:[-.25,.1,-.95],sh:'cup'}); handHold(n,1,n.sticks,hv(0,.075,0),hq(.55-1.75*u,.1+.1*u,0)); n._sticks=true; },
  // a western meal: the fork in the left hand holds, then goes up to the mouth; the knife in the right cuts meanwhile
  eatWest:(n,w)=>{ const f=((w*1.0+(n.ioff||0))/(Math.PI*2))%1, u=THREE.MathUtils.smoothstep(f,.5,.66)-THREE.MathUtils.smoothstep(f,.78,.94), cut=THREE.MathUtils.smoothstep(f,.04,.12)-THREE.MathUtils.smoothstep(f,.42,.5);
    const T=overTable(n,0,.06,.15,.27), M=toLips(n,.0,.03,-.275), K=overTable(n,1,.065,.15,.27+.025*Math.sin(w*9)*cut);
    handTo(n,0,{p:[T[0]+(M[0]-T[0])*u,T[1]+(M[1]-T[1])*u+.02*Math.sin(u*Math.PI),T[2]+(M[2]-T[2])*u],n:[-.6,-.6+.5*u,.4],g:[-.35,-.3+.6*u,-.85],sh:'pinch',pole:[.7,-1,.2]});
    handTo(n,1,{p:K,n:[-.6,-.7,.2],g:[-.3,-.3,-.9],sh:'pinch',pole:[.8,-1,.2]});
    handHold(n,0,n.fork,hv(0,.07,0),hq(.75-2*u,-.12+.12*u,0)); handHold(n,1,n.knife,hv(0,.07,0),hq(.75,.15,0)); n._west=true; },
  tea:(n,w)=>{ const f=((w*.45+(n.ioff||0))/(Math.PI*2))%1, u=THREE.MathUtils.smoothstep(f,.1,.24)-THREE.MathUtils.smoothstep(f,.36,.5); _hA.set(.0,-.05,-.155).applyQuaternion(n.g.userData.parts.head.quaternion).add(n.g.userData.parts.head.position); const x=.05+(_hA.x-.05)*u, y=1.08+(_hA.y-1.08)*u, z=-.3+(_hA.z+.3)*u; handTo(n,1,{p:[x,y,z],n:[-1,0,.15],g:[-.4,.2,-.9],sh:'cup',grip:true}); handTo(n,0,{p:[-x,y-.045,z],n:[0,1,0],g:[-.75,.1,-.7],sh:'soft'}); if(n.cup) handHold(n,1,n.cup,hv(0,0,0),hq(.55*u,0,0)); n._cup=true; },
  // palms together
  bai:n=>{ for(const i of [0,1]) handTo(n,i,{p:[.0,1.2,-(frontOf(n)+.09)],n:[-1,0,0],g:[0,.95,-.3],sh:'flat',pole:[1,-.75,.1]}); } };
NHAND_ACT.unload=NHAND_ACT.draw=NHAND_ACT.load; NHAND_ACT.stir=NHAND_ACT.cook;
const NHAND_POSE={
  bedsit:n=>handsLap(n,n.fem0), ssit:n=>handsLap(n), dsit:n=>handsLap(n,n.fem0), tea:(n,w)=>NHAND_ACT.tea(n,w), mend:(n,w)=>NHAND_ACT.mend2(n,w), wash:(n,w)=>NHAND_ACT.wash(n,w),
  class:(n,w)=>{ handTo(n,0,{p:[.12,1.06,-.33],n:[0,-1,0],g:[-.6,-.08,-.8],sh:'lap'}); handTo(n,1,{p:[.07+.05*Math.sin(w*.5)+.005*Math.sin(w*9),1.09,-.35],n:[-.75,-.6,.1],g:[-.35,-.3,-.9],sh:'pinch'}); },
  pray:(n,w)=>{ const ph=(w/22+(n.ioff||0))%1; if(ph<.35) handsClasp(n,1.12); else if(ph<.5) for(const i of [0,1]) handTo(n,i,{p:[.11,.5,-.1],n:[0,0,1],g:[.1,-1,0],sh:'lap'}); else if(ph>=.8) handsLap(n); else for(const i of [0,1]) handFree(n,i,'flat',-1.5,-.5); } };
// carrying in both hands: a tray by its edges, a basin by its sides
const handsTray=(n,y=1.012,z=-.33)=>{ for(const i of [0,1]) handTo(n,i,{p:[.165,y,z],n:[-.1,1,0],g:[-.15,0,-1],sh:'under',pole:[.6,-1,.4]}); };
const handsBasin=n=>{ for(const i of [0,1]) handTo(n,i,{p:[.155,.945,-.29],n:[-1,.25,0],g:[-.1,-.1,-1],sh:'cup',pole:[.8,-1,.4]}); };
// what is in the hands for the moment only: chopsticks, a teacup, 鴻師's ladle
function handThings(n,id){ const P=n.g.userData.parts, M=(c,r=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r}), cy=(g,a,b,h,m,x,y,z)=>{ const k=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,10),m); k.position.set(x,y,z); g.add(k); return k; }, add=(k,g)=>{ g.visible=false; g.traverse(o=>{ o.raycast=()=>{}; }); P.hands[1].add(g); n[k]=g; };
  const s=new THREE.Group(), wd=M(0x5b3a24); for(const x of [-.004,.004]){ const k=cy(s,.0032,.002,.23,wd,x,0,0); k.rotation.z=x*4; } add('sticks',s);
  // a fork and a knife, both pointing down (-y) from where they are held
  const sv=new THREE.MeshStandardMaterial({color:0xc9ccce,metalness:.75,roughness:.3}), bx=(g,w,h,d,x,y,z)=>{ const k=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),sv); k.position.set(x,y,z); g.add(k); };
  const fk=new THREE.Group(); bx(fk,.009,.09,.0028,0,.04,0); bx(fk,.005,.055,.0028,0,-.03,0); bx(fk,.021,.014,.0022,0,-.062,0); for(const x of [-.0085,-.0028,.0028,.0085]) bx(fk,.0024,.044,.0018,x,-.089,0); add('fork',fk);
  const kn=new THREE.Group(); bx(kn,.0042,.095,.0105,0,.038,0); bx(kn,.0016,.1,.0155,0,-.057,0); bx(kn,.0016,.012,.009,0,-.112,.003); add('knife',kn);
  const c=new THREE.Group(); cy(c,.032,.024,.05,M(0xdfe5dc,.3),0,0,0); cy(c,.028,.028,.002,M(0x9a6a2c,.3),0,.0245,0); add('cup',c);
  if(id==='huo'){ const l=new THREE.Group(), st=new THREE.MeshStandardMaterial({color:0xb9bcbd,metalness:.7,roughness:.35}); cy(l,.011,.011,.15,M(0x3a2a1e),0,0,0); cy(l,.006,.006,.2,st,0,-.17,0); const b=new THREE.Mesh(new THREE.SphereGeometry(.045,14,7,0,Math.PI*2,Math.PI/2,Math.PI/2),st); st.side=THREE.DoubleSide; b.position.set(0,-.255,-.03); b.rotation.x=.4; l.add(b); add('ladle',l); } }
// stopped at work to talk: the tool stays in its hand, out of the way; gives back the hand that is free (null: both are)
function handsTool(n){ const g=n.toolG, k=n.toolKind; if(n.shears&&n.shears.visible){ handTo(n,1,{p:[.21,.92,-.2],n:[-1,0,0],g:[0,-.5,-1],sh:'grip',grip:true}); handHold(n,1,n.shears,hv(0,0,0),hq(.7,0,0)); return 0; }
  if(!g||!g.visible||k==='tray'||k==='pole') return null; if(k==='book'){ handTo(n,0,{p:[.08,1.06,-.29],n:[-.2,.7,.7],g:[-.75,.2,-.65],sh:'under'}); handHold(n,0,g,hv(-.02,-.03,.022),hq(-.6,0,0)); return 1; }
  if(k==='can'){ handTo(n,1,{p:[.24,.83,-.1],n:[-1,-.1,0],g:[.05,-1,-.12],sh:'fist',grip:true}); handHold(n,1,g,hv(0,.165,0),hq(0,0,0)); return 0; }
  handTo(n,1,{p:[.23,1.04,-.27],n:[-1,0,0],g:[0,-.05,-1],sh:'grip',grip:true}); handHold(n,1,g,k==='broom'?hv(0,.13,0):hv(0,.12,0),k==='broom'?hq(.06,0,0):hq(-.5,0,0)); return 0; }
// called for everybody before the gestures of a scene: the hands that go with what they are doing
function handsOf(n,o,w,go,talking,posed){ const now=performance.now(); if(n.lantern&&n.lantern.visible&&!n.lie){ handTo(n,0,{p:[.27,1.0,-.24],n:[-1,0,0],g:[.05,-.3,-1],sh:'grip',grip:true}); handHold(n,0,n.lantern,hv(0,.2,0),hq(.12,0,0)); }
  n._sticks=n._cup=n._ladle=n._west=false;
  if(n._fold) window.__sleep.foldHands(n);   // 15a-sleep.js
  else if(!n.lie&&!n.look){ const say=now<(n.mouth||0);
    if(n.polC&&!n.carry) n.polC=null;
    if(n.carry==='pail'&&window.__pailHand) window.__pailHand(n);   // 18p-yard.js
    else if(n.carry==='kam'&&window.__kamHand) window.__kamHand(n);
    else if(n.carry==='basin'||n.propK) handsBasin(n);
    else if((n.toolKind==='tray'&&n.toolG&&n.toolG.visible)||(n.tray&&n.tray.visible)) { const o=n.trayOut; handsTray(n,1.012+(o?o.y:0),-.33-(o?o.z:0)); }   // held out to me: 18v-tea-tray.js
    else if(n.id==='cai'&&n.carry&&n.toolG&&n.toolG.visible){ if(n.polC!==n.carry){ n.polC=n.carry; n.polT=now; } if(now-n.polT<1500) handTo(n,1,{p:[-.06,1.455,-.24],n:[-.15,-1,0],g:[-1,0,-.3],sh:'grip',grip:true,pole:[.8,-1,-.2]}); }   // a hand to the pole as it is taken up; after that it lies on the shoulder by itself and the arms swing
    else if(n.pushing&&now<n.wait+200) handTo(n,1,{p:[.12,1.14,-.45],n:[0,0,-1],g:[-.1,1,-.15],sh:'flat'});
    else if(talking&&!posed) talkHands(n,w,say,handsTool(n));
    else if(n.pose&&NHAND_POSE[n.pose]) { if(n.pose==='dsit'&&NHAND_ACT[n.act]&&n.act!=='idle'&&n.act!=='load') NHAND_ACT[n.act](n,w,o); else if((n.pose==='dsit'||n.pose==='bedsit')&&!n.scene&&!n.dp) idleHands(n,w,true); else NHAND_POSE[n.pose](n,w); }
    else if(go<.25){ if(n.act==='chat') talkHands(n,w,Math.sin(w*.7+(n.ioff||0))>-.2); else if(NHAND_ACT[n.act]) NHAND_ACT[n.act](n,w,o); else if(n.scene&&say&&!posed) talkHands(n,w,true); else if(n.scene&&!posed) talkHands(n,w,false); else if(n._idle) idleHands(n,w,false);
      n._ladle=n.act==='cook'||n.act==='stir'||n.act==='pot'||n.act==='fry'; }
    else if(!n.scene&&!n.carry&&!n.held&&!posed&&!(n.toolG&&n.toolG.visible)) walkHands(n,w); }
  if(n.phone1) n.phone1.visible=n._ph===w;
  if(n.fork&&n.fork.visible!==!!n._west) n.fork.visible=n.knife.visible=!!n._west;
  if(n.sticks&&n.sticks.visible!==!!n._sticks) n.sticks.visible=!!n._sticks; if(n.cup&&n.cup.visible!==!!n._cup) n.cup.visible=!!n._cup; if(n.ladle&&n.ladle.visible!==!!n._ladle) n.ladle.visible=!!n._ladle; }
// {% endraw %}
