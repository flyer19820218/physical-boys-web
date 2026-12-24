# Run through build.sh. Reads the first-generation GLB files, never overwrites them.
import json,os,struct,numpy as np,trimesh
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))+'/'
D=ROOT+'assets/biology/digestion3d/'
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'}
def load(f):
    b=open(f,'rb').read();jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);d=b[28+jl:]
    out={}
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(d,CT[a['componentType']],a['count']*n,o)
        return x.reshape(-1,n) if n>1 else x
    for n in j['nodes']:
        if 'mesh' not in n: continue
        p=j['meshes'][n['mesh']]['primitives'][0]
        out[n['name']]=(acc(p['attributes']['POSITION']).astype(float),acc(p['indices']).reshape(-1,3).astype(int))
    return out,j
def bounds_edges(F):
    from collections import Counter
    c=Counter(); 
    for t in F:
        for k in range(3): c[tuple(sorted((t[k],t[(k+1)%3])))]+=1
    return [e for e,n in c.items() if n==1],[e for e,n in c.items() if n>2]
def loops(F):
    be,_=bounds_edges(F);adj={}
    for a,b in be: adj.setdefault(a,[]).append(b);adj.setdefault(b,[]).append(a)
    seen=set();L=[]
    for s in adj:
        if s in seen: continue
        l=[s];seen.add(s);st=[s]
        while st:
            x=st.pop()
            for y in adj[x]:
                if y not in seen: seen.add(y);l.append(y);st.append(y)
        L.append(l)
    return L
