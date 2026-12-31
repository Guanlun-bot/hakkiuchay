// 黑狗的身體：跟 make-cat.mjs 同一套做法（圓滑相接的形體 → 一張網格＋骨頭權重＋毛的長度與走向），寫成 vr/dog.bin，檔案格式和 cat.bin 一樣
// 用法：npm i --no-save meshoptimizer；node vr/_parts/tools/make-dog.mjs [輸出檔]
// 比例照中型土狗的側面、正面照片量：肩高和身長差不多一比一、胸深約肩高一半、肚子往上收、腳跟離地約肩高三成、頭長約肩高四成（口鼻占將近一半）
// 座標：肩高 0.27 的小模型（18na-dog.js 的 size 再放大成 49 公分），站姿，臉朝 +z，上方 +y，左右對稱。關節（BONES）寫進檔案，18na-dog.js 的姿勢要跟著這些位置
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const here=path.dirname(new URL(import.meta.url).pathname), req=createRequire(process.cwd()+'/x.js');
const { MeshoptSimplifier:MS }=await import(req.resolve('meshoptimizer')); await MS.ready;
const OUT=process.argv[2]||path.join(here,'../../dog.bin');
const {hypot,min,max,abs,exp}=Math, clamp=(v,a,b)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
const smin=(a,b,k)=>{ const h=max(k-abs(a-b),0)/k; return min(a,b)-h*h*k*.25; }, smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(p,c,r)=>{ const x=(p[0]-c[0])/r[0], y=(p[1]-c[1])/r[1], z=(p[2]-c[2])/r[2], k0=hypot(x,y,z), k1=hypot(x/r[0],y/r[1],z/r[2]); return k1<1e-6?-min(...r):k0*(k0-1)/k1; };
const cone=(p,a,b,ra,rb)=>{ const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2], px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2], t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1); return hypot(px-bx*t,py-by*t,pz-bz*t)-mix(ra,rb,t); };

const H=[0,.222,-.130], N=[0,.222,.080], SP=5, TL=7, TB=[0,.236,-.146], TE=-.328;
const spz=i=>mix(H[2],N[2],i/SP), tz=i=>mix(TB[2],TE,i/TL);
const F={s:[.029,.194,.096],e:[.033,.146,.062],w:[.029,.056,.076],b:[.029,.014,.083],t:[.029,.011,.103]};
const B={h:[.026,.202,-.122],k:[.035,.134,-.084],a:[.030,.080,-.158],b:[.030,.014,-.146],t:[.030,.011,-.125]};
const m=(q,s)=>[q[0]*s,q[1],q[2]];
const BONES=[]; for(let i=0;i<SP;i++) BONES.push([[0,.222,spz(i)],[0,.222,spz(i+1)]]);
BONES.push([[0,.222,.080],[0,.296,.120]]);                                  // 5 頸
BONES.push([[0,.308,.120],[0,.300,.205]]);                                  // 6 頭
for(const s of [1,-1]) BONES.push([[s*.018,.326,.133],[s*.029,.364,.131]]); // 7 8 耳
for(const s of [1,-1]) BONES.push([m(F.s,s),m(F.e,s)],[m(F.e,s),m(F.w,s)],[m(F.w,s),m(F.b,s)],[m(F.b,s),m(F.t,s)]);   // 9–16 前腳
for(const s of [1,-1]) BONES.push([m(B.h,s),m(B.k,s)],[m(B.k,s),m(B.a,s)],[m(B.a,s),m(B.b,s)],[m(B.b,s),m(B.t,s)]);   // 17–24 後腳
for(let i=0;i<TL;i++) BONES.push([[0,TB[1],tz(i)],[0,TB[1],tz(i+1)]]);      // 25–31 尾

const trunk=p=>{ let d=ell(p,[0,.207,.050],[.0375,.0610,.0780]);               // 胸：深而窄
  d=smin(d,ell(p,[0,.213,-.022],[.0375,.0500,.0820]),.04); d=smin(d,ell(p,[0,.222,-.080],[.0315,.0375,.0640]),.04); d=smin(d,ell(p,[0,.217,-.116],[.0340,.0410,.0390]),.03);
  return smin(d,ell(p,[0,.252,.058],[.0130,.0150,.0360]),.03); };             // 肩胛上緣
