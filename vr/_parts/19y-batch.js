// {% raw %}
/* ================= 合批：把零碎的小物件湊成少數幾次繪圖 =================
   The house is thousands of little meshes, and what slowed it was the CPU asking the graphics card for each one in turn
   (about 7,000 draws a frame), not the card. Here meshes that differ only in place and in plain colour are gathered into
   a few big meshes. Every vertex carries two numbers: which material it wears and which object it belongs to. Two small
   data textures hold the materials' colours and the objects' matrices, so a colour that changes with the hour, a door
   that swings or a person who walks is only a new row in a texture; nothing is rebuilt and nothing looks different.
   The original meshes stay in the scene graph (code goes on moving, hiding and picking them), only on a layer that is
   not drawn (BATCH.LAYER; the pickers look at that layer too). See-through things are gathered too, and put in order from far to near
   within their batch as you move. Left alone and drawn as before: anything with a shader of its own, instanced, or mirrored. If a mesh is later given another material or geometry it simply
   leaves its batch and is drawn on its own again.
   BATCH.fixed(list) takes meshes already baked to world space; BATCH.live(meshes) takes ones that may move. */
const BATCH=(()=>{
  const LAYER=30, HID=1<<LAYER, MW=768, PW=512, SPLIT=12000;   // SPLIT: a group smaller than this many triangles is not divided by place
  const TEX=['map','bumpMap','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','lightMap'], NO_TEX=['alphaMap','displacementMap','envMap','specularMap','gradientMap'];
  const OBC=THREE.Material.prototype.onBeforeCompile, CPK=THREE.Material.prototype.customProgramCacheKey;
  const mats=[], matAt=new Map(), nodes=[], nodeAt=new Map(), ents=[], batches=[], clones=[];
  let P=null, M=null, rows=1, lastFrame=-1, turn=0;   // object row 0 stays the identity, for what never moves
  const U={uBP:{value:null},uBM:{value:null}};
  const table=(w,h)=>{ const t=new THREE.DataTexture(new Float32Array(w*h*4),w,h,THREE.RGBAFormat,THREE.FloatType); t.needsUpdate=true; return t; };
  const grow=(t,w,texels)=>{ const h=Math.max(8,Math.ceil(texels/w*1.25)); if(t&&t.image.height*w>=texels) return t; const n=table(w,h); if(t){ n.image.data.set(t.image.data); t.dispose(); } return n; };

  const planed=m=>!!(m.clippingPlanes&&m.clippingPlanes.length);
  // the look a mesh can share with others: null if it has to be drawn on its own
  function look(m){ const T=m.type; if(T!=='MeshStandardMaterial'&&T!=='MeshLambertMaterial'&&T!=='MeshBasicMaterial') return null;
    if(m.onBeforeCompile!==OBC||m.customProgramCacheKey!==CPK||!m.visible||m.alphaHash||m.alphaToCoverage||m.vertexColors||m.wireframe||m.stencilWrite||m.dithering||m.premultipliedAlpha||m.blending===THREE.CustomBlending||!m.colorWrite||(m.clippingPlanes&&m.clippingPlanes.length>1)) return null;
    for(const k of NO_TEX) if(m[k]) return null;
    const tx=TEX.filter(k=>m[k]); let uv=null, key=[T,m.side,m.shadowSide,+!!m.flatShading,+m.toneMapped,+m.fog,+m.transparent,+m.forceSinglePass,m.blending,+m.depthTest,m.depthFunc,+m.depthWrite,m.alphaTest,m.polygonOffset?m.polygonOffsetFactor+':'+m.polygonOffsetUnits:0,planed(m)?1:0].join(',');
    if(m.map&&tx.every(k=>m[k]===m.map)&&!m.bumpMap&&!m.normalMap){ const t=m.map; if(t.matrixAutoUpdate) t.updateMatrix(); const e=t.matrix.elements;
      if(!(e[0]===1&&e[4]===1&&!e[1]&&!e[3]&&!e[6]&&!e[7])) uv=t.matrix.clone();
      key+='|'+tx.join('+')+[t.source.uuid,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.colorSpace,t.anisotropy,t.flipY,t.channel,t.format,t.type].join(','); }
    else if(tx.length) key+='|'+tx.map(k=>k+m[k].uuid).join(',')+','+[m.bumpScale,m.normalScale&&m.normalScale.x,m.normalScale&&m.normalScale.y,m.aoMapIntensity,m.lightMapIntensity].join(',');
    return {key,uv,tex:tx.length>0,sort:m.transparent}; }
  const looks=new Map(); const lookOf=m=>{ let l=looks.get(m); if(l===undefined) looks.set(m,l=look(m)); return l; };

  const HEAD=`attribute vec2 bi;\nuniform sampler2D uBM;\nvec4 bRow(int k){ int i=int(bi.y+.5)*3+k; return texelFetch(uBM,ivec2(i%${MW},i/${MW}),0); }\n`,
    POS=`vec4 bP=vec4(position,1.); vec3 transformed=vec3(dot(bRow(0),bP),dot(bRow(1),bP),dot(bRow(2),bP));\n#ifdef USE_ALPHAHASH\nvPosition=vec3(position);\n#endif`,
    NOR=`vec3 bA=bRow(0).xyz, bB=bRow(1).xyz, bC=bRow(2).xyz; vec3 objectNormal=vec3(dot(cross(bB,bC),normal),dot(cross(bC,bA),normal),dot(cross(bA,bB),normal));`;
  const dress=cut=>function(sh){ Object.assign(sh.uniforms,U);
    sh.vertexShader='flat out vec4 vB0;\nflat out vec4 vB1;\nflat out float vB2;\n'+(cut?'out float vBC;\n':'')+'uniform sampler2D uBP;\n'+HEAD+sh.vertexShader.replace('#include <beginnormal_vertex>',NOR)
      .replace('#include <begin_vertex>',POS+`\n{ int i=int(bi.x+.5)*4; ivec2 q=ivec2(i%${PW},i/${PW}); vB0=texelFetch(uBP,q,0); vB1=texelFetch(uBP,q+ivec2(1,0),0); vB2=texelFetch(uBP,q+ivec2(2,0),0).x;${cut?' vec4 pl=texelFetch(uBP,q+ivec2(3,0),0); vBC=dot(transformed,pl.xyz)+pl.w;':''} }`);
    sh.fragmentShader='flat in vec4 vB0;\nflat in vec4 vB1;\nflat in float vB2;\n'+(cut?'in float vBC;\n':'')+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );',(cut?'if(vBC<0.) discard;\n':'')+'vec4 diffuseColor = vec4( vB0.rgb, vB2 );')
      .replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = vB1.rgb;')
      .replace('#include <roughnessmap_fragment>',THREE.ShaderChunk.roughnessmap_fragment.replace('float roughnessFactor = roughness;','float roughnessFactor = vB0.a;'))
      .replace('#include <metalnessmap_fragment>',THREE.ShaderChunk.metalnessmap_fragment.replace('float metalnessFactor = metalness;','float metalnessFactor = vB1.a;')); };
  const dressA=dress(false), dressC=dress(true);
  const depthOf=()=>{ const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}); d.onBeforeCompile=sh=>{ sh.uniforms.uBM=U.uBM; sh.vertexShader=HEAD+sh.vertexShader.replace('#include <begin_vertex>',POS); }; d.customProgramCacheKey=()=>'hk-batch-depth'; return d; };
  const depthMat=depthOf(), depthFor=new Map();   // leaves cast a shadow of their own shape, so each needs its picture
  const worn=new Map();
  function wear(key,m,uv){ let c=worn.get(key); if(c) return c; c=m.clone(); { const cut=planed(m); c.clippingPlanes=null; c.onBeforeCompile=cut?dressC:dressA; c.customProgramCacheKey=cut?()=>'hk-batch-cut':()=>'hk-batch'; }
    if(m.map&&TEX.every(k=>!m[k]||m[k]===m.map)&&!m.bumpMap&&!m.normalMap){ const t=m.map.clone(); t.repeat.set(1,1); t.offset.set(0,0); t.center.set(0,0); t.rotation=0; t.matrixAutoUpdate=true; t.updateMatrix(); for(const k of TEX) if(m[k]===m.map) c[k]=t; }
    if(m.map&&c.map!==m.map) clones.push({t:c.map,src:m.map.source,v:m.map.source.version});
    c.userData={}; if(c.alphaTest>0&&c.map){ const d=depthOf(); d.map=c.map; d.alphaTest=c.alphaTest; depthFor.set(c,d); }
    worn.set(key,c); return c; }

  // --- materials: four texels each (colour+roughness, glow+metalness, opacity, the plane that cuts it)
  function matRow(m){ let r=matAt.get(m); if(!r){ r={m,i:mats.length,users:[],still:null,row:0,uv0:(lookOf(m)||{}).uv||null,tr:m.transparent,cut:planed(m),map:m.map||null,uv:m.map?[m.map.offset.x,m.map.offset.y,m.map.repeat.x,m.map.repeat.y,m.map.rotation]:null}; mats.push(r); matAt.set(m,r); } return r; }
  function putMat(r){ const m=r.m, d=P.image.data, k=r.i*16, e=m.emissive, g=e?(m.emissiveIntensity??1):0; let ch=false;
    const set=(j,v)=>{ v=Math.fround(v||0); if(d[k+j]!==v){ d[k+j]=v; ch=true; } };
    set(0,m.color.r); set(1,m.color.g); set(2,m.color.b); set(3,m.roughness??1); set(4,e?e.r*g:0); set(5,e?e.g*g:0); set(6,e?e.b*g:0); set(7,m.metalness??0); set(8,m.opacity); if(r.cut&&planed(m)){ const q=m.clippingPlanes[0]; set(12,q.normal.x); set(13,q.normal.y); set(14,q.normal.z); set(15,q.constant); } return ch; }
  const strayed=r=>{ const m=r.m, t=m.map||null, u=r.uv; return m.transparent!==r.tr||!m.visible||t!==r.map||planed(m)!==r.cut||!!(u&&(t.offset.x!==u[0]||t.offset.y!==u[1]||t.repeat.x!==u[2]||t.repeat.y!==u[3]||t.rotation!==u[4])); };

  // --- putting geometries together. parts: {g, mat, uv, row, from, n}; from and n pick out one side of a box that wears several materials
  const span=p=>p.n??(p.g.index?p.g.index.count:p.g.attributes.position.count);
  function weld(parts,tex,all){ let nv=0, ni=0; for(const p of parts){ nv+=p.g.attributes.position.count; ni+=span(p); }
    const pos=new Float32Array(nv*3), nor=new Float32Array(nv*3), uv=tex||all?new Float32Array(nv*2):null, bi=POCKET&&rows<65536?new Uint16Array(nv*2):new Float32Array(nv*2), idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni), v=new THREE.Vector3(); let vo=0, io=0;
    for(const p of parts){ const {g,mat,uv:mx,row}=p, from=p.from||0, c=span(p), A=g.attributes, n=A.position.count;
      const take=(a,out,s)=>{ if(a.isInterleavedBufferAttribute||a.normalized||!(a.array instanceof Float32Array)){ for(let i=0;i<n;i++){ out[(vo+i)*s]=a.getX(i); out[(vo+i)*s+1]=a.getY(i); if(s>2) out[(vo+i)*s+2]=a.getZ(i); } } else out.set(a.array.subarray(0,n*s),vo*s); };
      take(A.position,pos,3); take(A.normal,nor,3);
      if(uv&&A.uv){ take(A.uv,uv,2); if(mx) for(let i=vo;i<vo+n;i++){ v.set(uv[i*2],uv[i*2+1],1).applyMatrix3(mx); uv[i*2]=v.x; uv[i*2+1]=v.y; } }
      for(let i=vo;i<vo+n;i++){ bi[i*2]=mat; bi[i*2+1]=row; }
      if(g.index){ const a=g.index.array; for(let i=0;i<c;i++) idx[io+i]=a[from+i]+vo; } else for(let i=0;i<c;i++) idx[io+i]=from+i+vo; io+=c;
      vo+=n; }
    let nq=null; if(POCKET){ nq=new Int8Array(nv*4); for(let i=0;i<nv;i++) for(let j=0;j<3;j++) nq[i*4+j]=Math.round(Math.max(-1,Math.min(1,nor[i*3+j]))*127); }   // a third of the room, on a phone
    const o=new THREE.BufferGeometry(); o.setAttribute('position',new THREE.BufferAttribute(pos,3)); o.setAttribute('normal',nq?new THREE.BufferAttribute(nq,4,true):new THREE.BufferAttribute(nor,3)); if(tex) o.setAttribute('uv',new THREE.BufferAttribute(uv,2)); else o.userData.uv=uv; /* a plain thing may be given a picture later, see part() */ o.setAttribute('bi',new THREE.BufferAttribute(bi,2)); o.setIndex(new THREE.BufferAttribute(idx,1)); return o; }
  function mesh(geo,mat,o){ const b=new THREE.Mesh(geo,mat); b.castShadow=o.cast; b.receiveShadow=o.recv; b.renderOrder=o.ro; b.layers.mask=o.mask; b.matrixAutoUpdate=false; b.customDepthMaterial=depthFor.get(mat)||depthMat; b.raycast=()=>{}; b.name='batch'; scene.add(b); return b; }
  const sized=g=>{ if(!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; };
  // a 14 m square of the ground; big things (walls, roofs) go together whatever square they are in
  const _c=new THREE.Vector3(), _s=new THREE.Vector3();
  const square=bb=>{ bb.getCenter(_c); bb.getSize(_s); return Math.max(_s.x,_s.z)>18?'L':Math.floor(_c.x/14)+','+Math.floor(_c.z/14); };
  const fit=o=>{ const g=o.geometry, A=g.attributes; return !(!A.position||!A.normal||g.drawRange.start!==0||g.drawRange.count!==Infinity||(g.morphAttributes&&Object.keys(g.morphAttributes).length)||o.customDepthMaterial||o.isSkinnedMesh); };

  // small groups stay whole; big ones are divided by place, so what is behind you can be skipped
  function divide(by,size,list){ const out=[]; for(const b of by.values()){ let n=0; for(const x of b[list]) n+=size(x); if(n<SPLIT){ out.push(b); continue; }
      const sq=new Map(); for(const x of b[list]){ const q=sq.get(x.sq); if(q) q.push(x); else sq.set(x.sq,[x]); }
      const rest=[]; for(const [k,l] of sq){ if(l.length<2||k==='L') rest.push(...l); else out.push({...b,[list]:l}); } if(rest.length) out.push({...b,[list]:rest}); } return out; }
  // a phone lets go of its own copy of what never moves once the card has it, and asks for it back in the one case it is wanted again (part)
  const gl=renderer.getContext(), lend=g=>{ if(POCKET) for(const k in g.attributes) g.attributes[k].onUpload(function(){ if(!this.array.length) return; this.lent=[gl.getParameter(gl.ARRAY_BUFFER_BINDING),this.array.length]; this.array=new this.array.constructor(0); }); };
  const whole=a=>{ if(!a.lent) return a.array; const o=new a.array.constructor(a.lent[1]); gl.bindBuffer(gl.COPY_READ_BUFFER,a.lent[0]); gl.getBufferSubData(gl.COPY_READ_BUFFER,0,o); gl.bindBuffer(gl.COPY_READ_BUFFER,null); return o; };
  const tris=g=>(g.index?g.index.count:g.attributes.position.count)/3;
  // see-through batches: each piece's stretch of the index, laid out again from far to near when the eye has moved
  const sorted=[], eye=new THREE.Vector3();
  function sortable(b,parts,at){ let o=0; const seg=parts.map((p,i)=>{ const n=span(p), s={o,n,at:at[i],d:0}; o+=n; return s; });
    sorted.push({b,seg,src:b.geometry.index.array.slice(),x:1e9,y:0,z:0}); }
  function resort(cam){ if(cam!==camera) return; eye.setFromMatrixPosition(cam.matrixWorld);
    for(const s of sorted){ if(!s.b.visible) continue; const mv=Math.hypot(eye.x-s.x,eye.y-s.y,eye.z-s.z), c=s.b.geometry.boundingSphere, far=eye.distanceTo(c.center)-c.radius; if(mv<Math.max(.3,far*.05)&&!s.stir) continue;
      s.stir=false; s.x=eye.x; s.y=eye.y; s.z=eye.z; let was=null, same=true; for(const g of s.seg){ g.d=(g.at.x-eye.x)**2+(g.at.y-eye.y)**2+(g.at.z-eye.z)**2; if(was!==null&&g.d>was) same=false; was=g.d; } if(same) continue;
      s.seg.sort((a,b)=>b.d-a.d); const A=s.b.geometry.index.array; let k=0; for(const g of s.seg){ A.set(s.src.subarray(g.o,g.o+g.n),k); k+=g.n; } s.b.geometry.index.needsUpdate=true; } }

  // meshes baked to world space: {g, m, cast, recv, ro, mask}; returns those it cannot take
  async function fixed(list){ const by=new Map(), left=[];
    for(const e of list){ const l=lookOf(e.m); if(!l||(l.tex&&!e.g.attributes.uv)){ left.push(e); continue; }
      const k=[l.key,+e.cast,+e.recv,e.ro,e.mask].join('#'); let b=by.get(k); if(!b) by.set(k,b={l,e,parts:[]}); const r=matRow(e.m); if(!r.row) r.row=rows++; b.parts.push({g:e.g,r,mat:r.i,uv:lookOf(e.m).uv,row:r.row,sq:square(sized(e.g))}); }
    list.length=0;   // each copy goes as soon as it is in its batch
    for(const {l,e,parts} of divide(by,x=>tris(x.g),'parts')){ const geo=weld(parts,l.tex,true); geo.computeBoundingSphere(); geo.computeBoundingBox(); lend(geo); const b=mesh(geo,wear(l.key,e.m,l.uv),e); for(const p of parts) (p.r.still=p.r.still||new Set()).add(b); if(l.sort) sortable(b,parts,parts.map(p=>p.g.boundingBox.getCenter(new THREE.Vector3()))); for(const p of parts) p.g=null; if(POCKET) await __part(.75); }
    fill(); return left; }

  // a material of things that never move has changed its picture (a scroll that arrived late, say): cut them out of their batches, to be drawn by themselves
  function part(r){ const d=M.image.data; for(let i=0;i<12;i++) d[r.row*12+i]=0; M.needsUpdate=true;
    for(const b of r.still){ const g=b.geometry, bi=whole(g.attributes.bi), I=g.index.array, at=new Map(), from=[], idx=[]; for(let i=0;i<I.length;i++){ const v=I[i]; if(bi[v*2]!==r.i) continue; let k=at.get(v); if(k===undefined){ at.set(v,k=from.length); from.push(v); } idx.push(k); }
      const o=new THREE.BufferGeometry(), back=r.uv0?r.uv0.clone().invert():null; for(const [n,s] of [['position',3],['normal',3],['uv',2]]){ const a=g.attributes[n]?whole(g.attributes[n]):g.userData[n]; if(!a) continue; const q=new Float32Array(from.length*s), at8=a instanceof Int8Array, w=at8?4:s, by=at8?1/127:1; from.forEach((v,i)=>{ for(let j=0;j<s;j++) q[i*s+j]=a[v*w+j]*by; }); o.setAttribute(n,new THREE.BufferAttribute(q,s)); }
      if(back&&o.attributes.uv) o.attributes.uv.applyMatrix3(back); o.setIndex(idx); const m=new THREE.Mesh(o,r.m); m.castShadow=b.castShadow; m.receiveShadow=b.receiveShadow; m.renderOrder=b.renderOrder; m.layers.mask=b.layers.mask; m.matrixAutoUpdate=false; m.name='batch'; m.raycast=()=>{}; scene.add(m); }
    r.still=null; }

  // meshes that stay in the scene graph and may move, hide or change
  function node(o){ let i=nodeAt.get(o); if(i!==undefined) return i; const p=o.parent, pi=p&&p!==scene?node(p):-1; i=nodes.length; nodes.push({o,par:p,pi,on:true}); nodeAt.set(o,i); return i; }
  function live(list){ const was=ents.length, by=new Map(), corner=new Map(), bb=new THREE.Box3();
    for(const o of list){ if(!fit(o)||!o.layers.mask||o.matrixWorld.determinant()<=0) continue; const many=Array.isArray(o.material), sides=many?o.geometry.groups.map(q=>({m:o.material[q.materialIndex],from:q.start,n:q.count})).filter(q=>q.m):[{m:o.material}];
      if(!sides.length||sides.some(q=>{ const l=lookOf(q.m); return !l||(l.tex&&!o.geometry.attributes.uv); })) continue;
      let top=o; while(top.parent&&top.parent!==scene) top=top.parent; if(top.parent!==scene) continue;
      let sq=corner.get(top); if(sq===undefined){ bb.setFromObject(top); corner.set(top,sq=bb.isEmpty()?'L':square(bb)); }
      const kin=many?[]:null; for(const q of sides){ const l=lookOf(q.m), k=[l.key,+o.castShadow,+o.receiveShadow,o.renderOrder,o.layers.mask].join('#'); let b=by.get(k); if(!b) by.set(k,b={l,o,m:q.m,list:[]}); b.list.push({o,sq,kin,...q}); } }
    for(const {l,o:f,m:fm,list:L} of divide(by,x=>x.n?x.n/3:tris(x.o.geometry),'list')){ if(L.length<2&&!L[0].kin) continue; const parts=[], b={ents:[],sphere:new THREE.Sphere(),mesh:null,dirty:true};
      for(const {o,m,kin,from,n} of L){ const g=o.geometry, r=matRow(m); if(!g.boundingSphere) g.computeBoundingSphere(); const c=g.boundingSphere.center;
        const e={o,n:node(o),row:rows++,g,gv:g.attributes.position.version,mr:r,b,out:false,on:false,mask:o.layers.mask,x:c.x,y:c.y,z:c.z,r:g.boundingSphere.radius,at:new THREE.Vector3(),wear:o.material,kin}; if(kin) kin.push(e); r.users.push(e); ents.push(e); b.ents.push(e);
        parts.push({g,mat:r.i,uv:lookOf(m).uv,row:e.row,from,n}); }
      const geo=weld(parts,l.tex); geo.boundingSphere=b.sphere; geo.boundingBox=b.box=new THREE.Box3();
      b.mesh=mesh(geo,wear(l.key,fm,l.uv),{cast:f.castShadow,recv:f.receiveShadow,ro:f.renderOrder,mask:f.layers.mask}); if(l.sort){ sortable(b.mesh,parts,b.ents.map(e=>e.at)); b.sort=sorted[sorted.length-1]; } batches.push(b); }
    for(let i=was;i<ents.length;i++) ents[i].o.layers.mask=HID;   // only the new ones: whoever has left a batch is drawn on its own
    fill(); }
  function fill(){ P=grow(P,PW,mats.length*4); M=grow(M,MW,rows*3); U.uBP.value=P; U.uBM.value=M; const d=M.image.data; d[0]=d[5]=d[10]=1; for(const r of mats){ if(r.still){ const k=r.row*12; d[k]=d[k+5]=d[k+10]=1; } putMat(r); } P.needsUpdate=true; M.needsUpdate=true; }
  function leave(e){ if(e.out) return; e.out=true; if(e.o.layers.mask===HID) e.o.layers.mask=e.mask; const d=M.image.data, k=e.row*12; for(let i=0;i<12;i++) d[k+i]=0; M.needsUpdate=true; e.b.dirty=true; e.on=false; if(e.kin) for(const k of e.kin) leave(k); }

  // before every render, once the scene's matrices are up to date: copy what moved, hid or changed colour
  function sync(_r,_s,cam){ if(!mats.length) return;
    const fr=renderer.info.render.frame; let mc=false;
    if(fr!==lastFrame){ lastFrame=fr;
      // colours that have changed before are looked at every frame, the other thousands an eighth at a time
      turn=(turn+1)&7; for(const r of mats){ if(!r.hot&&(r.i&7)!==turn) continue; if(putMat(r)) mc=r.hot=true; if((r.users.length||r.still)&&strayed(r)){ for(const e of r.users) leave(e); r.users.length=0; if(r.still) part(r); } }
      for(const c of clones) if(c.v!==c.src.version){ c.v=c.src.version; c.t.version++; }   /* not needsUpdate: that would mark the shared picture as changed again */
      if(mc) P.needsUpdate=true; hidePuffs(); }
    for(const n of nodes){ const o=n.o;
      if(o.parent===n.par) n.on=o.visible&&(n.par===scene||(n.pi>=0&&nodes[n.pi].on));
      else { let q=o; n.on=true; while(q&&q!==scene){ if(!q.visible){ n.on=false; break; } q=q.parent; } if(!q) n.on=false; } }
    const d=M.image.data; let ch=false;
    for(const e of ents){ if(e.out) continue; const o=e.o;
      if(o.material!==e.wear||o.geometry!==e.g||e.g.attributes.position.version!==e.gv||o.layers.mask!==HID){ leave(e); ch=true; continue; }
      const k=e.row*12, on=nodes[e.n].on;
      if(!on){ if(e.on){ for(let i=0;i<12;i++) d[k+i]=0; e.on=false; e.b.dirty=true; ch=true; } continue; }
      const w=o.matrixWorld.elements; let mv=!e.on;
      for(let i=0;i<3;i++) for(let j=0;j<4;j++){ const v=Math.fround(w[j*4+i]), q=k+i*4+j; if(d[q]!==v){ d[q]=v; mv=true; } }
      if(mv){ e.on=true; e.b.dirty=true; ch=true; } }
    if(ch) M.needsUpdate=true;
    for(const b of batches){ if(!b.dirty) continue; b.dirty=false; let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
      for(const e of b.ents){ if(!e.on) continue; const k=e.row*12, a=d, x=a[k]*e.x+a[k+1]*e.y+a[k+2]*e.z+a[k+3], y=a[k+4]*e.x+a[k+5]*e.y+a[k+6]*e.z+a[k+7], z=a[k+8]*e.x+a[k+9]*e.y+a[k+10]*e.z+a[k+11]; e.at.set(x,y,z);
        const s=Math.sqrt(Math.max(a[k]*a[k]+a[k+4]*a[k+4]+a[k+8]*a[k+8],a[k+1]*a[k+1]+a[k+5]*a[k+5]+a[k+9]*a[k+9],a[k+2]*a[k+2]+a[k+6]*a[k+6]+a[k+10]*a[k+10]))*e.r;
        if(x-s<x0) x0=x-s; if(y-s<y0) y0=y-s; if(z-s<z0) z0=z-s; if(x+s>x1) x1=x+s; if(y+s>y1) y1=y+s; if(z+s>z1) z1=z+s; }
      if(b.sort) b.sort.stir=true; b.mesh.visible=x1>=x0; if(b.mesh.visible){ b.sphere.center.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); b.sphere.radius=Math.hypot(x1-x0,y1-y0,z1-z0)/2; b.box.min.set(x0,y0,z0); b.box.max.set(x1,y1,z1); } }
    resort(cam); }

  // steam, smoke and sparks that are faded right out: not drawn until they show again
  const puffs=[]; function puff(){ scene.traverse(o=>{ if((o.isSprite||o.isPoints)&&o.material.transparent&&!o.material.depthWrite&&!puffs.some(p=>p.o===o)) puffs.push({o,mask:o.layers.mask}); }); }
  const hidePuffs=()=>{ for(const p of puffs){ const off=p.o.material.opacity<=0&&!p.o.material.depthWrite, h=p.o.layers.mask===0; if(off!==h){ if(off) p.mask=p.o.layers.mask; p.o.layers.mask=off?0:p.mask; } } };

  // a copy of a batched mesh is an ordinary mesh again
  const copy0=THREE.Object3D.prototype.copy, maskOf=new WeakMap();
  THREE.Object3D.prototype.copy=function(src,rec){ copy0.call(this,src,rec); if(this.layers.mask===HID) this.layers.mask=maskOf.get(src)||1; return this; };
  const live0=live; const liveAll=l=>{ const n=ents.length; live0(l); for(let i=n;i<ents.length;i++) maskOf.set(ents[i].o,ents[i].mask); };
  scene.onBeforeRender=sync;
  return {LAYER,look:lookOf,puff,fixed,live:liveAll,stat:()=>({materials:mats.length,moving:ents.length,left:ents.filter(e=>e.out).length,batches:batches.length})}; })();
ray.layers.enable(BATCH.LAYER);
// {% endraw %}
