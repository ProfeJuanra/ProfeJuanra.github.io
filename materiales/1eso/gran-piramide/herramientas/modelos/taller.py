"""Objetos de la escena, con formas de taller: piedra piqueteada, madera sin escuadrar, barro a mano, cestería cosida. Metros, Y arriba."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
from pelo import nverts,nor
from animales_util import ruido,lin
from scipy.interpolate import CubicSpline
S={};rg=np.random.default_rng(12)
def guarda(n,partes,mat,**k):
    P=[];N=[];C=[];U=[];T=[];o=0
    for p in partes: P.append(p[0]);N.append(p[1]);C.append(p[2]);U.append(p[3]);T.append(np.asarray(p[4])+o);o+=len(p[0])
    n=n+'.'+mat
    for a,v in zip('pncut',map(np.concatenate,(P,N,C,U,T))): S[n+'|'+a]=v
    for a,v in k.items(): S[n+'|'+a]=np.array(v)
    print(n,o,len(S[n+'|t']))
def sdf(f,lo,hi,v,tri,col,uvs=6.):
    lo,hi=np.array(lo,float),np.array(hi,float);n=((hi-lo)/v).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+v*np.arange(n[i]) for i in range(3)],indexing='ij'),-1);M,T,_,_=marching_cubes(f(g),0.,spacing=(v,)*3);M=M+lo;N=nverts(M,T)
    if ((M-M.mean(0))*N).sum()<0:T=T[:,::-1]
    if len(T)>tri: M,T=fs.simplify(M.astype(np.float32),T.astype(np.int32),target_count=tri);M=M.astype(float)
    return caja_uv(M,T,col,uvs)
def caja_uv(M,T,col,uvs): # UV por la cara dominante, separando vértices
    f=np.cross(M[T[:,1]]-M[T[:,0]],M[T[:,2]]-M[T[:,0]]);e=np.abs(f).argmax(1);N=nverts(M,T);k=T*3+e[:,None];u,inv=np.unique(k.ravel(),return_inverse=True);v,ej=u//3,u%3;P=M[v];uv=np.where((ej==0)[:,None],P[:,[2,1]],np.where((ej==1)[:,None],P[:,[0,2]],P[:,[0,1]]))*uvs/6.
    return P,N[v],col(P,N[v]),uv,inv.reshape(-1,3)
def plano(h,man=.14,f=11.):
    c=lin(h);return lambda P,N:np.clip(c*(1+man*ruido(P,f,3)*1.3)[:,None],0,1)
def tubo(C,r,lados,col,vv=1.,tapas=True,irr=0.,semi=0):
    C=np.asarray(C,float);t=nor(np.gradient(C,axis=0));u=nor(np.cross(t,[.31,.2,.93] if abs(t[0][2])<.8 else [1,.2,.1]));
    for i in range(1,len(C)): u[i]=nor(u[i-1]-t[i]*(u[i-1]@t[i]))
    w=np.cross(t,u);a=np.linspace(0,2*np.pi,lados+1);r=np.broadcast_to(r,(len(C),));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];n=np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*w[:,None];rr=r[:,None]*np.ones(lados+1)
    if irr: q=ruido(C[:,None]+n*r[:,None,None]+semi*3.1,18,2)*irr;q[:,-1]=q[:,0];rr=rr*(1+q)
    P=(C[:,None]+n*rr[...,None]).reshape(-1,3);uv=np.stack([np.tile(a/(2*np.pi)*max(1,round(2*np.pi*r.mean()*4))/4.,len(C)),np.repeat(L*vv,lados+1)],1);j=(np.arange(len(C)-1)[:,None]*(lados+1)+np.arange(lados)).ravel();m=lados+1;T=np.concatenate([np.stack([j,j+1,j+m+1],1),np.stack([j,j+m+1,j+m],1)]);N=n.reshape(-1,3);Cc=col(P,N)
    if tapas:
        for i,s in((0,-1),(len(C)-1,1)):
            k=len(P);b=C[i]+n[i]*rr[i][:,None];P=np.concatenate([P,b,C[i][None]]);N=np.concatenate([N,np.tile(t[i]*s,(m+1,1))]);uv=np.concatenate([uv,np.c_[np.cos(a),np.sin(a)]*r[i]+.5,[[.5,.5]]]);Cc=np.concatenate([Cc,np.tile(lin('a98a5e'),(m+1,1))]);q=np.arange(lados)+k;T=np.concatenate([T,np.stack([q,q+1,np.full(lados,k+m)],1)[:,::-1 if s<0 else 1]])
    # orientación
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);mal=(f*N[T].sum(1)).sum(1)<0;T=T.copy();T[mal]=T[mal][:,::-1];return P,N,Cc,uv,T
def recta(a,b,n=8,comba=0.,s=0):
    t=np.linspace(0,1,n)[:,None];P=np.array(a)*(1-t)+np.array(b)*t;r=np.random.default_rng(s);d=nor(np.cross(np.array(b)-a,r.normal(size=3)));return P+d*np.sin(t*np.pi)*comba+np.stack([ruido(np.c_[t*2+s,t*0,t*0+k],3,1).ravel() for k in range(3)],1)*comba*.5
def elip(p,c,r): return (np.linalg.norm((p-c)/r,axis=-1)-1)*min(r)
def smax(a,b,k): h=np.clip(.5-.5*(b-a)/k,0,1);return b+(a-b)*h+k*h*(1-h)
def gira(p,R,t=(0,0,0)): return (p[0]@np.array(R).T+t,p[1]@np.array(R).T)+tuple(p[2:])
def ej(a,g): from humano import eje; return eje(a,np.radians(g))