const neck=p=>smin(cone(p,[0,.227,.070],[0,.300,.124],.0375,.0235),cone(p,[0,.200,.098],[0,.286,.138],.0265,.0175),.03);
// 眼睛：位置、開口（杏仁形，外眼角略高）。18na-dog.js 的 EYE、LID 要一樣
const EYE=[.0142,.3066,.1640], TILT=.26;
const almond=q=>{ const x=q[0]-EYE[0], y=q[1]-EYE[1], u=x*Math.cos(TILT)+y*Math.sin(TILT), v=-x*Math.sin(TILT)+y*Math.cos(TILT); return ((abs(u)/.0052)**1.8+(abs(v)/(v>0?.0037:.0033))**1.8)**(1/1.8)-1; };
const mouthY=z=>.2838+.55*max(0,.178-z)*.35;   // 嘴角略往上
function skull(p){ const q=[abs(p[0]),p[1],p[2]]; let d=ell(p,[0,.3085,.1400],[.0275,.0232,.0330]);
  d=smin(d,ell(q,[.0140,.2975,.1470],[.0140,.0165,.0230]),.014);                     // 臉頰
  d=smin(d,cone(p,[0,.3150,.1500],[0,.2972,.2050],.0112,.0064),.010);                // 額頭到鼻樑一條斜線，額段很淺
  d=smin(d,cone(q,[.0036,.2945,.1660],[.0040,.2910,.2085],.0118,.0086),.009);
  d=smin(d,ell(q,[.0155,.3060,.1560],[.0105,.0095,.0125]),.007);                     // 眼眶一帶：臉在這裡轉向前面        // 口鼻
  d=smin(d,cone(p,[0,.2860,.1500],[0,.2805,.2045],.0125,.0068),.009);                // 下顎
  d=smin(d,ell(q,[.0076,.2885,.1985],[.0052,.0068,.0145]),.006);                     // 上唇
  d=smin(d,ell(q,[.0122,.3135,.1600],[.0080,.0042,.0080]),.008);                     // 眉骨
  let n=ell(p,[0,.2970,.2138],[.0070,.0052,.0056]); n=smin(n,ell(p,[0,.2925,.2155],[.0044,.0042,.0042]),.003); d=smin(d,n,.0022);   // 鼻頭
  d=smax(d,-(hypot((q[0]-.0038)/1.2,q[1]-.2962,q[2]-.2198)-.0016),.0008);            // 鼻孔
  { const y=(p[1]-mouthY(p[2]))/.0010; d+=.0011*exp(-y*y)*ss(.170,.178,p[2]); }      // 嘴縫
  if(p[2]>.152) d=smax(d,-almond(q)*.0042,.0012);
  return d; }
function ear(p){ const q=[abs(p[0]),p[1],p[2]], c=Math.cos(.38), s=Math.sin(.38), x=q[0]-.0205, z=q[2]-.133, w=[x*c-z*s, q[1], x*s+z*c];   // 耳口朝前偏外
  const f=.42; let d=cone([w[0],w[1],w[2]/f],[-.0005,.324,0],[.0078,.3610,-.003],.0180,.0030)*f;
  return smax(d,-cone([w[0],w[1],(w[2]-.0095)/.72],[.0008,.3310,0],[.0076,.3570,-.0055],.0142,.0018)*.72,.0022); }
