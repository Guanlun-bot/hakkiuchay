# 茶室龍吐水的石龍頭：算出 vr/dragon-spout.bin（給 04-zhiliao.js 用，不上線執行）
# 照齋主給的石雕龍頭照片，用一團團平滑接合的體積雕成，沒有用到照片本身。
# 需要 numpy、scipy、scikit-image、trimesh、fast-simplification；用法：python3 vr/_parts/tools/make-dragon.py .0015 52000 vr/dragon-spout.bin（約一分鐘）
import numpy as np, sys, struct
from skimage import measure
from scipy import ndimage as ndi
import fast_simplification as fs
h=float(sys.argv[1]) if len(sys.argv)>1 else .002; TRI=int(sys.argv[2]) if len(sys.argv)>2 else 30000
X=np.arange(-.2,.2+h,h); Y=np.arange(-.19,.215+h,h); Z=np.arange(-.012,.3+h,h)
gx,gy,gz=np.meshgrid(X,Y,Z,indexing='ij',sparse=True)
shape=(len(X),len(Y),len(Z)); D=np.full(shape,1.,np.float32)
def box(c,r): # index window
    s=[]
    for A,ci,ri in zip((X,Y,Z),c,r): s.append(slice(max(0,np.searchsorted(A,ci-ri)-1),min(len(A),np.searchsorted(A,ci+ri)+1)))
    return tuple(s)
def G(s): return gx[s[0],:,:],gy[:,s[1],:],gz[:,:,s[2]]
def smin(a,b,k): q=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*q-k*q*(1-q)
def smax(a,b,k): return -smin(-a,-b,k)
def rot(x,y,z,ax=0,ay=0,az=0):
    c,s=np.cos(az),np.sin(az); x,y=x*c+y*s,-x*s+y*c
    c,s=np.cos(ax),np.sin(ax); y,z=y*c+z*s,-y*s+z*c
    c,s=np.cos(ay),np.sin(ay); x,z=x*c-z*s,x*s+z*c
    return x,y,z
def ell(c,r,**k):
    m=max(r)+.03; s=box(c,(m,)*3); x,y,z=G(s); x,y,z=rot(x-c[0],y-c[1],z-c[2],**k)
    k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2); k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2)+1e-9
    return s,(k0*(k0-1)/k1)
def tube(P,R,flat=None,groove=None,mar=.02):
    """polyline with radius per point; flat=(normal, squash) ; groove=(count,depth) strands along the lock"""
    P=np.array(P,float); R=np.array(R,float); lo=(P-R[:,None]).min(0)-mar; hi=(P+R[:,None]).max(0)+mar; s=box((lo+hi)/2,(hi-lo)/2); x,y,z=G(s)
    best=None
    for i in range(len(P)-1):
        a,b=P[i],P[i+1]; d=b-a; L=d@d; px,py,pz=x-a[0],y-a[1],z-a[2]
        t=np.clip((px*d[0]+py*d[1]+pz*d[2])/L,0,1); qx,qy,qz=px-t*d[0],py-t*d[1],pz-t*d[2]; r=R[i]+(R[i+1]-R[i])*t
        if flat is not None:
            n=np.array(flat[0]); u=d/np.sqrt(L); n=n-(n@u)*u; n/=np.linalg.norm(n); w=np.cross(u,n)
            an=qx*n[0]+qy*n[1]+qz*n[2]; aw=qx*w[0]+qy*w[1]+qz*w[2]; au=qx*u[0]+qy*u[1]+qz*u[2]
            dd=np.sqrt((an/flat[1])**2+aw**2+au**2)-r
            if groove: v=aw/np.maximum(r,1e-4); dd=dd+groove[1]*(.5-.5*np.cos(v*np.pi*groove[0]+np.pi*(groove[0]%2==0)))*(np.abs(v)<1.05)*np.clip(r/.008,0,1)
            dd=dd*(.55+.45*flat[1])
        else: dd=np.sqrt(qx*qx+qy*qy+qz*qz)-r
        best=dd if best is None else np.minimum(best,dd)
    return s,best
def add(o,k=.01): s,d=o; D[s]=smin(D[s],d,k)
def cut(o,k=.006): s,d=o; D[s]=smax(D[s],-d,k)
def bez(p,n=9):
    p=np.array(p,float); t=np.linspace(0,1,n)[:,None]
    while len(p.shape)==2 and False: pass
    if len(p)==4: return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
    return (1-t)**2*p[0]+2*(1-t)*t*p[1]+t*t*p[2]
