"""Pelo y barba con mechones (cintas con textura) que nacen del cuero cabelludo, caen por su peso y no atraviesan el cuerpo."""
import numpy as np
from scipy.spatial import cKDTree
def nor(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def nverts(P,T):
    n=np.zeros_like(P); f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3): np.add.at(n,T[:,k],f)
    return nor(n)
class Pelo:
    def __init__(s,V,K,TT,telaV,telaT,Rh,Xh,Jh,esc,semilla):
        """V reposo, K en postura, TT triángulos del cuerpo; Rh/Xh giro y posición del hueso de la cabeza, Jh su posición en reposo."""
        s.r=np.random.default_rng(semilla); s.V,s.K,s.Rh,s.Xh,s.Jh,s.e=V,K,Rh,Xh,Jh,esc; s.TT=TT; s.NV=nverts(V,TT); s.NK=nverts(K,TT)
        us=np.unique(TT); P=K[us];N=s.NK[us]
        if telaV is not None: P=np.concatenate([P,telaV]);N=np.concatenate([N,nverts(telaV,telaT)])
        s.P,s.N=P,N; s.T=cKDTree(P); s.ojo=np.array([V[14598:14670].mean(0),V[14670:14742].mean(0)]).mean(0); s.c=[]; s.tubos=[]
        hv=V[us][V[us][:,1]>s.ojo[1]-.03*esc]; s.cen=np.array([0,s.ojo[1]+.03*esc,(hv[:,2].max()+hv[:,2].min())/2-.005]); s.alto=hv[:,1].max(); s.atras=hv[:,2].min()
    def mundo(s,p): return s.Xh+(np.asarray(p)-s.Jh)@s.Rh.T
    def dirm(s,d): return np.asarray(d)@s.Rh.T
    def cuero(s,p,linea=0.,entradas=0.):
        """>0 dentro de la zona con pelo (coordenadas de reposo), en metros aprox."""
        e=s.e; a=np.abs(np.arctan2(p[:,0],p[:,2]-s.cen[2])); y=p[:,1]-s.ojo[1]
        lim=np.interp(a,[0,.45,.80,1.15,1.35,1.62,1.9,2.4,3.15],np.array([.060+linea,.058+linea+entradas,.044+linea*.7+entradas,.026,-.012,-.008,.004,-.045,-.058]))*e
        return y-lim
    def nacer(s,n,reg,k=1.):
        t=s.TT; c=s.V[t].mean(1); m=reg(c)>0; t=t[m]; A=np.linalg.norm(np.cross(s.V[t[:,1]]-s.V[t[:,0]],s.V[t[:,2]]-s.V[t[:,0]]),axis=1); i=s.r.choice(len(t),n,p=A/A.sum()); u=s.r.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; w=np.stack([1-u.sum(1),u[:,0],u[:,1]],1)[...,None]
        return (s.V[t[i]]*w).sum(1),(s.K[t[i]]*w).sum(1),nor((s.NK[t[i]]*w).sum(1))
    def mechas(s,V0,K0,N0,campo,largo,seg,ancho,sube=.35,capa=.006,peso=.0,rizo=0.,tono=0.,afina=.5,dur=1.,suelta=1.,raiz=.75):
        """campo(p_reposo_aprox, k)-> dirección de peinado en mundo."""
        n=len(K0); L=np.broadcast_to(largo,(n,)); P=[K0+N0*.0005]; d=nor(N0*sube+campo(K0,0)); fase=s.r.random(n)*6.28; cap=np.broadcast_to(capa,(n,))[:,None]; NN=[N0]
        for k in range(1,seg+1):
            h=(L/seg)[:,None]; c=campo(P[-1],k/seg); d=nor(d*.55*dur+c+np.array([0,-1,0])*peso*(k/seg)); 
            if rizo: d=nor(d+rizo*np.stack([np.sin(fase+k*1.9),np.cos(fase*1.7+k*1.6)*.5,np.cos(fase+k*2.1)],1))
            p=P[-1]+d*h; q=s.T.query(p,k=3)[1]; nn=nor(s.N[q].mean(1)); b=s.P[q].mean(1); D=((p-b)*nn).sum(1,keepdims=True); obj=cap*min(1,k*.6)*(1+.5*(k/seg)*suelta); p=p+nn*np.maximum(0,obj-D); d=nor(p-P[-1]); P.append(p); NN.append(nn)
        P=np.stack(P,1);NN=np.stack(NN,1); t=nor(np.gradient(P,axis=1)); la=nor(np.cross(t,NN)); gi=(s.r.random(n)-.5)*.45; la=nor(la*np.cos(gi)[:,None,None]+np.cross(t,la)*np.sin(gi)[:,None,None]); f=np.linspace(0,1,seg+1); w=(np.broadcast_to(ancho,(n,))[:,None]*(1-(1-afina)*f**2)*(raiz+(1-raiz)*np.minimum(1,f*4)))[...,None]
        col=s.r.integers(0,4,n); ton=1+tono+(s.r.random(n)-.5)*.24
        for i in range(n): s.c.append((np.stack([P[i]-la[i]*w[i]/2,P[i]+la[i]*w[i]/2],1),nor(np.stack([NN[i]-la[i]*.5,NN[i]+la[i]*.5],1)),col[i],f,ton[i]))
        return P
    def tubo(s,C,r,lados=7,tono=1.,vv=8.,reg=0):
        C=np.asarray(C);t=nor(np.gradient(C,axis=0)); u=nor(np.cross(t,[.3,.2,1.])); w=np.cross(t,u); a=np.linspace(0,2*np.pi,lados+1); r=np.broadcast_to(r,(len(C),)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
        N=np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*w[:,None]; s.tubos.append((C[:,None]+N*r[:,None,None],N,np.broadcast_to(np.linspace(0,1,lados+1),(len(C),lados+1)),np.broadcast_to((L*vv)[:,None],(len(C),lados+1)),tono))
    def trenza(s,C,r,vueltas,tono=.85):
        C=np.asarray(C); t=nor(np.gradient(C,axis=0)); n0=s.N[s.T.query(C)[1]]; n0=nor(n0-t*(n0*t).sum(1,keepdims=True)); b=np.cross(t,n0); f=np.linspace(0,1,len(C)); rr=r*(1-.45*f)
        for k in range(3):
            ph=2*np.pi*(vueltas*f+k/3); s.tubo(C+b*(np.sin(ph)*rr*1.05)[:,None]+n0*(np.sin(2*ph)*rr*.42+rr*.9)[:,None],rr*.72,7,tono*(1-.06*k))
    def malla(s):
        P,N,U,T,TO=[],[],[],[],[];o=0
        for p,n,c,f,t in s.c:
            k=len(f); P.append(p.reshape(-1,3));N.append(n.reshape(-1,3)); x0,x1=c*.25+.012,(c+1)*.25-.012; U.append(np.stack([np.tile([x0,x1],k),np.repeat(1-f*.98-.01,2)],1)); TO.append(np.full(2*k,t)*np.repeat(.62+.38*np.minimum(1,f*2.2),2))
            a=np.arange(k-1)*2+o; T.append(np.concatenate([np.stack([a,a+1,a+3],1),np.stack([a,a+3,a+2],1)])); o+=2*k
        for p,n,u,v,t in s.tubos:
            k,m=p.shape[:2]; P.append(p.reshape(-1,3));N.append(n.reshape(-1,3)); U.append(np.stack([.03+u.ravel()*.19,.55+.4*np.abs((v.ravel()%2)-1)],1)); TO.append(np.full(k*m,t)); a=(np.arange(k-1)[:,None]*m+np.arange(m-1)).ravel()+o; T.append(np.concatenate([np.stack([a,a+1,a+m+1],1),np.stack([a,a+m+1,a+m],1)])); o+=k*m
        return [np.concatenate(x) for x in(P,N,U,T,TO)]
def peinar(H,estilo,barba,nino=False):
    e=H.e; X,Y,Z=H.dirm([1,0,0]),H.dirm([0,1,0]),H.dirm([0,0,1]); cen=H.mundo(H.cen); coron=H.mundo([0,H.alto,H.cen[2]-.035*e]); nuca=H.mundo([0,H.ojo[1]-.035*e,H.atras+.012*e]); r=H.r
    tang=lambda p,v:nor(v-nor(p-cen)*(v*nor(p-cen)).sum(1,keepdims=True)); G=np.array([0,-1.,0])
    ralo=estilo=='ralo'; reg=lambda c:H.cuero(c,*((.0,0.) if not ralo else (0,0)))*1.-(0 if not ralo else np.where((c[:,1]>H.ojo[1]+.048*e)&(c[:,2]>H.cen[2]-.075*e),1,0))
    local=lambda K:(K-H.Xh)@H.Rh+H.Jh
    if estilo=='rapado': v,k,nn=H.nacer(6,reg); H.mechas(v,k,nn,lambda p,k:tang(p,p-coron),np.full(6,.004),4,.002,.1,.0005,.1,.1)
    if estilo in('corto','ralo'):
        fl=lambda p,k:tang(p,p-coron+Z*.02)*.8+X*.25*np.sin(p@X*60)[:,None]
        for capa,l,n,w in((.004,.045,170,.024),(.009,.05,150,.020),(.014,.042,90,.015)):
            if ralo: l*=1.1;n=int(n*.75);capa*=.7
            v,k,nn=H.nacer(n,reg); H.mechas(v,k,nn,fl,l*e*(.75+.6*r.random(n)),4,w*e,.45,capa*e,.35,.30,afina=.55)
    if estilo=='largo':
        lado=lambda p:np.sign((p-H.Xh)@X+1e-4)[:,None]
        fl=lambda p,k:(tang(p,(-Z*.55-Y*.6)+lado(p)*X*.9)*(1-k)*.9+G*(.25+k)+(-Z*.25)*(1-k))*.8
        for capa,l,n,w in((.003,.15,170,.027),(.006,.19,160,.023),(.009,.17,90,.017)): v,k,nn=H.nacer(n,reg); H.mechas(v,k,nn,fl,l*e*(.75+.5*r.random(n)),7,w*e*.8,.10,capa*e,.5,.12)
    if estilo in('trenza','mono'):
        met=nuca if estilo=='trenza' else H.mundo([0,H.ojo[1]+.022*e,H.atras-.012*e])
        fl=lambda p,k:tang(p,met-p+Y*(np.clip((p-cen)@Z/(.09*e),0,1)**2*.32)[:,None]*(1-k))*1.2+(met-p)*3*np.minimum(1,.25+k)
        for capa,n,w in((.003,170,.026),(.006,130,.020)):
            v,k,nn=H.nacer(n,reg); D=np.linalg.norm(k-met,axis=1); H.mechas(v,k,nn,fl,np.maximum(.03*e,D*1.10),7,w*e,.12,capa*e,0,.03,suelta=.2)
        n=16; v,k,nn=H.nacer(n,lambda c:np.minimum(H.cuero(c),.016*e-H.cuero(c))); H.mechas(v,k,nn,lambda p,k:tang(p,met-p)*.5+G*.35*k,.05*e*(.6+.8*r.random(n)),5,.0035,.35,.006,.35,.15,suelta=1.4)   # pelillos sueltos
        if estilo=='trenza':
            C=[nuca+(-Z)*.004]; d=nor(-Z*.5-Y*.6)
            for i in range(46):
                d=nor(d*.6+G*.5+(-Z)*.08); p=C[-1]+d*.0088*e; q=H.T.query(p,k=4)[1]; nn=nor(H.N[q].mean(0)); D=((p-H.P[q].mean(0))*nn).sum(); p=p+nn*max(0,.010-D); C.append(p)
            C=np.array(C); 
            for _ in range(4): C[1:-1]=C[1:-1]*.5+(C[2:]+C[:-2])*.25
            H.trenza(C,.0125*e,5.5); f=C[-1]; H.mechas(np.repeat(f[None],10,0),np.repeat(f[None],10,0)+r.normal(size=(10,3))*.003,np.repeat(-Z[None],10,0),lambda p,k:np.tile(G,(len(p),1)),.05*e,3,.012,.1,.004,.3,.2); H.tubo(np.array([f+G*(-.004),f,f+G*.004]),.0095*e,8,.35)
        else:
            t=np.linspace(0,1,64); a=t*2*np.pi*2.7; ra=.030*e*(1-.72*t); C=met-Z[None]*0+(X[None]*np.cos(a)[:,None]+Y[None]*np.sin(a)[:,None])*ra[:,None]-Z[None]*(.004+.026*t)[:,None]*e; H.tubo(C,.0125*e*(1-.25*t),8,.92,10.)
    if barba:
        b=dict(ojo=H.ojo); bo=None; V=H.V; y0=H.ojo[1]; zmax=V[np.unique(H.TT)][:,2].max()
        cu=lambda q:q  # zona: mandíbula, mentón y bigote
        def regb(c):
            y=(c[:,1]-y0)/e; x=np.abs(c[:,0])/e; z=(c[:,2]-H.cen[2])/e; lim=np.interp(x,[0,.018,.028,.045,.060,.072],[-.092,-.090,-.070,-.058,-.040,-.012]); f=(y<lim)&(y>-.150)&(z>-.012)&(c[:,1]>H.mentonY-.022*e)
            big=(y<-.050)&(y>-.0665)&(x<.027)&(z>.05); return np.where(f|big,1.,-1.)
        l,cap=((.024,.004),(.075,.008))[barba-1]
        for i,(n,w,k1) in enumerate(((260,.0095,1.),(190,.0075,1.35))):
            v,k,nn=H.nacer(n,regb); big=(v[:,1]-y0)/e>-.0675; me=1-np.clip(np.abs(v[:,0])/(.055*e),0,1)*.55; LL=l*e*me*(.7+.6*r.random(n))*k1; LL=np.where(big,.019*e,LL)
            sg=np.sign(v[:,0])[:,None]; H.mechas(v,k,nn,lambda p,k,big=big[:,None],sg=sg:np.where(big,X*sg*.9-Y*.45,-Y*.85+Z*.22-X*sg*.10+G*.3*k),LL,4,np.where(big,.0045,w)*e,.35 if i==0 else .6,cap*e*(.5+.5*i),.1,.16,afina=.35,raiz=.35)
    return H.malla()