const fUp=p=>smin(cone(p,[.024,.222,.066],F.e,.0250,.0165),cone(p,F.s,F.e,.0220,.0160),.016), fLo=p=>cone(p,F.e,F.w,.0150,.0088), fPa=p=>cone(p,F.w,F.b,.0092,.0094);
function toes(p,x,z){ let d=ell(p,[x,.0125,z-.010],[.0118,.0118,.0165]); for(const [o,q] of [[-.0082,-.0045],[-.0030,.0020],[.0030,.0020],[.0082,-.0045]]) d=smin(d,ell(p,[x+o,.0085,z+q],[.0047,.0078,.0082]),.0018); return d; }
const claw=(p,x,z)=>{ let d=1; for(const [o,q] of [[-.0084,-.0045],[-.0030,.0020],[.0030,.0020],[.0084,-.0045]]) d=min(d,cone(p,[x+o,.0080,z+q+.0060],[x+o,.0032,z+q+.0112],.0017,.0007)); return d; };
const fTo=p=>smin(toes(p,.029,.1010),claw(p,.029,.1010),.0008);
const bUp=p=>{ let d=cone(p,[.020,.200,-.112],B.k,.0360,.0185); d=smin(d,cone(p,[.018,.196,-.142],[.032,.126,-.128],.0210,.0135),.022); return smin(d,cone(p,[.019,.180,-.056],[.031,.146,-.078],.0150,.0110),.022); };
const bLo=p=>smin(cone(p,B.k,B.a,.0170,.0078),cone(p,[.032,.124,-.128],[.030,.086,-.164],.0110,.0058),.010), bMe=p=>smin(cone(p,B.a,B.b,.0082,.0088),cone(p,[.030,.084,-.166],[.030,.060,-.157],.0050,.0060),.006), bTo=p=>smin(toes(p,.030,-.1270),claw(p,.030,-.1270),.0008);
const tail=p=>cone(p,TB,[0,TB[1],TE],.0115,.0060);
function sdf(P){ const p=[abs(P[0]),P[1],P[2]]; let d=trunk(p); d=smin(d,neck(p),.040); d=smin(d,fUp(p),.020); d=smin(d,bUp(p),.024);
  let h=skull(p); h=smin(h,ear(p),.006); d=smin(d,h,.014);
  const f=smin(smin(fLo(p),fPa(p),.010),fTo(p),.006); d=smin(d,f,.012); const b=smin(smin(bLo(p),bMe(p),.009),bTo(p),.006); d=smin(d,b,.013);
  return smin(d,tail(p),.018); }
const grad=(p,e=.0003)=>{ const g=[0,1,2].map(i=>{ const a=[...p], b=[...p]; a[i]+=e; b[i]-=e; return sdf(a)-sdf(b); }), l=hypot(...g)||1; return g.map(v=>v/l); };

// --- surface nets：先用粗格找出表面附近的方塊，再細算
const h=.00140, lo=[-.064,-.004,-.350], hi=[.064,.374,.228], n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1), id=(i,j,k)=>(k*n[1]+j)*n[0]+i;
const V=new Float32Array(n[0]*n[1]*n[2]).fill(1); { const C=8; for(let k=0;k<n[2];k+=C) for(let j=0;j<n[1];j+=C) for(let i=0;i<n[0];i+=C){ const c=sdf([lo[0]+(i+C/2)*h,lo[1]+(j+C/2)*h,lo[2]+(k+C/2)*h]), far=abs(c)>C*h*1.7; for(let kk=k;kk<min(n[2],k+C);kk++) for(let jj=j;jj<min(n[1],j+C);jj++) for(let ii=i;ii<min(n[0],i+C);ii++) V[id(ii,jj,kk)]=far?c:sdf([lo[0]+ii*h,lo[1]+jj*h,lo[2]+kk*h]); } }
const at=new Int32Array(V.length).fill(-1), P=[], I=[];
for(let k=0;k<n[2]-1;k++) for(let j=0;j<n[1]-1;j++) for(let i=0;i<n[0]-1;i++){ let c=0, s=[0,0,0]; const v=(a,b,d)=>V[id(i+a,j+b,k+d)]; for(let e=0;e<12;e++){ const ax=e>>2, u=e&1, w=(e>>1)&1, A=[0,0,0]; A[(ax+1)%3]=u; A[(ax+2)%3]=w; const E=[...A]; E[ax]=1; const p=v(...A), q=v(...E); if((p<0)!==(q<0)){ const t=p/(p-q); for(let x=0;x<3;x++) s[x]+=mix(A[x],E[x],t); c++; } }
  if(c){ at[id(i,j,k)]=P.length/3; let q=[lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h]; for(let r=0;r<2;r++){ const g=grad(q), d=clamp(sdf(q),-h,h)*.8; q=q.map((x,y)=>x-g[y]*d); } P.push(...q); } }
