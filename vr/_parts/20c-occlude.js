// {% raw %}
/* ================= 看不到的不畫：牆後面、關著的門後面的東西 =================
   The house is a string of walled rooms and courts, but the graphics card was handed everything in the direction you look,
   rooms behind three walls included. Here the card itself is asked what can be seen: once the solid things of a frame are
   drawn, a plain box round each group of things is tried against them (nothing is painted), and the answer comes back a
   frame or two later. A group whose box is wholly hidden is left out until its box shows again.
   - Groups: every batch (19y) by itself; other meshes by the figure or animal they belong to, or by 3 m square.
   - The boxes are a little larger than the things, more so when far away, so a thing is back before you can see it is gone.
     What just came into view is drawn until it is known to be hidden, and so is what reaches past the edge of the picture
     while you turn.
   - Shadows, the small map and reflections are not touched: only the picture seen by `camera` in 'walk' leaves things out.
   - A mesh with frustumCulled=false is always drawn; one whose shader moves it needs an honest boundingSphere.
   OCC.on=false in the console turns it off (window.__OCC). A thing made after the door has opened is simply always drawn. */
const OCC=(()=>{
  const gl=renderer.getContext(), O={on:true,sort:true,items:[],asked:0,hidden:0,start}; window.__OCC=O;
  const V=THREE.Vector3, eye=new V(), was=new V(), dir=new V(), dir0=new V(), VP=new THREE.Matrix4(), fr=new THREE.Frustum(), bs=new THREE.Sphere(), bb=new THREE.Box3(), pt=new V();
  let live=false, main=null, turning=true, still=false, frame=0, next=0, prog=null, vao=null, loc=null;

  // the frustum that sorts the main picture is the first one used in it; the sun's own, for the shadows, comes later
  const F=THREE.Frustum.prototype, see=F.intersectsObject, seeS=F.intersectsSprite;
  const left=(f,o)=>{ if(!live) return false; if(!main) main=f; const it=f===main&&o.__occ; return !!it&&it.skip; };
  F.intersectsObject=function(o){ return !left(this,o)&&see.call(this,o); };
  F.intersectsSprite=function(o){ return !left(this,o)&&seeS.call(this,o); };

  // where a group is now; false if none of it is showing
  function shown(o){ if(!o.layers.test(camera.layers)) return false; for(let p=o;p;p=p.parent) if(!p.visible) return false; return true; }
  function measure(it){ const B=it.box.makeEmpty();
    for(const o of it.list){ if(!shown(o)) continue; const g=o.geometry;
      if(o.name==='batch'){ if(g.boundingBox&&!g.boundingBox.isEmpty()) B.union(g.boundingBox); continue; }
      if(o.boundingSphere) bs.copy(o.boundingSphere); else if(o.isSprite){ bs.center.set(0,0,0); bs.radius=.75; } else { if(!g.boundingSphere) g.computeBoundingSphere(); bs.copy(g.boundingSphere); }
      if(!(bs.radius>=0)) continue; bs.applyMatrix4(o.matrixWorld); bs.getBoundingBox(bb); B.union(bb); }
    if(B.isEmpty()) return false; B.expandByScalar(.35+Math.min(.8,B.distanceToPoint(eye)*.04)); return true; }

  function start(){ if(!gl.createQuery||prog) return;
    const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); return x; };
    prog=gl.createProgram();
    gl.attachShader(prog,sh(gl.VERTEX_SHADER,`#version 300 es
      uniform mat4 vp; uniform vec3 a,b;
      void main(){ int k=1<<gl_VertexID; gl_Position=vp*vec4(mix(a,b,vec3((0x287a&k)!=0,(0x02af&k)!=0,(0x31e3&k)!=0)),1.); }`));
    gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`#version 300 es
      precision lowp float; out vec4 c; void main(){ c=vec4(1.); }`));
    gl.linkProgram(prog); if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){ console.warn('occlude',gl.getProgramInfoLog(prog)); prog=null; return; }
    loc={vp:gl.getUniformLocation(prog,'vp'),a:gl.getUniformLocation(prog,'a'),b:gl.getUniformLocation(prog,'b')}; vao=gl.createVertexArray();
    const by=new Map(), add=(k,o)=>{ let it=by.get(k); if(!it){ by.set(k,it={list:[],box:new THREE.Box3(),q:null,wait:0,due:by.size%10,miss:0,hid:false,part:false,skip:false}); O.items.push(it); } it.list.push(o); o.__occ=it; };
    scene.updateMatrixWorld();
    scene.traverse(o=>{ if(!(o.isMesh||o.isSprite||o.isPoints||o.isLine)||!o.frustumCulled||o.renderOrder<0||o.layers.mask===1<<BATCH.LAYER) return;
      if(o.name==='batch') return add(o,o);
      let top=o; while(top.parent&&top.parent!==scene) top=top.parent; if(!top.parent) return;   // not in the scene
      const c=o.getWorldPosition(pt), own=o!==top&&(ZL_DYN.includes(top)||NPC_DYN.includes(top)||!!top.userData.parts);
      if(!own&&!o.isInstancedMesh&&!o.isSprite){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s=o.geometry.boundingSphere; if(!(s.radius>=0)) return; if(s.radius>6) return add(o,o); c.copy(s.center).applyMatrix4(o.matrixWorld); }
      if(o.isInstancedMesh) return add(o,o);
      add(own?top:Math.floor(c.x/3)+','+Math.floor(c.z/3)+(ZL_DYN.includes(top)?'m':''),o); });
    // stands between the solid things and the see-through ones (glass must not count as a wall)
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));
    const s=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,colorWrite:false})); s.name='occ'; s.frustumCulled=false; s.renderOrder=-1e9; s.raycast=()=>{}; s.onBeforeRender=()=>{ if(live) ask(); }; scene.add(s);
    // near things first, in rings round you, so that what they cover is never coloured in; within a ring by material, as three.js does
    const ring=o=>o.__occ?o.__occ.ring|0:2;
    renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(live&&O.sort?ring(a.object)-ring(b.object):0)||a.material.id-b.material.id||a.z-b.z||a.id-b.id);
    // a figure or a set that is put away needs no matrices until it is brought out (three.js works them out again in the frame it shows)
    scene.updateMatrixWorld=function(force){ if(this.matrixWorldNeedsUpdate||force){ THREE.Object3D.prototype.updateMatrixWorld.call(this,force); return; } const C=this.children; for(let i=0,n=C.length;i<n;i++) if(C[i].visible&&C[i].matrixWorldAutoUpdate) C[i].updateMatrixWorld(false); };
    // of the ten thousand things in the scene only a few move in a frame: one that is where it was keeps its matrices (three.js would work out every one again)
    { const P=THREE.Object3D.prototype, make=P.updateMatrix;
      P.updateMatrix=function(){ const p=this.position,q=this.quaternion,s=this.scale,c=this.__at;
        if(!c) this.__at={x:p.x,y:p.y,z:p.z,a:q._x,b:q._y,c:q._z,d:q._w,i:s.x,j:s.y,k:s.z,up:this.parent};
        else if(c.x===p.x&&c.y===p.y&&c.z===p.z&&c.a===q._x&&c.b===q._y&&c.c===q._z&&c.d===q._w&&c.i===s.x&&c.j===s.y&&c.k===s.z&&c.up===this.parent) return;
        else { c.x=p.x; c.y=p.y; c.z=p.z; c.a=q._x; c.b=q._y; c.c=q._z; c.d=q._w; c.i=s.x; c.j=s.y; c.k=s.z; c.up=this.parent; }
        make.call(this); }; }
    const before=scene.onBeforeRender, after=scene.onAfterRender;
    scene.onBeforeRender=function(r,sc,cam,rt){ before.call(this,r,sc,cam,rt); main=null; live=O.on&&cam===camera&&(!rt||rt===OUT.rt)&&VIEW.mode==='walk'; if(live) judge(); };
    scene.onAfterRender=function(...a){ live=false; after.apply(this,a); }; }

  // before the frame is sorted: read the answers that have come, and settle what to leave out
  function judge(){ frame++; O.hidden=0; eye.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(dir);
    const step=eye.distanceToSquared(was), jump=step>.6; still=step<1e-6; turning=dir.dot(dir0)<.99999; was.copy(eye); dir0.copy(dir);
    VP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); fr.setFromProjectionMatrix(VP);
    for(const it of O.items){
      if(it.wait){ if(gl.getQueryParameter(it.q,gl.QUERY_RESULT_AVAILABLE)){ const seen=gl.getQueryParameter(it.q,gl.QUERY_RESULT); it.wait=0;
          if(it.void) it.void=false; else if(seen){ it.hid=false; it.miss=0; it.due=frame+8+(frame+it.list.length)%5; } else { if(++it.miss>1) it.hid=true; it.due=frame+(it.miss<2?0:still?8:0); } }
        else if(++it.wait>90){ gl.deleteQuery(it.q); it.q=null; it.wait=0; it.hid=false; it.miss=0; } }
      if(jump){ it.hid=false; it.miss=0; it.due=frame; if(it.wait) it.void=true; }   // carried somewhere else: begin again
      if(it.hid){ if(!fr.intersectsBox(it.box)){ it.hid=false; it.miss=0; } }
      { const d=it.box.isEmpty()?9:it.box.distanceToPoint(eye); it.ring=d<1.5?0:d<4?1:d<8?2:d<14?3:d<24?4:d<40?5:6; }
      it.skip=it.hid&&!(turning&&it.part)||POCKET&&tiny(it); if(it.skip) O.hidden++; } }

  // a phone leaves out what is small for its distance: a cup across the court, the plants and furniture two courts away
  function tiny(it){ if(it.ring<3||it.box.isEmpty()) return false; const d=it.box.distanceToPoint(eye); if(!ME.fly&&d>16&&it.box.max.y<4.2) return true; return it.box.getSize(pt).length()-1<d*(d>26?.35:.06); }

  function inside(B){ for(let i=0;i<8;i++){ pt.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z); if(!fr.containsPoint(pt)) return false; } return true; }
  function ask(){ const S=renderer.state; let open=false; O.asked=0;
    const n=O.items.length; for(let k=0;k<n&&O.asked<(still?100:220);k++){ next=(next+1)%n; const it=O.items[next]; if(it.wait||it.due>frame) continue;   // a limit to each frame, taking turns
      if(!measure(it)||!fr.intersectsBox(it.box)){ it.hid=false; it.miss=0; it.due=frame+4; continue; }
      if(it.box.distanceToPoint(eye)<.2){ it.hid=false; it.miss=0; it.due=frame+6; continue; }   // you are in it
      if(!open){ open=true; S.buffers.color.setMask(false); S.buffers.depth.setMask(false); S.buffers.depth.setTest(true); S.buffers.depth.setFunc(THREE.LessEqualDepth); S.disable(gl.CULL_FACE); S.disable(gl.POLYGON_OFFSET_FILL); S.useProgram(prog); O.vao0=gl.getParameter(gl.VERTEX_ARRAY_BINDING); gl.bindVertexArray(vao); gl.uniformMatrix4fv(loc.vp,false,VP.elements); }
      it.part=!inside(it.box); const {min:a,max:b}=it.box; gl.uniform3f(loc.a,a.x,a.y,a.z); gl.uniform3f(loc.b,b.x,b.y,b.z);
      if(!it.q) it.q=gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE,it.q); gl.drawArrays(gl.TRIANGLE_STRIP,0,14); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); it.wait=1; O.asked++; }
    if(open){ gl.bindVertexArray(O.vao0); S.buffers.color.setMask(true); S.buffers.depth.setMask(true); S.useProgram(null); } }
  return O; })();
// {% endraw %}