S=(-1,1)
rng=np.random.default_rng(5); T=lambda n,xs,ys:np.interp(np.linspace(0,1,n),xs,ys)
def strand(p,w,prof=((0,.2,.55,.85,1),(.5,.95,1,.6,.18)),nrm=None,g=3,gd=.0045,k=.0025,n=18,fl=.62):
    P=bez(p,n); c=P.mean(0); nn=np.array(nrm) if nrm is not None else np.array([c[0],c[1]*1.0,.05]); add(tube(P,w*T(n,*prof),flat=(nn/np.linalg.norm(nn),fl),groove=(g,gd) if g else None),k)
# ---- neck running into the wall, skull, the long muzzle
add(tube([(0,-.004,-.03),(0,.01,.06),(0,.03,.12)],[.1,.09,.066]))
add(ell((0,.045,.12),(.066,.05,.06)),.02)
add(tube([(0,.04,.13),(0,.03,.19),(0,.017,.238)],[.056,.049,.043],flat=((0,1,.15),.66)),.02)
add(tube([(0,.07,.14),(0,.054,.19),(0,.045,.232)],[.02,.015,.017]),.014)
for i,(y,z) in enumerate(((.0605,.178),(.056,.196),(.0525,.213))): add(ell((0,y,z),(.026-.002*i,.007,.007)),.005)   # wrinkles over the muzzle
# ---- the nose: broad, a fat scroll on each side curling over the nostril (如意鼻)
add(ell((0,.0335,.246),(.019,.0215,.02)),.008)
for s in S:
    add(ell((s*.0265,.022,.243),(.0225,.0205,.021)),.009)
    add(ell((s*.02,.002,.247),(.024,.0115,.016)),.007)
    c=np.array((s*.034,.0225,.2545)); q=np.linspace(-1.9,3.5,20); rr=np.interp(q,[-1.9,3.5],[.0155,.0075])
    add(tube([(c[0]+s*rr[i]*np.cos(q[i]),c[1]+rr[i]*np.sin(q[i]),c[2]+.004-.55*rr[i]*max(-.2,np.cos(q[i]))) for i in range(20)],np.interp(q,[-1.9,0,3.5],[.0025,.0062,.0052])),.0025)
    cut(ell((c[0]+s*.0015,c[1]-.0045,c[2]+.007),(.0062,.0046,.0095),ay=s*.35,az=s*.4),.0025)
