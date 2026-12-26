"""Calzado en reposo: superficie lisa a unos milímetros del pie (los dedos quedan dentro), con suela plana. Zapato bajo o botín."""
import humano as H,personas as Q,numpy as np,sys
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,binary_fill_holes,binary_dilation
from skimage.measure import marching_cubes
import fast_simplification as fs
Wt,o=H.pesos()
def alto(d): return d.get('bota',.17 if d['ropa']=='hombre' else .035)
def hacer(n):
    d=Q.P[n];V=H.cuerpo(d['sexo'],d['edad'],d['musculo'],d['peso'],Q.CARA[d['cara']],d['alto']);J=H.articulaciones(V);e=d['alto']/1.6 if d['edad']>.3 else .93;top=alto(d);S={}
    Vb=V[:13380];Wb=Wt[:13380];b=H.base();Fq=np.array([f if len(f)==4 else f+[f[-1]] for f,gg in zip(b['F'],b['G']) if gg=='body' and max(f)<13380])
    u,w=np.meshgrid(np.linspace(0,1,5),np.linspace(0,1,5));u=u.ravel()[:,None,None];w=w.ravel()[:,None,None];q=Vb[Fq];Ws=Wb[Fq]
    Vd=((1-u)*(1-w)*q[None,:,0]+u*(1-w)*q[None,:,1]+u*w*q[None,:,2]+(1-u)*w*q[None,:,3]).reshape(-1,3);Wd=np.repeat(Ws.mean(1)[None],25,0).reshape(-1,Ws.shape[-1])
    for sd in 'lr':
        yt=J['foot_'+sd][1];ytop=yt+top*e;m=(Wd[:,[o.index(h+'_'+sd) for h in('foot','ball','calf')]].sum(1)>.5)&(Vd[:,1]<ytop+.04);Pf=Vd[m];v=.005;lo=Pf.min(0)-.03;hi=Pf.max(0)+.03;nn=((hi-lo)/v).astype(int)+1
        g=np.stack(np.meshgrid(*[lo[k]+v*np.arange(nn[k]) for k in range(3)],indexing='ij'),-1);dd=cKDTree(Pf).query(g.reshape(-1,3))[0].reshape(nn);oc=binary_fill_holes(dd<.010*e)
        for k in range(nn[1]): oc[:,k]=binary_fill_holes(binary_dilation(oc[:,k],iterations=1))
        oc&=(g[...,1]>-.006)&(g[...,1]<ytop);f=gaussian_filter(np.where(oc,1.,-1.),1.15);f[:,g[0,:,0,1]<-.007]=-1;M,T,_,_=marching_cubes(f,0.);M=M*v+lo;M,T=fs.simplify(M.astype(np.float32),T.astype(np.int32),target_count=1000 if top>.1 else 650)
        S[sd+'M']=M.astype(float);S[sd+'T']=T.astype(int)
    np.savez(f'zap_{n}.npz',top=top,**S);print('zapatos',n,len(S['lT']),len(S['rT']))
if __name__=='__main__':
    for n in sys.argv[1:]: hacer(n)
