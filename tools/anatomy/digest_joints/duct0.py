from lib import *
fg,_=load(D+'foregut.glb');gl,_=load(D+'glands.glb')
def centre(V,F,a,b,r,it=6,step=1.0):
    d,p=dijkstra(graph(V,F),indices=a,return_predecessors=True);P=[b]
    while P[-1]!=a and p[P[-1]]>=0:P.append(p[P[-1]])
    P=V[P[::-1]]
    for _ in range(it):
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(4,int(s[-1]/step));P=np.array([np.interp(np.linspace(0,s[-1],n),s,P[:,k]) for k in range(3)]).T
        T=cKDTree(V);Q=P.copy()
        for i,q in enumerate(P):
            j=T.query_ball_point(q,r)
            if len(j)>5:Q[i]=V[j].mean(0)
        Q[1:-1]=.25*Q[:-2]+.5*Q[1:-1]+.25*Q[2:];P=Q
    return P
if __name__=='__main__':
    V,F=biggest(*fg['panDuct']);a=V[:,0].argmin();b=V[:,0].argmax();print(V[a],V[b])
    P=centre(V,F,a,b,1.6);T=cKDTree(P);d,i=T.query(V)
    R=np.array([np.percentile(d[(i==k)],20) if (i==k).sum()>4 else np.nan for k in range(len(P))]);print(len(P),np.round(R[::6],2));print(P[::6].round(1).tolist())
    out=d>1.15;e=F[out[F].all(1)];cc=trimesh.graph.connected_components(np.vstack([e[:,:2],e[:,1:]]),nodes=np.where(out)[0])
    br=[]
    for c in cc:
        if len(c)<8: continue
        k=c[d[c].argmin()];t=c[d[c].argmax()];br.append((int(i[k]),V[t].round(2).tolist(),round(float(d[t]),1),len(c)));
    for x in sorted(br):print(x,(np.array(x[1])-P[x[0]]).round(1))
    V,F=gl['bile'];L=oloop(F);a,b=L[0][0],L[1][0];P2=centre(V,F,a,b,2.2);d,i=cKDTree(P2).query(V);print('bile',P2[::3].round(2).tolist());print(np.round([d[i==k].mean() if (i==k).any() else np.nan for k in range(0,len(P2),3)],2))
    np.savez('duct0.npz',pan=P,bile=P2)
    for c in trimesh.Trimesh(*gl['salivaDuct'],process=False).split(only_watertight=False):
        L=oloop(np.asarray(c.faces));print('sal',[np.round(c.vertices[l].mean(0),1).tolist() for l in L],c.bounds.round(1).tolist())
    for c in trimesh.Trimesh(*gl['saliva'],process=False).split(only_watertight=False): print('gland',c.bounds.round(1).tolist(),c.is_watertight)
