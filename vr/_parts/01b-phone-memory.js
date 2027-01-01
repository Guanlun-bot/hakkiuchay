// {% raw %}
/* ================= 手機的記憶體 =================
   A phone closes a page that takes too much, and opens it again from the start: whoever was coming in stands at the gate once more.
   So what the graphics card has got is not kept a second time here. Pictures drawn on a canvas go to the card a while after they are made
   and the canvas is emptied (COLD.pictures); shapes likewise once they are on the card (COLD.shapes). Nobody else needs to know: whoever
   draws on such a canvas, reads its size or copies from it, or reads the numbers of a shape, gets it back from the card first, and from
   then on it stays. Only on a phone; on a computer nothing here runs. */
const COLD=(()=>{ if(!POCKET) return {pictures(){},shapes(){},sweep(){},n:{}};
  const gl=renderer.getContext(), P=renderer.properties, CV=HTMLCanvasElement.prototype, native=k=>Object.getOwnPropertyDescriptor(CV,k), NW=native('width'), NH=native('height'), n={cold:0,back:0,shapes:0,shapesBack:0};
  const STYLE=['fillStyle','strokeStyle','lineWidth','lineCap','lineJoin','miterLimit','lineDashOffset','font','textAlign','textBaseline','direction','letterSpacing','globalAlpha','globalCompositeOperation','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','imageSmoothingEnabled','imageSmoothingQuality','filter'];
  const PEN=Object.getOwnPropertyNames(CanvasRenderingContext2D.prototype).filter(k=>k!=='constructor'&&typeof Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,k).value==='function');
  // a canvas forgets its pen when its size changes: the pen is put back as it was
  function resize(c,g,w,h){ const s=STYLE.map(k=>g[k]), m=g.getTransform(), d=g.getLineDash(); NW.set.call(c,w); NH.set.call(c,h); STYLE.forEach((k,i)=>{ if(s[i]!==undefined) g[k]=s[i]; }); g.setTransform(m); g.setLineDash(d); }
  function chill(c,x,handle,w,h){ const g=c.getContext('2d'); if(!g||c.isConnected) return; const W=c.width, H=c.height; c.__cold={g,W,H,w,h,handle,flip:x.flipY};
    resize(c,g,1,1); n.cold++;
    for(const k of PEN) g[k]=function(){ warm(c); return g[k].apply(g,arguments); };
    for(const k of ['toDataURL','toBlob']) c[k]=function(){ warm(c); return CV[k].apply(c,arguments); };
    const size=(k,v)=>Object.defineProperty(c,k,{configurable:true,get:()=>v,set(q){ open(c,false); c[k]=q; }}); size('width',W); size('height',H); }
  function open(c,fill){ const o=c.__cold; if(!o) return; c.__cold=null; c.__kept=true; for(const k of PEN) delete o.g[k]; delete c.toDataURL; delete c.toBlob; delete c.width; delete c.height; resize(c,o.g,o.W,o.H); if(!fill) return; n.back++;
    const px=new Uint8Array(o.w*o.h*4), was=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), pack=gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING), fb=gl.createFramebuffer(); if(pack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.handle,0); if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE) gl.readPixels(0,0,o.w,o.h,gl.RGBA,gl.UNSIGNED_BYTE,px);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,was); gl.deleteFramebuffer(fb); if(pack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pack);
    const im=new ImageData(o.w,o.h), row=o.w*4; for(let y=0;y<o.h;y++) im.data.set(px.subarray(y*row,(y+1)*row),(o.flip?o.h-1-y:y)*row);
    if(o.w===o.W&&o.h===o.H){ o.g.putImageData(im,0,0); return; } const t=document.createElement('canvas'); t.width=o.w; t.height=o.h; t.getContext('2d').putImageData(im,0,0); const g=o.g; g.save(); g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='copy'; g.filter='none'; g.shadowColor='transparent'; g.drawImage(t,0,0,o.W,o.H); g.restore(); }
  const warm=c=>open(c,true);
  // copying from a cold canvas, on the page or to the card
  for(const k of ['drawImage','createPattern']){ const f=CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k]=function(q){ if(q&&q.__cold) warm(q); return f.apply(this,arguments); }; }
  // three.js makes a picture smaller on an OffscreenCanvas of its own before handing it over (one canvas for all): when that is only the same picture again, nothing is drawn and nothing sent
  if(window.OffscreenCanvasRenderingContext2D){ const f=OffscreenCanvasRenderingContext2D.prototype.drawImage; OffscreenCanvasRenderingContext2D.prototype.drawImage=function(q){ const o=q&&q.__cold; this.canvas.__same=null; if(o){ if(gl.getParameter(gl.TEXTURE_BINDING_2D)===o.handle){ this.canvas.__same=o.handle; return; } warm(q); } return f.apply(this,arguments); }; }
  for(const k of ['texImage2D','texSubImage2D']){ const f=gl[k]; gl[k]=function(){ const q=arguments[arguments.length-1], o=q&&q.__cold; if(q&&q.__same&&gl.getParameter(gl.TEXTURE_BINDING_2D)===q.__same) return; if(o){ if(gl.getParameter(gl.TEXTURE_BINDING_2D)===o.handle) return; warm(q); }   // the same picture asked for again (a copy of the texture was made): it is there already
     return f.apply(gl,arguments); }; }

  // pictures seen on the last round too: by now whoever made them has finished with them
  let last=new Set();
  function pictures(all){ const now=new Set(), seen=new Set(); scene.traverse(o=>{ if(!o.material) return; for(const m of [].concat(o.material)){ if(!m||seen.has(m)) continue; seen.add(m); for(const k in m){ const x=m[k]; if(x&&x.isTexture&&!x.isRenderTargetTexture&&x.version>0&&x.image instanceof HTMLCanvasElement&&x.image.width>32&&!x.image.__cold&&!x.image.__kept) now.add(x); } } });
    const MAX=renderer.capabilities.maxTextureSize, by=new Map(); for(const x of now) if(all||last.has(x)){ const l=by.get(x.image); if(l) l.push(x); else by.set(x.image,[x]); }
    for(const [c,L] of by){ if(!all&&[...now].some(x=>x.image===c&&!L.includes(x))) continue; const W=c.width, H=c.height, k=Math.max(W,H)>MAX?MAX/Math.max(W,H):1;
      for(const x of L){ x.addEventListener('dispose',()=>{ if(c.__cold&&P.get(x).__webglTexture===c.__cold.handle) warm(c); }); renderer.initTexture(x); }
      const x=L[0], h=P.get(x).__webglTexture; if(h) chill(c,x,h,Math.floor(W*k),Math.floor(H*k)); }
    last=now; }

  // shapes: to be called before they have gone to the card. What can be picked keeps its numbers, for the finger is looked up in them all the time
  function shapes(){ const G=new Set(), keep=new Set(); scene.traverse(o=>{ if(o.geometry){ G.add(o.geometry); if(o.userData.type) keep.add(o.geometry); } });
    for(const g of G){ if(keep.has(g)) continue; const L=[...Object.values(g.attributes),g.index].filter(a=>a&&a.isBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage===THREE.StaticDrawUsage&&a.array&&a.array.byteLength>1500&&!Object.hasOwn(a,'onUploadCallback')); if(!L.length) continue;
      for(const a of L) a.onUpload(function(){ const A=this.array, index=A instanceof Uint16Array||A instanceof Uint32Array, b=gl.getParameter(this===g.index?gl.ELEMENT_ARRAY_BUFFER_BINDING:gl.ARRAY_BUFFER_BINDING); if(!b||Object.getOwnPropertyDescriptor(this,'array').get) return; const T=A.constructor, len=A.length, held=new WeakRef(A); n.shapes+=A.byteLength; void index;
        const put=v=>Object.defineProperty(this,'array',{configurable:true,enumerable:true,writable:true,value:v});
        // somebody may hold on to the numbers and go on writing in them: then it is those that are given back
        Object.defineProperty(this,'array',{configurable:true,enumerable:true,set:put,get:()=>{ let v=held.deref(); if(!v){ v=new T(len); gl.bindBuffer(gl.COPY_READ_BUFFER,b); gl.getBufferSubData(gl.COPY_READ_BUFFER,0,v); gl.bindBuffer(gl.COPY_READ_BUFFER,null); n.shapesBack+=v.byteLength; } put(v); return v; }}); });
      g.addEventListener('dispose',()=>{ for(const a of L) a.array; }); } }
  let i=0; window.__cool=k=>{ if(k==='merge') shapes(); if(++i%5===0||k==='writing'||k==='pictures'||k==='merge') pictures(k==='merge'); };
  /* Building leaves a great deal of rubbish behind, and Safari carries it out only when it has time, or when much is asked for at once. So after
     every fifth of a second of work something large is asked for (it is never written in, so it takes no room itself) and a moment is left for the sweeping. */
  const sweep=async(n=3)=>{ for(let i=0;i<n;i++){ new ArrayBuffer(96<<20); await new Promise(r=>setTimeout(r,30)); } };
  // only the work itself is counted, not the waiting; a thorough one now and then, as small ones leave behind what has been lying about longer
  let from=performance.now(), busy=0, since=0; window.__swept=()=>{ from=performance.now(); };
  window.__sweep=async()=>{ if(window.__entered) return; const d=performance.now()-from; busy+=d; since+=d; if(busy<200) return; const all=since>1500; busy=0; if(all) since=0; await sweep(all?9:3); };
  return {pictures,shapes,sweep,n}; })();
// {% endraw %}