# ---- the mouth, open from front to cheek
cut(tube([(0,-.03,.075),(0,-.03,.15),(0,-.031,.3)],[.05,.05,.054],flat=((0,1,0),.5)),.008)
# ---- lower jaw, shorter than the muzzle; its floor is the channel the water runs in
add(tube([(0,-.06,.03),(0,-.07,.11),(0,-.079,.17),(0,-.08,.2)],[.06,.054,.045,.036],flat=((0,1,0),.6)),.012)
cut(tube([(0,-.047,.08),(0,-.055,.15),(0,-.058,.27)],[.038,.034,.028],flat=((0,1,0),.62)),.006)
for s in S:
    # rolled lips; the upper one lifts at the nose and drops at the corner of the mouth
    add(tube(bez([(s*.03,-.002,.256),(s*.058,-.012,.235),(s*.054,.012,.19),(s*.066,-.004,.125)],14),T(14,(0,.3,1),(.007,.0095,.009))),.005)
    add(tube(bez([(s*.066,-.004,.125),(s*.074,-.012,.1),(s*.072,-.05,.095),(s*.055,-.062,.13)],12),T(12,(0,.5,1),(.009,.011,.009))),.005)
    add(tube(bez([(s*.055,-.062,.13),(s*.05,-.062,.17),(s*.04,-.063,.196),(s*.012,-.066,.206)],12),T(12,(0,.6,1),(.009,.0085,.0075))),.004)
    # fangs and cheek teeth
    add(tube([(s*.037,-.004,.236),(s*.036,-.024,.238),(s*.033,-.039,.233)],[.0075,.0055,.0015]),.002)
    add(tube([(s*.036,-.062,.186),(s*.0355,-.045,.188),(s*.034,-.034,.184)],[.0065,.0045,.0014]),.002)
    for j in range(4): add(ell((s*(.045+.003*j),-.0075,.212-.0165*j),(.0052,.0095,.0062)),.0015)
    # ---- eyes: a bulging ball under a fat brow pad, as on the stone
    cut(ell((s*.058,.048,.178),(.022,.013,.026)),.008)
    add(ell((s*.047,.047,.176),(.0195,.0165,.0185)),.001)
    e=np.array((s*.0585,.0475,.1885)); cut(ell(e,(.0046,.0046,.005)),.001)
    add(tube(bez([(s*.031,.038,.2),(s*.058,.022,.206),(s*.074,.038,.168)],12),T(12,(0,.5,1),(.0035,.006,.004))),.004)
    strand([(s*.021,.057,.205),(s*.05,.077,.2),(s*.076,.073,.162),(s*.086,.1,.125)],.0172,((0,.2,.6,1),(.6,1,.85,.2)),nrm=(s*.35,1,.35),g=0,fl=.8,k=.004)
    for j,(x,y,z) in enumerate(((.079,.112,.118),(.09,.094,.108))): strand([(s*.06,.077,.165),(s*(x-.012),y-.02,z+.03),(s*x,y,z)],.011,((0,.4,1),(.6,1,.15)),nrm=(s*.5,1,.2),g=0,fl=.75,k=.004,n=10)
    add(ell((s*.071,.031,.133),(.0165,.0165,.0165)),.004)            # the knob of the cheek
    add(ell((s*.066,.014,.158),(.014,.011,.022)),.007)
    # ---- ears laid back, horns with one stub each
    strand([(s*.076,.055,.115),(s*.108,.066,.108),(s*.12,.092,.07),(s*.124,.1,.04)],.021,((0,.35,.7,1),(.5,1,.7,.1)),nrm=(s*.8,.35,.6),g=1,gd=.009,fl=.5,k=.004)
    strand([(s*.03,.08,.145),(s*.036,.125,.13),(s*.05,.135,.075),(s*.066,.172,.03)],.0165,((0,.3,.7,1),(.85,1,.72,.3)),g=0,fl=1,k=.004)
    strand([(s*.041,.122,.1),(s*.052,.142,.09),(s*.07,.147,.06)],.0105,((0,.5,1),(.9,.8,.25)),g=0,fl=1,k=.004,n=10)
    # barbels: from beside the nose along the lip, lifting off the cheek
    strand([(s*.052,.016,.236),(s*.082,.022,.215),(s*.07,-.006,.165),(s*.1,.012,.12)],.0062,((0,.6,1),(1,.9,.3)),g=0,fl=1,k=.002,n=20)
# ---- the crest: a row of flames down the skull to the wall
for i,(y,z,r) in enumerate(((.083,.165,.012),(.1,.142,.014),(.112,.115,.016),(.12,.085,.017),(.124,.052,.018))):
    strand([(0,y-.02,z+.006),(0,y+.012,z+.004),(0,y+.02+.006*i,z-.026)],r,((0,.4,1),(1,.85,.12)),nrm=(1,0,0),g=0,fl=.6,k=.005,n=10)
# ---- the mane: long wet strands swept straight back to the wall, tier over tier
def sweep(n,q0,q1,r0,z0,r1,w,lift,wav,g=4):
    for i in range(n):
        q=q0+(q1-q0)*(i+.5)/n+rng.uniform(-.03,.03); 
        for s in S:
            j=rng.uniform(-.12,.12); u0=np.array((np.cos(q),np.sin(q))); q2=q+wav+j; u1=np.array((np.cos(q2),np.sin(q2))); r=r1*rng.uniform(.93,1.08); m=(q+q2)/2
            um=np.array((np.cos(m-.16+j),np.sin(m-.16+j))); un=np.array((np.cos(q2+.12),np.sin(q2+.12)))
            p=[(s*u0[0]*r0,u0[1]*r0+.004,z0),(s*um[0]*(r0+lift),um[1]*(r0+lift)+.004,z0*.72),(s*un[0]*(r1*.8),un[1]*(r1*.8)+.004,z0*.36),(s*u1[0]*r,u1[1]*r+.006,.006)]
            strand(p,w*rng.uniform(.9,1.12),((0,.15,.5,.85,1),(.35,.8,1,.75,.3)),nrm=(s*u0[0],u0[1],.25),g=g,gd=.005,n=26)
