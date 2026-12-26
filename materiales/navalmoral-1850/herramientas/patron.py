"""Prenda en reposo (superficie holgada alrededor del cuerpo) y fotogramas del cuerpo pasando del reposo a la postura."""
import humano as H,personas as Q,numpy as np,sys,struct
from scipy.spatial import cKDTree
from scipy.ndimage import binary_fill_holes,gaussian_filter
from skimage.measure import marching_cubes
W,o=H.pesos();b=H.base();CARAS=[f for f,g in zip(b['F'],b['G']) if g=='body'];NF,REP=34,22
def estirar(J,d):
    P=d['pose']
    if P.get('fija') or not all('dir' in P['pie_'+s] and P['pie_'+s]['dir'][2]>.3 for s in 'lr') or P['pelvis'][1]<.7 or P.get('giro',(0,))[0]>30: return
    y=P['pelvis'][1]
    for yy in np.arange(y+.12,y-.05,-.002):
        ok=True
        for s in 'lr':
            Hh=np.array([P['pelvis'][0],yy,P['pelvis'][2]])+H.euler(*P.get('giro',(0,0,0)))@(J['thigh_'+s]-J['pelvis']); L=np.linalg.norm(J['calf_'+s]-J['thigh_'+s])+np.linalg.norm(J['foot_'+s]-J['calf_'+s])
            ok&=np.linalg.norm(np.array(P['pie_'+s]['p'])-Hh)<L*.988
        if ok: break
    P['pelvis']=(P['pelvis'][0],yy,P['pelvis'][2]); print('   pelvis',y,'->',round(yy,3)); d['sube']=yy-y
