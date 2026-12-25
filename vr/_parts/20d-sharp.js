// {% raw %}
/* ================= 顯示卡吃力時：少畫一些點，再清楚地放大 =================
   When the card cannot keep up, the house is drawn on fewer points (FPS.k of the full number each way, 08-chat-map-gestures.js
   decides). The browser used to stretch that small picture over the window, which looked blurred. Here it is enlarged by the
   method of AMD's FSR 1: along each edge rather than across it, then sharpened a little; it takes the card a fraction of what is saved.
   With FPS.k at 1 nothing here is used: the house is drawn straight to the screen as before. The small picture is drawn with the
   screen's own shaders (isXRRenderTarget, see MIRROR in 12), so changing over makes no new ones.
   OUT.draw() draws a frame; it also asks the card how long the frame took (OUT.gpu, in ms; null where the browser will not say). */
const OUT=(()=>{
  const gl=renderer.getContext(), px=PX_SCALE, size=new THREE.Vector2(), O={rt:null,gpu:null,cpu:0,draw,sharp:true}; window.__OUT=O;
  let mid=null;
  const quad=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3))), flat=new THREE.Scene(), cam=new THREE.Camera(); quad.frustumCulled=false; flat.add(quad); flat.matrixWorldAutoUpdate=false;
  const pass=(u,fs)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:u,depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,
    vertexShader:'in vec3 position; void main(){ gl_Position=vec4(position,1.); }',fragmentShader:'precision highp float; precision highp sampler2D; out vec4 o;\n'+fs});
  // edges are found from the brightness of twelve neighbours, and the picture is stretched along them (EASU)
  const grow=pass({t:{value:null},from:{value:new THREE.Vector2()},to:{value:new THREE.Vector2()}},`
    uniform sampler2D t; uniform vec2 from,to;
    vec4 at(ivec2 p){ return texelFetch(t,clamp(p,ivec2(0),ivec2(from)-1),0); }
    float L(vec4 c){ return c.g+.5*(c.r+c.b); }
    void edge(inout vec2 dir,inout float len,float w,float a,float b,float c,float d,float e){
      float dx=d-b, m=max(abs(d-c),abs(c-b)), s=m>0.?clamp(abs(dx)/m,0.,1.):0.; dir.x+=dx*w; len+=s*s*w;
      float dy=e-a; m=max(abs(e-c),abs(c-a)); s=m>0.?clamp(abs(dy)/m,0.,1.):0.; dir.y+=dy*w; len+=s*s*w; }
    void tap(inout vec4 sum,inout float all,vec2 q,vec2 dir,vec2 len,float lob,float clp,vec4 c){
      vec2 v=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x)))*len; float d=min(dot(v,v),clp), x=.4*d-1., y=lob*d-1.; x*=x; y*=y; x=1.5625*x-.5625; float w=x*y; sum+=c*w; all+=w; }
    void main(){ vec2 p=gl_FragCoord.xy*from/to-.5, i=floor(p); p-=i; ivec2 k=ivec2(i);
      vec4 b=at(k+ivec2(0,-1)),c=at(k+ivec2(1,-1)),e=at(k+ivec2(-1,0)),f=at(k),g=at(k+ivec2(1,0)),h=at(k+ivec2(2,0)),
        m=at(k+ivec2(-1,1)),j=at(k+ivec2(0,1)),n=at(k+ivec2(1,1)),l=at(k+ivec2(2,1)),r=at(k+ivec2(0,2)),s=at(k+ivec2(1,2));
      float lf=L(f),lg=L(g),lj=L(j),ln=L(n); vec2 dir=vec2(0.); float len=0.;
      edge(dir,len,(1.-p.x)*(1.-p.y),L(b),L(e),lf,lg,lj); edge(dir,len,p.x*(1.-p.y),L(c),lf,lg,L(h),ln);
      edge(dir,len,(1.-p.x)*p.y,lf,L(m),lj,ln,L(r)); edge(dir,len,p.x*p.y,lg,lj,ln,L(l),L(s));
      float q=dot(dir,dir); if(q<1./32768.) dir=vec2(1.,0.); else dir*=inversesqrt(q);
      len=len*.5; len*=len; float st=1./max(abs(dir.x),abs(dir.y)), lob=.5-.29*len; vec2 l2=vec2(1.+(st-1.)*len,1.-.5*len);
      vec4 sum=vec4(0.); float all=0., clp=1./lob;
      tap(sum,all,vec2(0.,-1.)-p,dir,l2,lob,clp,b); tap(sum,all,vec2(1.,-1.)-p,dir,l2,lob,clp,c); tap(sum,all,vec2(-1.,0.)-p,dir,l2,lob,clp,e); tap(sum,all,-p,dir,l2,lob,clp,f);
      tap(sum,all,vec2(1.,0.)-p,dir,l2,lob,clp,g); tap(sum,all,vec2(2.,0.)-p,dir,l2,lob,clp,h); tap(sum,all,vec2(-1.,1.)-p,dir,l2,lob,clp,m); tap(sum,all,vec2(0.,1.)-p,dir,l2,lob,clp,j);
      tap(sum,all,vec2(1.,1.)-p,dir,l2,lob,clp,n); tap(sum,all,vec2(2.,1.)-p,dir,l2,lob,clp,l); tap(sum,all,vec2(0.,2.)-p,dir,l2,lob,clp,r); tap(sum,all,vec2(1.,2.)-p,dir,l2,lob,clp,s);
      o=clamp(sum/all,min(min(f,g),min(j,n)),max(max(f,g),max(j,n))); }`);
  // then a little sharper, but never past what its neighbours allow (RCAS)
  const crisp=pass({t:{value:null},k:{value:.8}},`
    uniform sampler2D t; uniform float k;
    void main(){ ivec2 p=ivec2(gl_FragCoord.xy), z=textureSize(t,0)-1; vec4 e=texelFetch(t,p,0); vec3 b=texelFetch(t,max(p-ivec2(0,1),ivec2(0)),0).rgb,d=texelFetch(t,max(p-ivec2(1,0),ivec2(0)),0).rgb,f=texelFetch(t,min(p+ivec2(1,0),z),0).rgb,h=texelFetch(t,min(p+ivec2(0,1),z),0).rgb;
      vec3 lo=min(min(b,d),min(f,h)), hi=max(max(b,d),max(f,h)), u=-min(lo,e.rgb)/max(4.*hi,vec3(1e-4)), v=(1.-max(hi,e.rgb))/min(4.*lo-4.,vec3(-1e-4)); vec3 w=max(u,v);
      float s=max(-.1875,min(max(w.r,max(w.g,w.b)),0.))*k; o=vec4((s*(b+d+f+h)+e.rgb)/(4.*s+1.),e.a); }`);
  const put=(m,t,to)=>{ quad.material=m; m.uniforms.t.value=t; renderer.setRenderTarget(to); renderer.render(flat,cam); };
  function fit(rt,w,h){ if(rt.width!==w||rt.height!==h) rt.setSize(w,h); }

  // how long the card worked on a frame: asked of one frame at a time, the answer comes a few frames later
  const T=gl.getExtension('EXT_disjoint_timer_query_webgl2'), took=[]; let q=null, wait=0;
  function clockOn(){ if(!T) return false; if(q&&wait){ if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){ if(++wait>120){ gl.deleteQuery(q); q=null; wait=0; } return false; }
      if(!gl.getParameter(T.GPU_DISJOINT_EXT)){ took.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6); if(took.length>15) took.shift(); O.gpu=[...took].sort((a,b)=>a-b)[took.length>>1]; } wait=0; }
    q=q||gl.createQuery(); gl.beginQuery(T.TIME_ELAPSED_EXT,q); return true; }
  O.forget=()=>{ took.length=0; O.gpu=null; if(wait){ gl.deleteQuery(q); q=null; wait=0; } };   // after a change of size the old answers no longer hold

  const house=()=>typeof drawView==='function'?drawView():renderer.render(scene,camera);   // drawView (06): the plan view cuts the roofs off as it draws
  function draw(){ const on=clockOn();
    try{ if(FPS.k>=1) house();
      else { renderer.getDrawingBufferSize(size); const W=size.x, H=size.y, w=Math.max(1,Math.round(W*FPS.k)), h=Math.max(1,Math.round(H*FPS.k));
        if(!O.rt){ const o={internalFormat:'RGBA8',colorSpace:renderer.outputColorSpace,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}; O.rt=new THREE.WebGLRenderTarget(w,h,{...o,samples:4,stencilBuffer:true}); O.rt.isXRRenderTarget=true; mid=new THREE.WebGLRenderTarget(W,H,{...o,depthBuffer:false}); mid.isXRRenderTarget=true; }
        fit(O.rt,w,h); fit(mid,W,H); px.value=h/H;
        try{ renderer.setRenderTarget(O.rt); house(); }finally{ px.value=1; renderer.setRenderTarget(null); }
        grow.uniforms.from.value.set(w,h); grow.uniforms.to.value.set(W,H);
        try{ if(O.sharp){ put(grow,O.rt.texture,mid); put(crisp,mid.texture,null); } else put(grow,O.rt.texture,null); }finally{ renderer.setRenderTarget(null); } } }
    finally{ if(on){ gl.endQuery(T.TIME_ELAPSED_EXT); wait=1; } } }
  // made behind the loading screen, so the first time it is needed nothing has to be built
  O.ready=()=>{ const k=FPS.k; FPS.k=.8; try{ draw(); }finally{ FPS.k=k; O.forget(); } };
  return O; })();
// {% endraw %}