sweep(12,-1.55,1.45,.084,.078,.142,.0205,.022,.12)
sweep(11,-1.5,1.2,.08,.104,.126,.019,.024,.18)
sweep(8,-1.3,.45,.075,.126,.112,.0165,.022,.22)
# ---- beard: curls hanging from the jaw and turned back
for x,z,l,w in ((.0,.188,.03,.018),(.022,.172,.034,.019),(.041,.145,.036,.019),(.052,.112,.034,.019)):
    for s in (S if x else (1,)): strand([(s*x,-.078,z),(s*x*1.12,-.104-l*.45,z+.004),(s*x*1.25,-.1-l,z-.045),(s*(x*1.4+.004),-.098-l*.75,z-.09)],w,((0,.3,.7,1),(.8,1,.75,.12)),nrm=(s*x*5,-1,.35),g=4,gd=.005,k=.004)
# ---- weathering: the stone is worn, pitted and never quite smooth
nz=np.random.default_rng(3); 
def noise(sz): q=nz.standard_normal([int(np.ceil(k*h/sz))+4 for k in shape]).astype(np.float32); z=ndi.zoom(q,sz/h,order=2)[:shape[0],:shape[1],:shape[2]]; return z
D+=.0004*noise(.012)+.00025*noise(.0045)
# flat back, a hair behind the plaster
D[:]=np.maximum(D,-(np.broadcast_to(gz,shape)+.004))
D=ndi.gaussian_filter(D,.6).astype(np.float32)
V,F,_,_=measure.marching_cubes(D,0,spacing=(h,)*3); V+=[X[0],Y[0],Z[0]]
F=F[(V[F][:,:,2]>-.003).any(1)]
import trimesh
m=trimesh.Trimesh(V,F,process=True); m=max(m.split(only_watertight=False),key=lambda q:len(q.faces)); V,F=np.array(m.vertices),np.array(m.faces)
print('hi',len(V),len(F))
C0=np.array([0,.03,.19]); K0=np.array([0,.07,.1,.13,.5]); K1=np.array([0,.21,.26,.295,.665])   # the face is stretched while thinning, so that it keeps more of its triangles
def warp(p,a,b): d=p-C0; q=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; return C0+d/q*np.interp(q,a,b)
v,f=fs.simplify(warp(V,K0,K1).astype(np.float32),F.astype(np.int32),target_count=min(TRI,len(F)-1),agg=3); v=warp(v.astype(float),K1,K0)
m=trimesh.Trimesh(v,f,process=True); m.remove_unreferenced_vertices(); v,f=np.array(m.vertices),np.array(m.faces)
idx=((v-[X[0],Y[0],Z[0]])/h).T; g=np.stack([ndi.map_coordinates(a,idx,order=1) for a in np.gradient(ndi.gaussian_filter(D,.5))],1); n=g/np.linalg.norm(g,axis=1,keepdims=True)
if (np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),n[f[:,0]])).mean()<0: f=f[:,::-1]
# cavity: how much of the space just above the surface is metal, at two sizes
occ=(D<0).astype(np.float32); cav=np.zeros(len(v))
for r,w in ((.005,.5),(.014,.5)):
    b=ndi.gaussian_filter(occ,r/h,mode='nearest'); p=((v+n*r*.6-[X[0],Y[0],Z[0]])/h).T; cav+=w*np.clip((ndi.map_coordinates(b,p,order=1,mode='nearest')-.25)/.4,0,1)
cav=np.where((abs(v[:,0])<.05)&(v[:,1]<.0)&(v[:,1]>-.075)&(v[:,2]<.2)&(v[:,2]>.05),np.maximum(cav,np.clip((.2-v[:,2])/.07,0,1)),cav)
print('lo',len(v),len(f),'cav',np.percentile(cav,[5,50,95]),v.min(0),v.max(0))
assert len(v)<65536
SC=.3; out=sys.argv[3] if len(sys.argv)>3 else 'dragon-spout.bin'
q=np.round(v/SC*32767).astype('<i2'); c=np.round(cav*255).astype('u1'); nn=np.round(n*127).astype('i1')
with open(out,'wb') as o:
    o.write(struct.pack('<2I',len(v),len(f)*3)); o.write(f.astype('<u2').tobytes()); o.write(q.tobytes())
    o.write(np.concatenate([nn,c[:,None].view('i1')],1).tobytes())