def tubo(V,J,ropa,alto,v=.0165,bajo=None,manga=None):
    e=alto/1.6; k13=V[:13380]; Wb=W[:13380]; ix=lambda *n:Wb[:,[o.index(q) for q in n]].sum(1)
    pts=[k13]; cs=np.array([f[:4] if len(f)>3 else f+[f[0]] for f in CARAS]); pts+= [k13[cs].mean(1),(k13[cs[:,0]]+k13[cs[:,1]])/2,(k13[cs[:,1]]+k13[cs[:,2]])/2]; w2=np.concatenate([Wb,Wb[cs].mean(1),(Wb[cs[:,0]]+Wb[cs[:,1]])/2,(Wb[cs[:,1]]+Wb[cs[:,2]])/2]); A=np.concatenate(pts)
    bra=w2[:,[o.index(q+s) for s in('_l','_r') for q in('upperarm','lowerarm')]].sum(1)>.5; mano=w2[:,[i for i,q in enumerate(o) if q.startswith(('hand','thumb','index','middle','ring','pinky','head'))]].sum(1)>.4
    tor=A[~bra&~mano&(A[:,1]>J['thigh_l'][1]-.14*e)]; br=A[bra&~mano]
    fr=dict(larga=1.02,corta=.62,sinMangas=.16,faldellin=0,saya=1.55,hombre=1.5,largo=1.5)[ropa] if manga is None else manga; hem=J['calf_l'][1]+dict(larga=-.17,corta=.015,sinMangas=.05,faldellin=-.02,saya=-.30,hombre=-.075,largo=-.33)[ropa]*e if bajo is None else J['calf_l'][1]+bajo*e; cint=J['spine_01'][1]+.055*e
    x0=np.array([-.62*e,hem-.05,-.36*e]); x1=np.array([.62*e,alto*.93,.40*e]); n=((x1-x0)/v).astype(int)+1; g=np.stack(np.meshgrid(*[x0[i]+v*np.arange(n[i]) for i in range(3)],indexing='ij'),-1); p=g.reshape(-1,3)
    dt=cKDTree(tor).query(p)[0]; da0=cKDTree(br).query(p)[0]; f=dict(saya=.013,hombre=.02,largo=.02).get(ropa,.017)*e-np.minimum(dt,.09); pant=ropa in('hombre','largo')
    if fr: f=np.maximum(f,dict(saya=.017,hombre=.03,largo=.03).get(ropa,.026)*e-np.minimum(da0,.09))
    f=f.reshape(n); yh=J['thigh_l'][1]-.01*e; c=k13[(abs(k13[:,1]-yh)<.02*e)&(ix('hand_l','hand_r','lowerarm_l','lowerarm_r')<.3)&(abs(k13[:,0])<.3*e)]; rx=c[:,0].max()+.018*e; zc=(c[:,2].max()+c[:,2].min())/2; rz=(c[:,2].max()-c[:,2].min())/2+.018*e
    t=np.clip((yh-g[...,1])/(yh-hem),0,1.2); vu=dict(larga=(1.30,1.62),corta=(1.32,1.6),sinMangas=(1.3,1.55),faldellin=(1.42,1.9),saya=(1.62,2.05),hombre=(1,1),largo=(1,1))[ropa]
    r=np.sqrt((g[...,0]/(rx*(1+(vu[0]+(.3 if bajo is not None else 0)-1)*t)))**2+((g[...,2]-zc)/(rz*(1+(vu[1]+(.35 if bajo is not None else 0)-1)*t)))**2); f=np.maximum(f,np.where(g[...,1]<yh+.03,(1-r)*rz,-1)) if not pant else f
    if pant:
        pier=w2[:,[o.index(q+s) for s in('_l','_r') for q in('thigh','calf')]].sum(1)>.5; dl=cKDTree(A[pier&(A[:,1]>hem-.06)]).query(p)[0].reshape(n); f=np.maximum(f,(.021 if ropa=='hombre' else .026)*e-np.minimum(dl,.09))
    full=binary_fill_holes(f>0); f=np.where(full&(f<=0),.02,f); f=np.where(full,np.maximum(f,.0),f); 
    for k in range(n[1]): full[:,k]=binary_fill_holes(full[:,k])
    f=np.where(full&(f<.004),.012,f); f=gaussian_filter(np.clip(f,-.03,.03),1.1)
    corte=g[...,1]-hem
    if ropa=='faldellin': corte=np.minimum(corte,cint-g[...,1])
    else:
        N=J['neck_01']+np.array([0,.012*e,.012*e]); corte=np.minimum(corte,np.sqrt((g[...,0]-N[0])**2+((g[...,1]-N[1])*.92)**2+(g[...,2]-N[2])**2)-.093*e); corte=np.minimum(corte,N[1]+.012*e-g[...,1])
        for s in 'lr': S=J['upperarm_'+s];u=J['lowerarm_'+s]-S;l=np.linalg.norm(u);corte=np.minimum(corte,np.where(g[...,0]*u[0]>0,np.maximum(fr*l-((g-S)@(u/l)),(da0-dt).reshape(n)+(0 if fr>.3 else .012)),1))
    from scipy.ndimage import map_coordinates as mc
    M,T,_,_=marching_cubes(f,0.); M=M*v+x0; T=T.astype(int)
    if True: # alisado previo y corte por la línea exacta
        c=mc(corte,((M-x0)/v).T,order=1,mode='nearest'); ed=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); ed=np.unique(ed,axis=0); cr=ed[c[ed[:,0]]*c[ed[:,1]]<0]; t=c[cr[:,0]]/(c[cr[:,0]]-c[cr[:,1]])
        for cual,m in((0,t<.3),(1,t>.7)): # vértices casi en la línea: se llevan a ella
            e2=cr[m]; i=e2[:,cual]; j=e2[:,1-cual]; tt=(t[m] if cual==0 else 1-t[m])[:,None]; M[i]=M[i]+(M[j]-M[i])*tt; c[i]=0
        cr=ed[c[ed[:,0]]*c[ed[:,1]]<0]; t=(c[cr[:,0]]/(c[cr[:,0]]-c[cr[:,1]]))[:,None]; nid={(int(a),int(b)):len(M)+k for k,(a,b) in enumerate(cr)}; M=np.concatenate([M,M[cr[:,0]]*(1-t)+M[cr[:,1]]*t]); out=[]
        for tri in T:
            s3=c[tri]
            if (s3<=0).all(): continue
            if (s3>=0).all(): out.append(tri.tolist()); continue
            pol=[]
            for k in range(3):
                i,j=int(tri[k]),int(tri[(k+1)%3])
                if c[i]>=0: pol.append(i)
                if c[i]*c[j]<0: pol.append(nid[(min(i,j),max(i,j))])
            for k in range(1,len(pol)-1): out.append([pol[0],pol[k],pol[k+1]])
        T=np.array(out)
    # mayor componente conexa
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    lab=cc(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(len(M),)*2),directed=False)[1]; T=T[lab[T[:,0]]==np.bincount(lab[T[:,0]]).argmax()]; us,inv=np.unique(T,return_inverse=True); M=M[us];T=inv.reshape(-1,3)
    for _ in range(3): # alisa la rejilla
        S=np.zeros_like(M);c=np.zeros(len(M));
        for a,b2 in((0,1),(1,2),(2,0)): np.add.at(S,T[:,a],M[T[:,b2]]);np.add.at(c,T[:,a],1);np.add.at(S,T[:,b2],M[T[:,a]]);np.add.at(c,T[:,b2],1)
        ed=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);uq,ct=np.unique(ed,axis=0,return_counts=True);bo=np.zeros(len(M),bool);bo[uq[ct==1].ravel()]=True
        S2=S/c[:,None];M=np.where(bo[:,None],M,M*.5+S2*.5)
    return M,T,bo,cint
