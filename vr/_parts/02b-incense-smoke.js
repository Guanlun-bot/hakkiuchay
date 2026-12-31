// {% raw %}
/* ================= 香爐的煙 =================
   Incense smoke leaves the ember as a thread as thin as a needle, climbs straight for a hand's breadth, begins to waver, and then
   the thread is drawn out into thin veils that fold over themselves and fade. A pile of soft round patches never looks like that,
   so here the smoke is a surface: a narrow tube of points let go at the ember, each carried along by the same moving air
   (rolling eddies that rise with the smoke). Where the veil is seen edge-on, along its folds, it is denser, as with real smoke.
   PLUME.add({at:[[x,y,z] …], r}) in world coordinates, one thread for each place it comes out (a fourth number: how strong); then set
     .on (burning), .tint (colour), .move(i,x,y,z). Lit, it climbs from the ember; put out, the last of it drifts off.
   One mesh and one draw a censer, nothing worked out or drawn for a censer far off or put out. On 省力 the tube has fewer points. */
const PLUME=(()=>{ const LIFE=5.2, FAR=13, all=[], eye=new THREE.Vector3(), buf=new THREE.Vector2(), uPx={value:.001}, uL={value:1};
  const fine=()=>QUALITY.mode==='light'||POCKET?[68,7]:[104,10];   // rings along a thread, points round it
  const vs=`attribute vec3 mid,nrm; attribute vec3 inf; uniform float uPx; varying vec3 vN,vV; varying vec3 vI;
    void main(){ vec4 c=viewMatrix*vec4(mid,1.); vec3 o=position-mid; float r=length(o)+1e-6, w=uPx*max(.05,-c.z), k=max(1.,w/r);   // never thinner than the picture can show; paler instead
      vec4 p=viewMatrix*vec4(mid+o*k,1.); vN=mat3(viewMatrix)*nrm; vV=p.xyz; vI=vec3(inf.x/k*smoothstep(.12,.5,-p.z),inf.yz); gl_Position=projectionMatrix*p; }`;
  const fs=`uniform vec3 uC; uniform float uL; varying vec3 vN,vV; varying vec3 vI;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ float n=abs(dot(normalize(vN),normalize(vV))), e=min(1./max(n,.16),5.)*smoothstep(0.,.22,n);
      float s=.55+.9*ns(vec2(abs(vI.y-.5)*22.,vI.z*2.2));   // finer threads in the veil, carried along with it
      float a=1.-exp(-vI.x*e*s); gl_FragColor=vec4(uC*uL*a,a); }`;
  // the air: three sizes of eddies, each a flow that neither gathers nor thins; they climb with the smoke
  const ED=[[8,.036,.09,.31],[19,.036,.13,.7],[37,.032,.16,1.3]], sin=Math.sin, cos=Math.cos;

  function add({at,r=.0024,a=1}){ const P={at:at.map(q=>[...q]),on:true,tint:new THREE.Color(0xeef0f2),k:0,far:true,ph:Math.random()*50};
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uC:{value:P.tint},uL,uPx},vertexShader:vs,fragmentShader:fs});
    const mesh=new THREE.Mesh(new THREE.BufferGeometry(),m); mesh.visible=false; mesh.renderOrder=6; mesh.raycast=()=>{}; mesh.matrixAutoUpdate=false; scene.add(mesh); P.mesh=mesh;
    let N=0, M=0, S=at.length, X, G, C, Q, I, B, DT, frac=0, T=0;
    const born=(s,j)=>{ const [x,y,z]=P.at[s]; let o=(s*N+j)*M*3; for(let i=0;i<M;i++){ const t=i/M*6.2832; X[o++]=x+r*cos(t); X[o++]=y; X[o++]=z+r*sin(t); } B[s*N+j]=P.k; };
    function build(){ [N,M]=fine(); DT=LIFE/(N-1); const V=S*N*M; X=new Float32Array(V*3); C=new Float32Array(V*3); Q=new Float32Array(V*3); I=new Float32Array(V*3); B=new Float32Array(S*N); const ix=[];
      for(let s=0;s<S;s++) for(let j=0;j<N-1;j++) for(let i=0;i<M;i++){ const p=(s*N+j)*M+i, q=(s*N+j)*M+(i+1)%M; ix.push(p,q,p+M,q,q+M,p+M); }
      mesh.geometry.dispose(); G=mesh.geometry=new THREE.BufferGeometry(); G.setIndex(ix); for(const [n,d] of [['position',X],['mid',C],['nrm',Q],['inf',I]]) G.setAttribute(n,new THREE.BufferAttribute(d,3).setUsage(THREE.DynamicDrawUsage));
      sphere(); }
    const sphere=()=>{ const [x,y,z]=P.at[0]; G.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,y+.62,z),.85+Math.max(0,...P.at.map(q=>Math.hypot(q[0]-x,q[2]-z)))); };
    P.move=(i,x,y,z)=>{ const q=P.at[i]; if(q[0]===x&&q[1]===y&&q[2]===z) return; q[0]=x; q[1]=y; q[2]=z; if(G) sphere(); };
    function advance(dt){ T+=dt; P.k+=((P.on?1:0)-P.k)*Math.min(1,dt*2.5); if(!P.on&&P.k<.004) P.k=0;
      const t=T+P.ph, calm=.05+.05*(.5+.5*sin(t*.23))*(1+sin(t*.61)), v=windAt(t,P.ph)*.0022, dx=cos(WIND.dir)*v+.006*sin(t*.31), dz=sin(WIND.dir)*v+.006*cos(t*.27);
      const mid0=P.at.reduce((q,v)=>q+v[0],0)/S, mid2=P.at.reduce((q,v)=>q+v[2],0)/S, ph=ED.map(([,,up,w])=>[up*t,w*t]);
      for(let s=0;s<S;s++){ const y0=P.at[s][1], ox=S>1?mid0-P.at[s][0]:0, oz=S>1?mid2-P.at[s][2]:0;
        for(let j=1;j<N;j++){ const age=(j-1+frac)*DT, rise=.13+.13*(1-Math.exp(-age*1.6))-.012*age; let o=(s*N+j)*M*3, cx=0, cy=0, cz=0;
          for(let i=0;i<M;i++){ cx+=X[o+i*3]; cy+=X[o+i*3+1]; cz+=X[o+i*3+2]; } cx/=M; cy/=M; cz/=M; const H=cy-y0, e0=Math.max(0,Math.min(1,(H-calm)/.38)), e=e0*e0*(3-2*e0), g=.34+1.0*e*Math.max(0,1-age/3.2), dr=Math.min(1,H/.25), pull=age<1.4?1.7*age*Math.exp(-age*2.4):0;   // the threads of one censer lean in toward each other
          for(let i=0;i<M;i++,o+=3){ const x=X[o], y=X[o+1], z=X[o+2]; let u=dx*dr+ox*pull, w=rise, q=dz*dr+oz*pull;
            if(e>.001) for(let n=0;n<3;n++){ const [k,A,,]=ED[n], a=A*e, X1=(n===1?z:x)*k+ph[n][1], Y1=(y-ph[n][0])*k, Z1=(n===1?-x:z)*k-ph[n][1]*.7; const p1=a*(sin(Z1)+cos(Y1)), p2=a*(sin(X1)+cos(Z1)), p3=a*(sin(Y1)+cos(X1)); if(n===1){ u-=p3; q+=p1; } else { u+=p1; q+=p3; } w+=p2*.8; }
            X[o]=x+(u+(x-cx)*g)*dt; X[o+1]=y+(w+(y-cy)*g*.3)*dt; X[o+2]=z+(q+(z-cz)*g)*dt; } } }
      // the air is sticky: a sharp bend in the thread eases
      const v0=Math.min(.24,dt*5*(N/104)**2); for(let s=0;s<S;s++) for(let j=2;j<N-1;j++){ let o=(s*N+j)*M*3; const W=M*3; for(let i=0;i<W;i++,o++) X[o]+=v0*(X[o-W]+X[o+W]-2*X[o]); }
      frac+=dt/DT; if(frac>=1){ frac-=1; if(frac>1) frac=0; for(let s=0;s<S;s++){ const a=s*N*M*3; X.copyWithin(a+M*3,a,a+(N-1)*M*3); B.copyWithin(s*N+1,s*N,s*N+N-1); } }
      for(let s=0;s<S;s++) born(s,0); }
    // how thin each piece of the veil has been drawn, and which way it faces
    function shape(){ const l0=6.2832*r/M*2; for(let s=0;s<S;s++) for(let j=0;j<N;j++){ const b=(s*N+j)*M, up=j<N-1?M:0, dn=j>0?M:0, age=Math.max(0,j-1+frac)*DT, u=age/LIFE, f=a*(P.at[s][3]??1)*.95*B[s*N+j]*Math.min(1,.55+age*2)*Math.pow(1-u,1.1); let cx=0, cy=0, cz=0;
        for(let i=0;i<M;i++){ const o=(b+i)*3; cx+=X[o]; cy+=X[o+1]; cz+=X[o+2]; } cx/=M; cy/=M; cz/=M;
        for(let i=0;i<M;i++){ const o=(b+i)*3, p=(b+(i+1)%M)*3, q=(b+(i+M-1)%M)*3, c=(b+i+up)*3, d=(b+i-dn)*3;
          const ax=X[p]-X[q], ay=X[p+1]-X[q+1], az=X[p+2]-X[q+2], bx=X[c]-X[d], by=X[c+1]-X[d+1], bz=X[c+2]-X[d+2]; let nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx; const A=Math.hypot(nx,ny,nz)+1e-12;
          Q[o]=nx/A; Q[o+1]=ny/A; Q[o+2]=nz/A; C[o]=cx; C[o+1]=cy; C[o+2]=cz;
          const thin=Math.min(1,l0*.26*DT*((up?1:0)+(dn?1:0))/A); I[o]=f*Math.pow(thin,.5); I[o+1]=i/M; I[o+2]=(T-age)%512; } }
      for(const n of ['position','mid','nrm','inf']) G.attributes[n].needsUpdate=true; }
    P.step=dt=>{ const [x,y,z]=P.at[0], off=eye.distanceToSquared(buf3.set(x,y+.4,z))>FAR*FAR; if(off){ P.far=true; mesh.visible=false; return; }
      if(!P.on&&!P.k&&(P.out=(P.out||0)+dt)>LIFE){ mesh.visible=false; P.far=false; return; } if(P.on) P.out=0;
      const w=fine(); if(!G||N!==w[0]||M!==w[1]){ build(); P.far=true; }
      if(P.far){ P.far=false; P.k=P.on?1:0; for(let s=0;s<S;s++) for(let j=0;j<N;j++) born(s,j); for(let t=0;t<LIFE;t+=.05) advance(.05); }   // come upon while it burns: it has been burning
      advance(dt); shape(); mesh.visible=true; };
    all.push(P); return P; }
  const buf3=new THREE.Vector3();
  const step=dt=>{ dt=Math.min(dt,.05); camera.getWorldPosition(eye); renderer.getDrawingBufferSize(buf); uPx.value=.85*2*Math.tan(camera.fov*Math.PI/360)/Math.max(1,buf.y*(typeof FPS!=='undefined'&&FPS.k||1)); uL.value=.35+.65*Math.max(SKY_DAY,.4); for(const P of all) P.step(dt); };
  return {add,step,all}; })();
// {% endraw %}