for(let k=1;k<n[2]-1;k++) for(let j=1;j<n[1]-1;j++) for(let i=1;i<n[0]-1;i++) for(let ax=0;ax<3;ax++){ const o=[0,0,0]; o[ax]=1; const a=V[id(i,j,k)], b=V[id(i+o[0],j+o[1],k+o[2])]; if((a<0)===(b<0)) continue; const u=[0,0,0], w=[0,0,0]; u[(ax+1)%3]=1; w[(ax+2)%3]=1; const q=[at[id(i,j,k)],at[id(i-u[0],j-u[1],k-u[2])],at[id(i-u[0]-w[0],j-u[1]-w[1],k-u[2]-w[2])],at[id(i-w[0],j-w[1],k-w[2])]]; if(a>0) q.reverse(); I.push(q[0],q[1],q[2],q[0],q[2],q[3]); }
console.log('raw',P.length/3,I.length/3);
const pos=new Float32Array(P), idx=new Uint32Array(I);
// 臉的格子留得密
const at1=new Float32Array(P.length/3*3); for(let i=0;i<P.length/3;i++){ const g=grad([P[i*3],P[i*3+1],P[i*3+2]],.0006), f=P[i*3+2]>.150&&P[i*3+1]>.265?2.4:P[i*3+2]>.11&&P[i*3+1]>.27?1.1:P[i*3+1]<.03?.7:.35; for(let c=0;c<3;c++) at1[i*3+c]=g[c]*f; }
const simp=(ix,t)=>MS.simplifyWithAttributes(ix,pos,3,at1,3,[.012,.012,.012],null,t*3,1,['LockBorder'])[0];
const L0=simp(idx,33000), L1=simp(L0,6600); console.log('lod',L0.length/3,L1.length/3);
const map=new Map(), order=[]; const re=a=>Array.from(a,v=>{ if(!map.has(v)){ map.set(v,order.length); order.push(v); } return map.get(v); }); const J1=re(L1), J0=re(L0), nv=order.length; if(nv>65535) throw 1;