def pc2(f,A):
    with open(f,'wb') as h: h.write(struct.pack('<12siiffi',b'POINTCACHE2\0',1,A.shape[1],0.,1.,A.shape[0])); h.write(A.astype('<f4').tobytes())
def hacer(n):
    d=Q.P[n]; V=H.cuerpo(d['sexo'],d['edad'],d['musculo'],d['peso'],Q.CARA[d['cara']],d['alto']); J=H.articulaciones(V); estirar(J,d); G,X=H.posar(J,d['pose'],d['alto'])
    M,T,bo,cint=tubo(V,J,d['ropa'],d['alto'],bajo=d.get('bajo'),manga=d.get('manga')); dd,ii=cKDTree(V[:13380]).query(M,k=8); wt=1/(dd+.004)**2; Wm=(W[:13380][ii]*wt[...,None]).sum(1)/wt.sum(1)[:,None]
    fal=[o.index(q) for q in('thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r')]; pel=o.index('pelvis'); k=np.clip((J['thigh_l'][1]+.02-M[:,1])/.12,0,1)[:,None]*(.35 if d['ropa'] not in('hombre','largo') else 0)   # la falda sigue en parte a la cadera
    Wm[:,pel]+=(Wm[:,fal]*k).sum(1); Wm[:,fal]*=1-k
    A,B=[],[]
    for t in range(NF+REP):
        s=min(1,t/NF); s=s*s*(3-2*s); g,x=H.interpola(J,G,X,s); A.append(H.deformar(V[:13380],W[:13380],o,J,g,x)); B.append(H.deformar(M,Wm,o,J,g,x))
    K=H.deformar(V,W,o,J,G,X); pc2(f'c_{n}.pc2',np.array(A)); pc2(f't_{n}.pc2',np.array(B))
    ban=np.exp(-((M[:,1]-(cint-(.025 if d['ropa']=='faldellin' else 0)))/.022)**2)*(1 if d['ropa']=='faldellin' else .9)
    np.savez(f'out_{n}.npz',V=V,K=K,o=o,X=np.array([X[a] for a in o]),G=np.array([G[a] for a in o]),M=M,T=T,bo=bo,ban=ban,cint=cint,Wm=Wm,ropa=d['ropa'],sube=d.get('sube',0)); print(n,'prenda',len(M),len(T))
if __name__=='__main__':
    for n in sys.argv[1:]: hacer(n)
