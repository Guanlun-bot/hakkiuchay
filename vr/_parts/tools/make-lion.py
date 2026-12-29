# 茶室吐水獅頭的雕塑：算出 vr/lion.bin（給 04-zhiliao.js 用，不上線執行）
# 形狀參考大都會藝術博物館的羅馬青銅獅頭吐水口（74.51.5676，公有領域），用一團團平滑接合的體積雕成，沒有用到照片本身。
# 需要 numpy、scipy、scikit-image、trimesh、fast-simplification；用法：python3 vr/_parts/tools/make-lion.py .0014 48000 vr/lion.bin（約一分鐘）
import numpy as np, sys, struct
from skimage import measure
from scipy import ndimage as ndi
import fast_simplification as fs
h=float(sys.argv[1]) if len(sys.argv)>1 else .002; TRI=int(sys.argv[2]) if len(sys.argv)>2 else 30000
X=np.arange(-.245,.245+h,h); Y=np.arange(-.265,.235+h,h); Z=np.arange(-.012,.225+h,h)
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
# ---- the skull and cheeks
add(ell((0,.012,.015),(.112,.128,.1)))
add(ell((0,.078,.05),(.074,.058,.056)),.03)
for s in S:
    add(ell((s*.027,.084,.083),(.031,.046,.026)),.016)       # two lobes of the forehead
    add(ell((s*.071,-.004,.082),(.03,.032,.032)),.022)       # cheekbones
    add(ell((s*.062,-.07,.066),(.036,.05,.036)),.025)        # jowls
# ---- the bridge of the nose, the nose, the whisker pads
add(tube([(0,.058,.112),(0,.018,.137),(0,-.014,.158)],[.0205,.0235,.0255],flat=((0,.45,.9),.72)),.018)
add(ell((0,-.0165,.1615),(.032,.0155,.0175),ax=.4),.007)
for s in S:
    add(ell((s*.032,-.043,.14),(.037,.0285,.031),az=s*.35),.012)
    add(ell((s*.0225,-.02,.1635),(.0125,.0105,.0125)),.005)
    cut(ell((s*.0145,-.0245,.178),(.0068,.0046,.011),az=-s*.55),.0025)     # nostrils
cut(tube([(0,-.03,.182),(0,-.058,.176)],[.0026,.0026]),.005)
# ---- eyes: under a heavy brow; the ball, two lids, a ringed iris and a drilled pupil (as on the bronze)
for s in S:
    cut(ell((s*.045,.026,.143),(.025,.0145,.021),az=s*.28),.014)
    add(ell((s*.0445,.0245,.112),(.0235,.0168,.0197)),.0012)
    add(tube(bez([(s*.0215,.0145,.1245),(s*.032,.0405,.1335),(s*.054,.045,.1285),(s*.071,.0275,.103)]),[.0022,.0032,.0038,.004,.004,.0038,.0034,.003,.0022]),.003)
    add(tube(bez([(s*.0215,.0145,.1245),(s*.033,.0065,.1305),(s*.053,.0075,.125),(s*.071,.0275,.103)]),[.0022,.0026,.003,.0032,.0032,.003,.0028,.0025,.002]),.003)
    e=(s*.0435,.0245,.1312); th=np.linspace(0,2*np.pi,19); cut(tube([(e[0]+.0072*np.cos(q),e[1]+.0072*np.sin(q),e[2]-.0016*abs(np.cos(q))-.0012*abs(np.sin(q))) for q in th],[.0013]*19),.0005)
    cut(ell((e[0],e[1],e[2]+.001),(.0036,.0036,.005)),.0005)
    # brow: heavy and straight, knitted down toward the nose, rising to the temple
    add(tube(bez([(s*.0125,.042,.135),(s*.03,.053,.146),(s*.06,.074,.134),(s*.088,.05,.09)]),[.0085,.0105,.0115,.0115,.011,.0098,.0082,.006,.004]),.018)
    cut(tube(bez([(s*.0065,.05,.152),(s*.0085,.072,.147),(s*.016,.1,.132)]),[.0026]*9),.006)   # frown lines
    
    for j,(p,q) in enumerate([(.0,.0),(-.0115,.002),(-.023,.008)]):   # whisker folds on the pads
        cut(tube(bez([(s*.024,-.036+p,.177-q),(s*.045,-.032+p,.174-q),(s*.066,-.024+p,.146-q)]),[.0019]*9),.004)
    # the fold from the nostril round the open mouth
    cut(tube(bez([(s*.036,-.004,.162),(s*.07,-.012,.148),(s*.08,-.055,.128),(s*.062,-.105,.112)]),[.0022,.003,.0038,.0042,.0042,.0038,.0032,.0028,.002]),.01)
    cut(tube(bez([(s*.024,.012,.142),(s*.045,-.008,.139),(s*.072,.004,.118)]),[.0016]*9),.008)   # under the eye
