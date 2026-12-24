"""Oclusión ambiental por vértice de un npz de mallas ('nombre|p','|n','|t','|c'): multiplica el color. blender -b -P ao.py -- archivo.npz [distancia] [suelo 0/1]"""
import sys,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];d=dict(np.load(a[0]));dist=float(a[1]) if len(a)>1 else .5
rng=np.random.default_rng(1);u=rng.random((56,2));f=2*np.pi*u[:,0];s=np.sqrt(u[:,1]);L=np.stack([s*np.cos(f),s*np.sin(f),np.sqrt(1-u[:,1])],1)
for n in sorted({k.split('|')[0] for k in d}):
    P,N,T=d[n+'|p'].astype(float),d[n+'|n'].astype(float),d[n+'|t'];q=float(d.get(n+'|dist',dist));su=float(d.get(n+'|suelo',1));bv=BVHTree.FromPolygons([Vector(p) for p in P],T.tolist());r=np.ones(len(P))
    for i,(p,k) in enumerate(zip(P,N)):
        k=k/max(1e-9,np.linalg.norm(k));t=np.cross(k,[0,1,0] if abs(k[1])<.9 else [1,0,0]);t/=np.linalg.norm(t);D=L@np.stack([t,np.cross(k,t),k]);o=Vector(p+k*.003);x=0
        for v in D:
            h=bv.ray_cast(o,Vector(v),q);y=h[3] if h[0] is not None else q
            if su and v[1]<-.05: y=min(y,max(0.,p[1])/-v[1])
            x+=min(1,y/q)**.6
        r[i]=x/56
    d[n+'|c']=d[n+'|c']*(np.clip(r,0,1)**float(d.get(n+'|fuerza',1.4)))[:,None]
d={k:v for k,v in d.items() if k.split('|')[1] not in('dist','suelo','fuerza')};np.savez(a[0].replace('.npz','_ao.npz'),**d);print('AO',len(d))
