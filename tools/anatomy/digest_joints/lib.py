from io3d import *
import igl,pymeshlab,manifold3d,scipy.sparse as sp
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
def pdist(P,V,F):
    return np.sqrt(igl.point_mesh_squared_distance(np.asarray(P,float),np.asarray(V,float),np.asarray(F,np.int64))[0])
def write_glb(path,meshes,gen='Physical Boys | Digestive atlas, smooth joints v2',attrs=None,extras=None):
    CR='Z-Anatomy / BodyParts3D © The Database Center for Life Science, adapted by Svitylo and Physical Boys, CC BY-SA 4.0. See sources.md.'
    j=dict(asset=dict(version='2.0',generator=gen,copyright=CR),scene=0,scenes=[dict(nodes=list(range(len(meshes))))],nodes=[],meshes=[],accessors=[],bufferViews=[],buffers=[]);b=b''
    def add(x,tgt,typ,mm=False):
        nonlocal b
        x=np.ascontiguousarray(x);j['bufferViews'].append(dict(buffer=0,byteOffset=len(b),byteLength=x.nbytes,target=tgt))
        a=dict(bufferView=len(j['bufferViews'])-1,componentType={'f4':5126,'u2':5123,'u4':5125}[x.dtype.str[1:]],count=len(x),type=typ)
        if mm:a.update(min=[float(v) for v in x.min(0)],max=[float(v) for v in x.max(0)])
        b+=x.tobytes();b+=b'\0'*(-len(b)%4);j['accessors'].append(a);return len(j['accessors'])-1
    for i,(n,(V,F)) in enumerate(meshes.items()):
        p=add(V.astype('f4'),34962,'VEC3',True);k=add(F.reshape(-1).astype('u2' if len(V)<65536 else 'u4'),34963,'SCALAR')
        at={'POSITION':p}
        for an,(x) in (attrs or {}).get(n,{}).items():
            at[an]=add(x.astype('f4'),34962,'SCALAR' if x.ndim==1 else 'VEC%d'%x.shape[1])
        j['nodes'].append(dict(name=n,mesh=i,**({'extras':extras[n]} if extras and n in extras else {})));j['meshes'].append(dict(name=n,primitives=[dict(attributes=at,indices=k)]))
    j['buffers']=[dict(byteLength=len(b))];s=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(b))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(b),b'BIN\0')+b)
def compact(V,F):
    u,i=np.unique(F.reshape(-1),return_inverse=True);return V[u],i.reshape(-1,3)
def weld(V,F,tol=1e-4):
    k=np.round(V/tol).astype(np.int64);_,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
    F=inv[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])];return compact(V[i],F)
def join(*ms):
    Vs=[];Fs=[];o=0
    for V,F in ms: Vs.append(V);Fs.append(F+o);o+=len(V)
    return np.vstack(Vs),np.vstack(Fs)
def graph(V,F):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);w=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1)
    e2=np.sort(e,axis=1);_,i=np.unique(e2,axis=0,return_index=True);e=e2[i];w=w[i]+1e-9
    return sp.coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(V),)*2).tocsr()
def geo(V,F,src):
    return dijkstra(graph(V,F),indices=list(src),min_only=True)
def oloop(F,pick=None):
    """ordered boundary loops following face orientation"""
    d={}
    ed=set(map(tuple,np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]).tolist()))
    nx={a:b for a,b in ed if (b,a) not in ed}
    out=[];seen=set()
    for s in list(nx):
        if s in seen: continue
        l=[];x=s
        while x not in seen and x in nx: seen.add(x);l.append(x);x=nx[x]
        out.append(l)
    return out