cut(tube([(0,.06,.146),(0,.13,.118)],[.0024,.0026]),.02)
# ---- the lower jaw is the spout: a lip that runs out like a leaf
add(ell((0,-.108,.08),(.052,.034,.055)),.02)
add(tube([(0,-.112,.085),(0,-.119,.14),(0,-.127,.182)],[.042,.0345,.02],flat=((0,1,0),.6)),.014)
cut(ell((0,-.083,.125),(.037,.03,.085)),.007)
cut(tube([(0,-.092,.09),(0,-.101,.15),(0,-.108,.215)],[.029,.0245,.014]),.006)
# upper lip edge and teeth
for s in S:
    add(ell((s*.052,-.084,.1),(.013,.034,.034)),.008)
    add(tube(bez([(s*.024,-.064,.158),(s*.04,-.068,.152),(s*.046,-.085,.132),(s*.043,-.106,.112)]),[.003,.0045,.0055,.006,.006,.0055,.005,.0045,.004]),.009)
    add(tube([(s*.0245,-.062,.15),(s*.0235,-.078,.1525),(s*.0215,-.0925,.15)],[.0066,.0045,.0014]),.002)
    add(tube([(s*.0305,-.114,.14),(s*.029,-.1,.1425),(s*.028,-.0905,.1415)],[.0056,.0038,.0012]),.002)
    for q in (.0045,.0125): add(ell((s*q,-.065,.153),(.0038,.0066,.0032)),.001)
# ---- ears, half hidden in the mane
for s in S:
    add(ell((s*.098,.106,.066),(.025,.03,.018),az=-s*.6,ay=s*.3),.008)
    cut(ell((s*.0985,.108,.086),(.0135,.0185,.014),az=-s*.6,ay=s*.3),.004)
# ---- the mane: broad flame-shaped locks combed in strands, lying one over the other, longer and heavier under the chin
add(ell((0,-.014,-.004),(.168,.184,.034)),.012)
rng=np.random.default_rng(11)
def lock(ang,r0,r1,z0,zm,z1,w,bend,k=.0022):
    u=np.array([np.cos(ang),np.sin(ang)]); v=np.array([-u[1],u[0]]); L=r1-r0; q=lambda r,o: (u*r+v*o)*np.array([1,1.06])
    p=[q(r0,0),q(r0+L*.42,bend*L*.42),q(r0+L*.72,bend*L*.02),q(r1,bend*L*.5)]; zz=[z0,zm,(zm+z1)/2+.004,z1]
    P=bez([(p[i][0],p[i][1],zz[i]) for i in range(4)],22); t=np.linspace(0,1,22)
    R=w*np.interp(t,[0,.2,.5,.75,.92,1],[.62,.95,1,.68,.3,.1]); n=np.array([u[0]*.3,u[1]*.3,.95])
    add(tube(P,R,flat=(n/np.linalg.norm(n),.6),groove=(4,.0052)),k)
def tier(n,r0,L,z0,zm,z1,w,ph,skip=None,flip=1):
    for i in range(n):
        ang=np.pi/2+(i+ph)/n*2*np.pi; a_=(ang+np.pi)%(2*np.pi)-np.pi; side=1 if np.cos(ang)>=0 else -1; down=max(0,-np.sin(ang))
        if skip and skip(a_): continue
        l=L*(1+.4*down**2)*rng.uniform(.9,1.1); lock(ang+rng.uniform(-.03,.03),r0*(1-.08*down),r0*(1-.08*down)+l,z0,zm,z1,w*rng.uniform(.93,1.1),-side*flip*(.75+.35*rng.random()))
