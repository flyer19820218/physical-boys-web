from io3d import *
import igl
C,_=load(D+'colon.glb')
import scipy.sparse as sp
def sheets(V,F,ang=50):
    t=trimesh.Trimesh(V,F,process=False)
    adj=t.face_adjacency;a=t.face_adjacency_angles
    keep=a<np.radians(ang)
    cc=trimesh.graph.connected_components(adj[keep],nodes=np.arange(len(F)))
    cc=sorted(cc,key=len,reverse=True)
    return t,cc
if __name__=='__main__':
    for n,(V,F) in C.items():
        for ang in (40,55,70):
            t,cc=sheets(V,F,ang);print(n,ang,[len(c) for c in cc][:10])
        for c in cc[:4]:
            f=F[c];L=loops(f);
            r=trimesh.ray.ray_triangle.RayMeshIntersector(t)
            o=t.triangles_center[c]+t.face_normals[c]*.05
            hit=r.intersects_any(o,t.face_normals[c]).mean()
            print('   ',len(c),'hit',round(hit,2),[(len(l),np.round(V[l].mean(0),1).tolist(),round(float(np.linalg.norm(V[l]-V[l].mean(0),axis=1).mean()),1)) for l in L])