def zipper(V,la,lb):
    """la, lb ordered along their own face orientation (opposite around the tube)"""
    A=list(la);B=list(lb)[::-1]
    k=np.argmin(np.linalg.norm(V[B]-V[A[0]],axis=1));B=B[k:]+B[:k]
    # choose rotation minimising total distance
    best=None
    def arc(L):
        P=V[L+[L[0]]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];return s/s[-1]
    sa=arc(A)
    for r in range(len(B)):
        b=B[r:]+B[:r];sb=arc(b);q=np.array([np.interp(sa[:-1],sb,V[b+[b[0]]][:,k]) for k in range(3)]).T
        c=((q-V[A])**2).sum()
        if best is None or c<best[0]:best=(c,b,sb)
    _,B,sb=best;i=j=0;F=[];n,m=len(A),len(B)
    while i<n or j<m:
        a,b=A[i%n],B[j%m]
        if j>=m or (i<n and sa[i+1]<=sb[j+1]): F.append((A[(i+1)%n],a,b));i+=1
        else: F.append((a,b,B[(j+1)%m]));j+=1
    return np.array(F)
def remesh(V,F,length,sel=None,it=8,adaptive=False):
    ms=pymeshlab.MeshSet();q=np.zeros(len(F)) if sel is None else sel.astype(float)
    ms.add_mesh(pymeshlab.Mesh(V,F.astype(np.int32),f_scalar_array=q))
    if sel is not None: ms.compute_selection_by_condition_per_face(condselect='fq>0.5')
    ms.meshing_isotropic_explicit_remeshing(iterations=it,targetlen=pymeshlab.PureValue(length),featuredeg=180,selectedonly=sel is not None,checksurfdist=False,adaptive=adaptive,reprojectflag=True)
    m=ms.current_mesh();return m.vertex_matrix().copy(),m.face_matrix().astype(int).copy()
def fair(V,F,free,k=2,soft=None):
    """solve bilaplacian on free vertices, C1 to the fixed remainder"""
    b=np.where(~free)[0]
    L=igl.cotmatrix(V,F);M=igl.massmatrix(V,F,igl.MASSMATRIX_TYPE_VORONOI);Mi=sp.diags(1/np.maximum(M.diagonal(),1e-9))
    Q=(L@Mi@L) if k==2 else -L
    f=np.where(free)[0]
    A=Q[f][:,f].tocsc();rhs=-Q[f][:,b]@V[b]
    if soft is not None:
        W=sp.diags(soft[f]*M.diagonal()[f]);A=A+W;rhs=rhs+W@V[f]
    W2=V.copy()
    if not len(f): return W2
    e=1e-9*abs(A.diagonal()).mean();A=(A+sp.diags(np.full(len(f),e))).tocsc();rhs=rhs+e*V[f]
    W2[f]=sp.linalg.splu(A).solve(rhs);return W2
def bnd(F,n):
    be,_=bounds_edges(F);m=np.zeros(n,bool);m[[x for e in be for x in e]]=True;return m
def smooth(V,F,mask=None,lam=.5,mu=-.52,it=10):
    G=graph(V,F).copy();G.data[:]=1;d=np.asarray(G.sum(1)).ravel();P=sp.diags(1/np.maximum(d,1))@G
    fr=np.ones(len(V)) if mask is None else mask.astype(float);fr=fr[:,None]*(~bnd(F,len(V)))[:,None]
    for _ in range(it):
        V=V+lam*fr*(P@V-V);V=V+mu*fr*(P@V-V)
    return V
def solid(V,F):
    m=manifold3d.Manifold(manifold3d.Mesh(vert_properties=V.astype('f4'),tri_verts=F.astype('u4')));assert m.status()==manifold3d.Error.NoError,m.status();return m
def unsolid(m):
    g=m.to_mesh();return np.array(g.vert_properties)[:,:3].astype(float),np.array(g.tri_verts).astype(int)
def cap(V,F,push=0):
    """close every boundary loop with a centre fan pushed outward along the tube"""
    V=V.copy();F=F.copy()
    for l in oloop(F):
        c=V[l].mean(0);n=np.zeros(3)
        for a,b in zip(l,l[1:]+l[:1]): n+=np.cross(V[b]-c,V[a]-c)   # outward normal of the cap
        n/=np.linalg.norm(n)
        if push:
            o=len(V);V=np.vstack([V,V[l]+n*push,[c+n*push]]);m=len(l)
            Q=[]
            for i in range(m):
                a,b=l[i],l[(i+1)%m];a2,b2=o+i,o+(i+1)%m
                Q+=[(b,a,a2),(b,a2,b2),(b2,a2,o+m)]
            F=np.vstack([F,Q])
        else:
            o=len(V);V=np.vstack([V,[c]]);F=np.vstack([F,[(b,a,o) for a,b in zip(l,l[1:]+l[:1])]])
    return V,F