below=lambda w:(lambda q:abs(q+np.pi/2)<w)
tier(27,.116,.092,.012,.026,.004,.0245,.5)
tier(25,.103,.084,.036,.052,.022,.0235,.0)
tier(23,.09,.072,.058,.076,.044,.0205,.5,below(.4))
# forelock: locks parting over the forehead
for s in S:
    for x,b,w in ((.012,.7,.0135),(.034,.9,.0145),(.057,1.,.014)):
        P=bez([(s*x,.108-x*.2,.1-x*.25),(s*x*1.02,.146-x*.3,.122-x*.3),(s*(x*1.1+.02*b),.17-x*.45,.104-x*.3),(s*(x*1.1+.045*b),.142-x*.5,.088-x*.3)],20)
        add(tube(P,w*np.interp(np.linspace(0,1,20),[0,.3,.6,.9,1],[.6,1,.85,.35,.1]),flat=((0,.35,.93),.65),groove=(4,.0045)),.0022)
# side whiskers beside the jaw and a beard falling away under the spout
for s in S:
    for x,y,dx,dy,z,w in ((.082,-.05,.036,-.05,.084,.0175),(.074,-.082,.026,-.062,.086,.0175),(.054,-.112,.018,-.066,.08,.017),(.026,-.13,.008,-.07,.07,.0165)):
        P=bez([(s*x,y,z),(s*(x+dx*.95),y+dy*.25,z+.016),(s*(x+dx*.25),y+dy*.75,z),(s*(x+dx),y+dy,z-.022)],20)
        add(tube(P,w*np.interp(np.linspace(0,1,20),[0,.25,.6,.9,1],[.55,1,.8,.35,.1]),flat=((s*.35,-.25,.9),.65),groove=(4,.0045)),.0022)
# flat back, a hair behind the plaster
D[:]=np.maximum(D,-(np.broadcast_to(gz,shape)+.004))
D=ndi.gaussian_filter(D,.6).astype(np.float32)
V,F,_,_=measure.marching_cubes(D,0,spacing=(h,)*3); V+=[X[0],Y[0],Z[0]]
F=F[(V[F][:,:,2]>-.003).any(1)]
import trimesh
m=trimesh.Trimesh(V,F,process=True); m=max(m.split(only_watertight=False),key=lambda q:len(q.faces)); V,F=np.array(m.vertices),np.array(m.faces)
print('hi',len(V),len(F))
C0=np.array([0,.005,.135]); K0=np.array([0,.07,.1,.13,.5]); K1=np.array([0,.21,.26,.295,.665])   # the face is stretched while thinning, so that it keeps more of its triangles
def warp(p,a,b): d=p-C0; q=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; return C0+d/q*np.interp(q,a,b)
v,f=fs.simplify(warp(V,K0,K1).astype(np.float32),F.astype(np.int32),target_count=min(TRI,len(F)-1),agg=3); v=warp(v.astype(float),K1,K0)
m=trimesh.Trimesh(v,f,process=True); m.remove_unreferenced_vertices(); v,f=np.array(m.vertices),np.array(m.faces)
idx=((v-[X[0],Y[0],Z[0]])/h).T; g=np.stack([ndi.map_coordinates(a,idx,order=1) for a in np.gradient(ndi.gaussian_filter(D,.5))],1); n=g/np.linalg.norm(g,axis=1,keepdims=True)
if (np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),n[f[:,0]])).mean()<0: f=f[:,::-1]
# cavity: how much of the space just above the surface is metal, at two sizes
occ=(D<0).astype(np.float32); cav=np.zeros(len(v))
for r,w in ((.005,.5),(.014,.5)):
    b=ndi.gaussian_filter(occ,r/h,mode='nearest'); p=((v+n*r*.6-[X[0],Y[0],Z[0]])/h).T; cav+=w*np.clip((ndi.map_coordinates(b,p,order=1,mode='nearest')-.25)/.4,0,1)
cav=np.where((abs(v[:,0])<.034)&(v[:,1]<-.05)&(v[:,1]>-.115)&(v[:,2]<.118)&(v[:,2]>.02)&(n[:,2]>0),np.maximum(cav,np.clip((.125-v[:,2])/.03,0,1)),cav)
print('lo',len(v),len(f),'cav',np.percentile(cav,[5,50,95]),v.min(0),v.max(0))
assert len(v)<65536
SC=.27; out=sys.argv[3] if len(sys.argv)>3 else 'lion.bin'
q=np.round(v/SC*32767).astype('<i2'); c=np.round(cav*255).astype('u1'); nn=np.round(n*127).astype('i1')
with open(out,'wb') as o:
    o.write(struct.pack('<2I',len(v),len(f)*3)); o.write(f.astype('<u2').tobytes()); o.write(q.tobytes())
    o.write(np.concatenate([nn,c[:,None].view('i1')],1).tobytes())