// --- 每一點：法線、遮蔽、毛的走向與長度、骨頭權重
const PO=new Int16Array(nv*4), NO=new Int8Array(nv*4), CO=new Int8Array(nv*4), SI=new Uint8Array(nv*4), SW=new Uint8Array(nv*4);
const q8=v=>Math.round(clamp(v,-1,1)*127);
order.forEach((v,i)=>{ const p=[pos[v*3],pos[v*3+1],pos[v*3+2]], g=grad(p), a=[abs(p[0]),p[1],p[2]], s=p[0]>=0?0:1;
  for(let c=0;c<3;c++){ PO[i*4+c]=Math.round(p[c]/.5*32767); NO[i*4+c]=q8(g[c]); }
  let ao=0; for(const [r,w] of [[.005,.4],[.014,.35],[.032,.25]]) ao+=w*clamp(sdf(p.map((x,c)=>x+g[c]*r))/r,0,1); NO[i*4+3]=q8(ao);
  const D=[]; const dT=trunk(a); for(let b=0;b<SP;b++){ const z=(p[2]-spz(b+.5))/((spz(1)-spz(0))), out=abs(z); D.push([b,dT+(b===0&&z<0||b===SP-1&&z>0?0:out*out*.020),.010]); }
  const dn=neck(a), dh=skull(a), de=ear(a); D.push([5,dn,.010]); D.push([6,min(dh,dn+max(0,.285-p[1])*2+.004),.006]); if(p[1]>.318&&p[2]<.156) D.push([7+s,de+ss(.345,.326,p[1])*.010,.0035]);
  const fl=9+s*4, bl=17+s*4, side=abs(p[0])<.004?.01:0; D.push([fl,fUp(a)+side,.008],[fl+1,fLo(a)+side,.005],[fl+2,fPa(a),.004],[fl+3,fTo(a)+max(0,.089-p[2])*.8,.004],[bl,bUp(a)+side,.009],[bl+1,bLo(a)+side,.006],[bl+2,bMe(a),.004],[bl+3,bTo(a)+max(0,-.139-p[2])*.8,.004]);
  if(p[2]<-.136) for(let b=0;b<TL;b++){ const z=(p[2]-(tz(b)+tz(b+1))/2)/(tz(1)-tz(0)), o=b===0&&z<0||b===TL-1&&z>0?0:abs(z); D.push([25+b,tail(a)+o*o*.008,.004]); }
  const mn=min(...D.map(d=>d[1])); let W=D.map(([b,d,t])=>[b,exp(-(d-mn)/t)]).sort((x,y)=>y[1]-x[1]).slice(0,4); const sum=W.reduce((x,y)=>x+y[1],0); let left=255; W.forEach(([b,w],c)=>{ const u=c===3?left:min(left,Math.round(w/sum*255)); SI[i*4+c]=b; SW[i*4+c]=u; left-=u; }); if(left) SW[i*4]+=left;
  // 毛：短而貼，往後、往下順；後頸、大腿後緣和尾巴長一點
  const head=ss(.262,.284,p[1])*ss(.112,.134,p[2]), leg=ss(.150,.105,p[1]), tl=ss(-.146,-.166,p[2])*ss(.205,.215,p[1]);
  let c=[p[0]*3,-.30,-1]; if(leg>0) c=c.map((x,k)=>mix(x,[0,-1,-.15][k],leg)); if(tl>0) c=c.map((x,k)=>mix(x,[0,0,-1][k],tl)); if(head>0&&de<.002&&p[1]>.334) c=[p[0]*2,1,-.1]; else if(head>0){ const o=[p[0]*1.3,p[1]-.292,p[2]-.222], l=hypot(...o)||1; c=c.map((x,k)=>mix(x,o[k]/l,head)); }
  const dt=c[0]*g[0]+c[1]*g[1]+c[2]*g[2]; c=c.map((x,k)=>x-dt*g[k]); const l=hypot(...c)||1; for(let k=0;k<3;k++) CO[i*4+k]=q8(c[k]/l);
  let len=.0058+.0016*ss(.215,.265,p[1])*ss(-.02,.06,p[2])+.0010*ss(.08,.12,p[2])*ss(.2,.7,g[2]); len=mix(len,.0030,ss(.150,.095,p[1])); if(p[1]>.10&&p[1]<.21) len+=.0040*ss(-.118,-.140,p[2])*ss(.0,-.6,g[2]); len=mix(len,.0100,tl); if(p[1]<.030) len=.0022; if(p[1]<.0055||p[1]<.0095&&min(claw([a[0],p[1],p[2]],.029,.1010),claw([a[0],p[1],p[2]],.030,-.1270))<.0004) len=0;
  if(head>0){ let k=mix(.0046,.0017,ss(.146,.184,p[2])); k=mix(k,.0062,ss(.018,.026,a[0])*ss(.312,.298,p[1])*ss(.166,.150,p[2]));
    if(de<.002&&p[1]>.334){ k=.0024; if(g[2]>.35) k=.0014; }
    if(p[2]>.150) k=min(k,mix(0,.006,ss(.06,.60,almond(a))*.5)); if(p[2]>.2055&&hypot(a[0]*.86,(p[1]-.2957)*1.1)<.0077) k=0; if(abs(p[1]-mouthY(p[2]))<.0010&&p[2]>.176) k=min(k,.0008); len=mix(len,k,head); }
  CO[i*4+3]=Math.round(clamp(len/.024,0,1)*127); });
const bones=new Float32Array(BONES.flat(2)), head=new Uint32Array([nv,J0.length,J1.length,BONES.length]);
const A=[head,bones,PO,NO,CO,SI,SW,new Uint16Array(J0),new Uint16Array(J1)]; fs.writeFileSync(OUT,Buffer.concat(A.map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)))); console.log(OUT,fs.statSync(OUT).size);