def report(n,V,F):
    t=trimesh.Trimesh(V,F,process=False);print(n,len(V),len(F),'wt',t.is_watertight,'wind',t.is_winding_consistent,'loops',[len(l) for l in loops(F)],'nm',len(bounds_edges(F)[1]),'vol',round(t.volume),'edge',round(t.edges_unique_length.mean(),2),round(t.edges_unique_length.max(),2))
def biggest(V,F,keep=None):
    t=trimesh.Trimesh(V,F,process=False);cc=trimesh.graph.connected_components(t.face_adjacency,nodes=np.arange(len(F)))
    c=max(cc,key=len);return compact(V,F[c])
def ring_of(V,F,c):
    return min(oloop(F),key=lambda l:np.linalg.norm(V[l].mean(0)-c))
def near_faces(V,F,src,d):
    g=geo(V,F,src);return g[F].min(1)<d
def cutback(V,F,c,cut,res,zone):
    l=ring_of(V,F,c);V,F=remesh(V,F,res,near_faces(V,F,l,zone))
    l=ring_of(V,F,c)
    if cut>0:
        g=geo(V,F,l);V,F=biggest(V,F[g[F].min(1)>cut])
        # drop ears: vertices joined to the rim by a single triangle
        for _ in range(3):
            b=bnd(F,len(V));bad=b[F].all(1);F=F[~bad];V,F=biggest(V,F)
    return V,F
def tubejoin(A,B,c,cut=6,res=2.5,zone=26,fairw=16,rounds=2,cb=None,ell=None):
    c=np.asarray(c,float)
    A=cutback(*A,c,cut,res,zone);B=cutback(*B,c,cut if cb is None else cb,res,zone)
    la=ring_of(*A,c);lb=ring_of(*B,c);n=len(A[0]);V,F=join(A,B)
    lb=[i+n for i in lb];Z=zipper(V,la,lb);F=np.vstack([F,Z])
    seam=V[la+lb];return blendzone(V,F,seam,res,zone,fairw,rounds,ell)
def blendzone(V,F,seam,res,zone,fairw,rounds=2,ell=None):
    T=cKDTree(seam)
    for r in range(rounds):
        def dist():
            d,_=T.query(V);s=np.where(d<res*.8)[0]
            if not len(s): s=[int(d.argmin())]
            return geo(V,F,s)
        g=dist();V,F=remesh(V,F,res,g[F].min(1)<fairw+res*2,it=6)
        g=dist();free=(g<fairw)&~bnd(F,len(V));V=fair(V,F,free,soft=None if ell is None else np.full(len(V),ell**-4.))
    return V,F
def unionjoin(A,B,res=2.5,zone=26,fairw=12,rounds=2,c=None,R=None):
    a=solid(*cap(*A)) if len(oloop(A[1])) else solid(*A);b=solid(*cap(*B)) if len(oloop(B[1])) else solid(*B)
    V,F=weld(*unsolid(a+b),tol=1e-3)
    da=pdist(V,*unsolid(a));db=pdist(V,*unsolid(b))
    s=V[(da<2e-3)&(db<2e-3)]
    if c is not None: s=s[np.linalg.norm(s-np.asarray(c),axis=1)<R]
    # densify the seam polyline cloud a little
    V,F=blendzone(V,F,s,res,zone,fairw,rounds);return V,F,s
def polish(V,F,seam,w,it=6,lam=.45):
    d=cKDTree(seam).query(V)[0];m=np.clip(1.6-1.6*d/w,0,1);m=m*m*(3-2*m)
    return smooth(V,F,m,lam=lam,mu=-lam*1.03,it=it)
def loopsub(V,F,n=1):
    for _ in range(n): V,F=trimesh.remesh.subdivide_loop(V,F,iterations=1)
    return np.asarray(V),np.asarray(F)
def label(V,F,srcs):
    """nearest source surface per face, then majority filtered into connected areas"""
    c=V[F].mean(1);d=np.array([pdist(c,*s) for s in srcs]).T
    lab=d.argmin(1);adj=trimesh.Trimesh(V,F,process=False).face_adjacency;n=len(F);k=len(srcs)
    A=sp.coo_matrix((np.ones(2*len(adj)),(np.r_[adj[:,0],adj[:,1]],np.r_[adj[:,1],adj[:,0]])),shape=(n,n)).tocsr()+1.5*sp.eye(n)
    S=np.eye(k)[lab]
    for _ in range(30):
        S=A@S;S/=S.sum(1,keepdims=True)
    lab=S.argmax(1)
    for i in range(k):   # drop islands
        idx=np.where(lab==i)[0]
        if not len(idx): continue
        m=np.zeros(n,bool);m[idx]=1;e=adj[m[adj].all(1)]
        cc=sorted(trimesh.graph.connected_components(e,nodes=idx),key=len)
        for c in cc[:-1]:
            s=S[c].copy();s[:,i]=-1;lab[c]=s.argmax(1)
    return lab
def inflate(V,F,c,amt,w):
    n=np.asarray(trimesh.Trimesh(V,F,process=False).vertex_normals)
    d=np.linalg.norm(V-np.asarray(c),axis=1);m=np.clip(1-d/w,0,1);m=m*m*(3-2*m)
    m=m*(np.sqrt(np.maximum(0,1-(d/w)**2))>0);return V+n*(amt*m)[:,None]
def section_at(V,F,c,ax):
    s=trimesh.Trimesh(V,F,process=False).section(plane_origin=c,plane_normal=ax)
    best=min(s.discrete,key=lambda p:np.linalg.norm(p.mean(0)-c));q=best.mean(0);r=np.linalg.norm(best-q,axis=1);return q.round(2),r.min().round(2),r.mean().round(2),np.linalg.norm(best-c,axis=1).min().round(2)
def sweep(C,sides=10,step=1.3,caps=(True,True)):
    """parallel-transport tube; ring spacing follows the local radius; hemispherical ends. C: n x (x,y,z,r) dense"""
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C[:,:3],axis=0),axis=1))];q=[0.]
    while q[-1]<s[-1]: q.append(q[-1]+step*np.interp(q[-1],s,C[:,3]))
    q=np.array(q)*s[-1]/q[-1];X=np.array([np.interp(q,s,C[:,k]) for k in range(4)]).T
    T=np.gradient(X[:,:3],axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    def dome(x,t):
        r=x[3];return [np.r_[x[:3]+t*r*np.sin(a),r*np.cos(a)] for a in (.45,.85,1.2)],x[:3]+t*r
    pts=[*X];tg=[*T];tips=[None,None]
    if caps[1]: d,tips[1]=dome(X[-1],T[-1]);pts+=d;tg+=[T[-1]]*3
    if caps[0]: d,tips[0]=dome(X[0],-T[0]);pts=d[::-1]+pts;tg=[T[0]]*3+tg
    P=np.array(pts);T=np.array(tg);a=np.cross(T[0],[.3,.5,.81]);a/=np.linalg.norm(a);V=[];ph=np.arange(sides)*2*np.pi/sides
    for p,t in zip(P,T):
        a=a-t*(a@t);a/=np.linalg.norm(a);b=np.cross(t,a);V.append(p[:3]+p[3]*(np.cos(ph)[:,None]*a+np.sin(ph)[:,None]*b))
    n=len(P);V=np.vstack(V);F=[]
    for i in range(n-1):
        for j in range(sides):
            k=i*sides+j;l=i*sides+(j+1)%sides;F+=[(k,l,l+sides),(k,l+sides,k+sides)]
    if caps[0]: V=np.vstack([V,tips[0]]);F+=[(len(V)-1,(j+1)%sides,j) for j in range(sides)]
    if caps[1]: V=np.vstack([V,tips[1]]);o=(n-1)*sides;F+=[(len(V)-1,o+j,o+(j+1)%sides) for j in range(sides)]
    return V,np.array(F)
