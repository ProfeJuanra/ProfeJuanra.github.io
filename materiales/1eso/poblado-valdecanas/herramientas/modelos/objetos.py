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
def main():
    # molino barquiforme de granito (Z: sentido de la molienda) y moleta de cuarcita
    def f(p): r=np.array([.19,.15,.33]);q=np.abs(p-[0,.085,0])/r;d=((q[...,0]**3+q[...,1]**3.4+q[...,2]**3)**(1/3)-1)*.15;hu=-(p[...,1]-.205-.10*(p[...,2]/.3)**2-.012*np.abs(p[...,0]/.17)**3);return smax(d,-hu-.0,.012)+ruido(p,9,2)*.007+ruido(p,46,1)*.0011
    def cg(P,N): c=plano('9a948a',.16,16)(P,N);g=ruido(P,170,1);c=c*(1+.22*np.clip(g,-1,1))[:,None];u=np.clip(N[:,1]*1.5-.6,0,1)*np.clip((P[:,1]-.14)/.05,0,1)*np.clip(1-np.abs(P[:,0])/.15,0,1);return np.clip(c*(1-u[:,None]*.5)+lin('d8d0bd')*u[:,None]*.5,0,1)
    guarda('molino',[sdf(f,(-.24,-.05,-.38),(.24,.30,.38),.010,3400,cg)],'piedra')
    guarda('moleta',[sdf(lambda p:elip(p,(0,0,0),(.135,.036,.062))+ruido(p,14,2)*.0035,(-.17,-.07,-.09),(.17,.07,.09),.0065,900,plano('b7a78c',.12,14))],'piedra')
    # harina y grano junto a la moleta
    guarda('percutor',[sdf(lambda p:elip(p,(0,0,0),(.036,.045,.034))+ruido(p,30,2)*.002,(-.06,)*3,(.06,)*3,.005,500,plano('8d857a',.12,24))],'piedra')
    # sílex: núcleo y lascas talladas (concoidea: recortes esféricos)
    def silex(r,n,s,ap=1.):
        q=np.random.default_rng(s);dd=nor(q.normal(size=(n,3)));R=q.uniform(.7,2.2,n)*r
        def f(p):
            d=elip(p,(0,0,0),(r,r*ap,r*.85))
            for k in range(n): c=dd[k]*[1,ap,.85]*r*.84+nor(dd[k]/np.array([1,ap,.85]))*R[k];d=np.maximum(d,R[k]-np.linalg.norm(p-c,axis=-1))
            return d
        def col(P,N): z=ruido(P*1.+s,26,2);c=lin('a39885')*(1+.18*z)[:,None];k=np.clip(ruido(P+s*2,9,1)*3-1.6,0,1)[:,None];return np.clip(c*(1-k)+lin('d9cfb9')*k,0,1)
        return sdf(f,(-r*1.2,)*3,(r*1.2,)*3,r/13,420,col)
    guarda('nucleo',[silex(.05,16,3)],'piedra')
    for i in range(3): guarda(f'lasca{i}',[silex(.030-.004*i,8,20+i,.30)],'piedra')
    # hacha pulimentada de gabro en mango de encina: origen en la empuñadura, mango +Y, filo +Z
    mango=tubo(recta((0,-.10,0),(0,.44,0),12,.008,1),np.interp(np.linspace(0,1,12),[0,.1,.7,.85,1],[.019,.016,.0175,.028,.022]),9,plano('6f5133',.2,16),2.,irr=.07)
    def fh(p): q=p-[0,.355,.0];z=q[...,2];w=np.interp(z,[-.08,.10],[.022,.036]);t=np.interp(z,[-.08,.02,.075,.10],[.013,.018,.010,.0008]);return ((np.abs(q[...,1]/w)**2.6+np.abs(q[...,0]/t)**2.2)**.45-1)*.012+np.maximum(0,np.abs(z-.01)-.088)
    hoja=sdf(fh,(-.03,.30,-.10),(.03,.41,.115),.0042,800,lambda P,N:np.clip(lin('39403c')*(1+.25*ruido(P,60,2))[:,None],0,1))
    lig=[tubo([(np.cos(a)*(.031+.0),.335+.004*np.sin(a*3)+k*.0085,np.sin(a)*.033) for a in np.linspace(0,2*np.pi,15)],.0042,5,plano('8a7048',.1),1.,False) for k in range(5)]
    guarda('hacha',[mango]+lig,'madera');guarda('hacha',[hoja],'pulida')
    # hoz: mango curvo con dientes de sílex; origen en la empuñadura, hacia +Y, filo +Z
    cv=CubicSpline([0,1,2,3],np.array([(0,-.07,0),(0,.08,0),(0,.22,.03),(0,.33,.11)]))(np.linspace(0,3,18));mz=tubo(cv,np.interp(np.linspace(0,1,18),[0,.3,1],[.016,.014,.010]),8,plano('74563a',.18,16),2.,irr=.06);di=[]
    for i,k in enumerate(range(8,17,2)):
        t=nor(cv[k+1]-cv[k-1]);nz=nor(np.cross(t,[1,0,0]))*(1);nz=nz if nz[2]>0 or nz[1]<0 else -nz;c=cv[k]+nz*.012;L=.019;q=np.array([c-t*L-nz*.004,c+t*L-nz*.004,c+t*L*.9+nz*.011,c+nz*.0135,c-t*L*.9+nz*.011]);P=np.concatenate([q+[.0022,0,0],q-[.0022,0,0]]);P[[2,3,4]]-=[.0016,0,0];P[[7,8,9]]+=[.0016,0,0];T=np.array([[0,1,2],[0,2,3],[0,3,4],[5,7,6],[5,8,7],[5,9,8]]);P2=P[T].reshape(-1,3);N=np.repeat(np.array([[1,0,0]]*3+[[-1,0,0]]*3,float),3,0);di.append((P2,N,np.tile(lin('c9bfa8')*(1+.1*(i%2)),(18,1)),P2[:,1:]*3,np.arange(18).reshape(-1,3)))
    guarda('hoz',[mz],'madera');guarda('hoz',di,'pulida')
    guarda('cayado',[tubo(recta((0,-1.24,0),(0,.42,0),22,.018,4),np.interp(np.linspace(0,1,22),[0,1],[.0125,.0165]),8,plano('735536',.2,9),2.,irr=.13)],'madera')
    guarda('baston',[tubo(recta((0,-.98,0),(0,.12,0),16,.012,7),np.interp(np.linspace(0,1,16),[0,1],[.011,.016]),8,plano('6a4e33',.2,9),2.,irr=.13)],'madera')
    # cerámica a mano: perfil con pared, irregular
    def vasija(n,pf,h,cx=None):
        pf=np.array(pf,float);t=np.linspace(0,1,len(pf));cs=CubicSpline(t,pf);ex=cs(np.linspace(0,1,20));g=.0065;d=np.gradient(ex,axis=0);nn=nor(np.stack([-d[:,1],d[:,0]],1));inn=ex+nn*g;inn[:,0]=np.maximum(inn[:,0],.0005);lab=ex[-1]+nor(d[-1])*.004+nn[-1]*g*.5;pr=np.concatenate([[[.0005,ex[0,1]]],ex,[lab],inn[::-1],[[.0005,inn[0,1]+.001]]]);A=34;a=np.linspace(0,2*np.pi,A+1);q=np.stack([pr[:,None,0]*np.cos(a),np.repeat(pr[:,1:2],A+1,1),pr[:,None,0]*np.sin(a)],-1);w=ruido(np.stack([np.cos(a)*.16,a*0+1,np.sin(a)*.16],-1)[None]+np.stack([pr[:,1]*0,pr[:,1],pr[:,1]*0],-1)[:,None],7,2);w[:,-1]=w[:,0];q[...,[0,2]]*=(1+w*.028)[...,None];q[...,1]+=w*.003*(pr[:,1:2]>.03);m=A+1;j=(np.arange(len(pr)-1)[:,None]*m+np.arange(A)).ravel();T=np.concatenate([np.stack([j,j+m+1,j+1],1),np.stack([j,j+m,j+m+1],1)]);P=q.reshape(-1,3);N=nverts(P,T);
        N2=N.reshape(len(pr),m,3);N2[:,0]=N2[:,-1]=nor(N2[:,0]+N2[:,-1]);N=N2.reshape(-1,3);c=lin(h);z=ruido(P,8,2);k=np.clip(z*1.6-.35,0,1)[:,None];col=np.clip(c*(1+.16*ruido(P,24,2))[:,None]*(1-k)+(c*.35+lin('2a2523')*.4)*k,0,1);guarda(n,[(P,N,col,np.stack([np.tile(a*.5,len(pr)),np.repeat(np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]*3,m)],1),T)],'ceramica',fuerza=1.7,dist=.25)
    vasija('cuenco',[(.035,0),(.075,.010),(.115,.045),(.130,.092)],'8a5a3a');vasija('plato',[(.05,0),(.11,.008),(.155,.024),(.18,.045)],'9b4a30');vasija('olla',[(.05,0),(.125,.045),(.155,.13),(.128,.215),(.112,.25),(.120,.272)],'3a322d');vasija('vaso',[(.03,0),(.055,.018),(.064,.075),(.069,.15)],'7d5439')
    # cestas cosidas en espiral
    def cesta(n,r0,r1,h,vu,llena=None):
        t=np.linspace(0,1,vu*26);an=t*vu*2*np.pi;y=t*h;r=r0+(r1-r0)*np.sin(t*1.35)/np.sin(1.35);C=np.stack([np.cos(an)*r,y+h/vu*.5,np.sin(an)*r],1);cc=lin('a58a57');p=[tubo(C,h/vu*.56,6,lambda P,N:np.clip(cc*(1+.20*np.sin(np.arctan2(P[:,2],P[:,0])*41+P[:,1]*190)+.12*ruido(P,18,2))[:,None],0,1),6.)]
        a=np.linspace(0,2*np.pi,25);D=np.concatenate([np.stack([np.cos(a)*r0,a*0+.012,np.sin(a)*r0],1),[[0,.012,0]]]);p.append((D,np.tile([0,1.,0],(26,1)),np.tile(cc*.5,(26,1)),D[:,[0,2]]*4,np.array([[i+1,i,25] for i in range(24)])))
        if llena:
            q=lambda P,N:np.clip(lin(llena)*(1+.25*ruido(P,40,2))[:,None],0,1);rr=r1*.93;g=[(np.cos(b)*rr*k,h*.82+.05*(1-k*k)+.012*ruido(np.array([[np.cos(b)*k,k,np.sin(b)*k]]),5,2)[0],np.sin(b)*rr*k) for k in np.linspace(0,1,9) for b in np.linspace(0,2*np.pi,25)];P=np.array(g);j=(np.arange(8)[:,None]*25+np.arange(24)).ravel();T=np.concatenate([np.stack([j,j+1,j+26],1),np.stack([j,j+26,j+25],1)]);N=nverts(P,T);N*=np.sign(N[:,1:2]+1e-9);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);T[f[:,1]<0]=T[f[:,1]<0][:,::-1];p.append((P,N,q(P,N),P[:,[0,2]]*4,T))
        guarda(n,p,'cesteria',dist=.3)
    cesta('cesta_barro',.13,.20,.20,11,'7a5a3e');cesta('cesta_grano',.11,.175,.15,9,'c79f55');cesta('cesta',.14,.21,.22,12)
    # tronco de encina para trabajar con el hacha (eje X)
    def ct(P,N): r=np.hypot(P[:,1]-.0,P[:,2]);return np.clip(lin('5f5042')*(1+.3*ruido(P*[.4,1,1],24,2))[:,None],0,1)
    cor=tubo(recta((-.85,0,0),(.85,0,0),26,.03,2),np.interp(np.linspace(0,1,26),[0,1],[.175,.145]),18,ct,1.5,irr=.09);tab=[]
    for k in range(16): # muescas claras del hacha
        x=.02+rg.normal()*.10;a=np.radians(90+rg.normal()*24);c=np.array([x,np.sin(a)*.163,np.cos(a)*.163]);u=np.array([rg.normal()*.3+1,0,rg.normal()*.4]);n0=nor(np.array([.35*np.sign(rg.normal()),np.sin(a),np.cos(a)]));u=nor(u-n0*(u@n0));v=np.cross(n0,u);q=np.array([c+u*.045*np.cos(b)+v*.022*np.sin(b) for b in np.linspace(0,6.28,9)[:-1]]);tab.append((q,np.tile(n0,(8,1)),np.tile(lin('c9a570')*rg.uniform(.75,1),(8,1)),q[:,:2]*3,np.array([[0,i,i+1] for i in range(1,7)])))
    rama=[tubo(recta((.45,.05,.06),(.62,.30,.20),7,.01,5),np.linspace(.05,.034,7),10,ct,1.5,irr=.1)]
    guarda('tronco',[cor]+rama+tab,'corteza',suelo=0)
    ast=[]
    for k in range(70): a=rg.uniform(0,6.28);r=.15+abs(rg.normal())*.55;c=np.array([np.cos(a)*r,.006,np.sin(a)*r]);u=np.array([np.cos(a*7),.1*rg.normal(),np.sin(a*7)])*rg.uniform(.015,.05);v=np.cross(nor(u),[0,1,0])*rg.uniform(.005,.013);q=np.array([c-u-v,c+u-v,c+u*.8+v+[0,.004,0],c-u*.8+v+[0,.004,0]]);ast.append((q,np.tile([0,1.,0],(4,1)),np.tile(lin('cfae7c')*rg.uniform(.6,1),(4,1)),q[:,[0,2]]*4,np.array([[0,2,1],[0,3,2]])))
    guarda('astillas',ast,'madera')
    # gavilla: cientos de cañas atadas, con espigas
    def gavilla(n,N,s,suel=True):
        q=np.random.default_rng(s);P=[]
        for i in range(N):
            a=q.uniform(0,6.28);r=.085*np.sqrt(q.random());b=np.array([np.cos(a)*r,0,np.sin(a)*r]);p0=b*1.9+[0,0+q.random()*.05,0];p1=b*.92+[0,.40,0];h=.82+q.normal()*.05;p2=b*2.2+np.array([q.normal()*.02,h,q.normal()*.02]);C=np.array([p0,p1,p2]);w=.0028;c=lin('c9a558')*q.uniform(.65,1.15);c=np.clip(c,0,1)
            lat=nor(np.array([-np.sin(a),0,np.cos(a)])+q.normal(size=3)*.5)*w;V=np.concatenate([C-lat,C+lat]);NN=np.tile(nor(np.array([np.cos(a),.25,np.sin(a)])),(6,1));P.append((V,NN,np.tile(c,(6,1))*np.array([.75,.8,1.]*2)[:,None],np.zeros((6,2))+.1,np.array([[0,3,4],[0,4,1],[1,4,5],[1,5,2]])))
            d=nor(p2-p1+q.normal(size=3)*.10+b*.8);E=np.array([p2-d*.005,p2+d*.026,p2+d*.062]);la=nor(np.cross(d,q.normal(size=3)));l2=np.cross(d,la)
            for l in(la,l2): V=np.array([E[0]-l*.002,E[0]+l*.002,E[1]-l*.0062,E[1]+l*.0062,E[2]]);P.append((V,np.tile(nor(np.array([np.cos(a),.5,np.sin(a)])),(5,1)),np.tile(np.clip(c*1.05,0,1),(5,1)),np.zeros((5,2))+.1,np.array([[0,1,3],[0,3,2],[2,3,4]])))
            for z in range(2): b2=nor(d+q.normal(size=3)*.35)*.055;V=np.array([E[1]-la*.0008,E[1]+la*.0008,E[1]+b2]);P.append((V,np.tile(nor(np.array([np.cos(a),.5,np.sin(a)])),(3,1)),np.tile(np.clip(c*1.1,0,1),(3,1)),np.zeros((3,2))+.1,np.array([[0,1,2]])))
        at=[tubo([(np.cos(a)*(.092+.004*np.sin(a*5)),.40+k*.012+.006*np.sin(a*2+k),np.sin(a)*(.092+.004*np.sin(a*5))) for a in np.linspace(0,2*np.pi,19)],.008,5,plano('a98848',.1),1.,False) for k in range(3)];nuc=tubo([(0,.02,0),(0,.4,0),(0,.75,0)],[.10,.07,.12],9,plano('8f7238',.2),1.,True);guarda(n,P+at+[nuc],'paja',dist=.12,suelo=1 if suel else 0)
    gavilla('gavilla',230,5)
    # telar vertical de pesas (marco apoyado, urdimbre de hilos con pesas de placa)
    M=[tubo(recta((s*.68,0,.10),(s*.66,1.95,-.16),12,.012,8+s),np.linspace(.045,.036,12),10,plano('6d5238',.22,8),2.,irr=.10) for s in(-1,1)]+[tubo(recta((-.86,1.84,-.10),(.86,1.85,-.10),14,.01,3),.034,10,plano('735639',.22,8),2.,irr=.09),tubo(recta((-.80,.52,.075),(.80,.52,.075),10,.006,6),.019,8,plano('7b6142',.2,8),2.,irr=.08),tubo(recta((-.76,1.06,.10),(.76,1.06,.10),10,.006,9),.015,8,plano('80654a',.2,8),2.,irr=.08)]
    guarda('telar',M,'madera');H=[];y0,y1=.34,1.84;zt=lambda y:-.10+(1.84-y)*.105
    nh=88
    for i in range(nh):
        x=-.52+1.04*i/(nh-1);gr=i//11;xg=-.52+1.04*(gr*11+5)/(nh-1);p=np.array([(x,1.30,zt(1.30)+(.004 if i%2 else -.004)),(x,.80,zt(.80)+(.03 if i%2 else -.012)),(x*.55+xg*.45,.52,zt(.52)+(.024 if i%2 else -.016)),(xg+(i%11-5)*.002,.36,zt(.36))]);w=np.array([.0011,0,0]);V=np.concatenate([p-w,p+w]);H.append((V,np.tile([0,.1,1.],(8,1)),np.tile(lin('d5c7a3')*(.8+.2*(i%2)),(8,1)),np.zeros((8,2))+.1,np.concatenate([[[k,k+4,k+5],[k,k+5,k+1]] for k in range(3)])))
    gx,gy=28,13;X=np.linspace(-.545,.545,gx);Y=np.linspace(1.27,1.86,gy);P=np.array([(x,y+(.008*np.sin(x*31)+.005*np.sin(x*77) if j==0 else 0),zt(y)+.006*np.sin(x*9+y*5)+.004*np.sin(x*23)) for j,y in enumerate(Y) for x in X]);j=(np.arange(gy-1)[:,None]*gx+np.arange(gx-1)).ravel();T=np.concatenate([np.stack([j,j+1,j+gx+1],1),np.stack([j,j+gx+1,j+gx],1)]);N=nverts(P,T);ba=np.where(np.abs((P[:,1]%.17)-.05)<.016,1,0)[:,None];tj=(P,N,np.clip((lin('cdbd96')*(1-ba)+lin('6e4f36')*ba)*(1+.12*ruido(P,20,2))[:,None],0,1),P[:,:2],T)
    guarda('telar',H,'paja',suelo=0,dist=.05);guarda('telar',[tj],'tela')
    pe=[]
    for g in range(8):
        xg=-.52+1.04*(g*11+5)/(nh-1);R=ej((0,1,0),rg.normal()*14)@ej((0,0,1),rg.normal()*4);q=sdf(lambda p:np.maximum((np.abs(p[...,0]/.056)**4+np.abs(p[...,1]/.042)**4)**.25-1,(np.abs(p[...,2])-.0125)/.04)*.04+ruido(p+g,22,2)*.0016-0*p[...,0]+np.maximum(0,.0042*2-np.minimum(np.hypot(p[...,0]-.032,p[...,1]-.022),np.hypot(p[...,0]+.032,p[...,1]-.022)))*2.,(-.07,-.055,-.025),(.07,.055,.025),.0052,420,plano('8a6446',.16,18));pe.append(gira(q,R,(xg,.325,zt(.33))))
    guarda('telar',pe,'barro')
    # tapa de barro de silo a medio alisar y barro amasado
    def tapa(p): r=np.hypot(p[...,0],p[...,2]);return p[...,1]-(.13*np.sqrt(np.clip(1-(r/.62)**2,0,1))-.04*np.clip(r/.62-1,0,3)*4+ruido(p,4,2)*.014+ruido(p,13,2)*.006+.006*np.sin(np.arctan2(p[...,2],p[...,0])*13+r*40)*np.clip(1-r/.6,0,1))
    guarda('tapa_silo',[sdf(tapa,(-.72,-.06,-.72),(.72,.19,.72),.021,2600,plano('7d5b3f',.18,9))],'barro')
    for i in range(3):
        r=np.random.default_rng(70+i);an=np.sort(r.uniform(0,6.28,7));Rr=r.uniform(.17,.25,7);nn=np.stack([np.cos(an),0*an,np.sin(an)],1)
        guarda(f'laja{i}',[sdf(lambda p:np.maximum(np.max(p@nn.T-Rr,axis=-1),np.abs(p[...,1]+.006*np.round(ruido(p,3,1)*3))-.017)+ruido(p+i,24,2)*.0025,(-.34,-.05,-.34),(.34,.05,.34),.0095,900,plano(('565b62','62666a','4e5359')[i],.22,14))],'piedra',suelo=0)
    ring=lambda p:(lambda r,a:np.sqrt(np.clip((r-.60)/.17,-2,2)**2+(p[...,1]/(.055+.018*ruido(p,5,1)))**2)*.05-.05+ruido(p,13,2)*.006)(np.hypot(p[...,0],p[...,2])*(1+.03*ruido(p,3,1)),0)
    guarda('borde_silo',[sdf(ring,(-.86,-.09,-.86),(.86,.10,.86),.021,2400,plano('7a593e',.2,9))],'barro')
    guarda('tapa_disco',[sdf(lambda p:((np.abs(np.hypot(p[...,0],p[...,2])/.47)**5+np.abs(p[...,1]/.045)**3)**.25-1)*.05+ruido(p,6,2)*.008+ruido(p,24,1)*.002,(-.56,-.08,-.56),(.56,.08,.56),.017,1300,plano('8a684a',.2,10))],'barro',suelo=0)
    guarda('ceniza',[sdf(lambda p:p[...,1]-(.045*np.sqrt(np.clip(1-(np.hypot(p[...,0],p[...,2])/.55)**2,0,1))+ruido(p,16,3)*.016-.006),(-.6,-.05,-.6),(.6,.10,.6),.02,1600,lambda P,N:np.clip(np.where((ruido(P,30,2)>.55)[:,None],lin('1b1917'),lin('8d877e')*(1+.3*ruido(P,9,2))[:,None])*np.clip(.5+np.hypot(P[:,0],P[:,2])*1.2,.4,1)[:,None],0,1))],'barro')
    vasija('vasija_grande',[(.08,0),(.25,.10),(.335,.32),(.29,.55),(.205,.69),(.215,.78)],'8a5a3a')
    # adobes del hogar y cantos
    for i in range(4):
        L=(.17,.055,.10);guarda(f'adobe{i}',[sdf(lambda p:((np.abs(p[...,0]/L[0])**5+np.abs(p[...,1]/L[1])**4+np.abs(p[...,2]/L[2])**5)**.2-1)*.055+ruido(p+i*2,8,2)*.008+ruido(p+i,30,2)*.0025,(-.22,-.09,-.14),(.22,.09,.14),.011,700,plano(('8b6847','7f5e40','94714e','87674a')[i],.2,12))],'barro',suelo=0)
    for i in range(5):
        r=np.random.default_rng(40+i);e=r.uniform([.75,.45,.6],[1.15,.7,.95]);guarda(f'canto{i}',[sdf(lambda p:((np.abs(p[...,0]/e[0])**2.4+np.abs(p[...,1]/e[1])**2.4+np.abs(p[...,2]/e[2])**2.4)**(1/2.4)-1)*.6+ruido(p*.35+i,2.6,2)*.09+ruido(p*.35+i,9,2)*.02,(-1.35,)*3,(1.35,)*3,.115,360,plano(('8f887c','a39a8a','857a6b','9b8d78','a9a294')[i],.2,5),1.)],'piedra',suelo=0,dist=.01)
    # leños del fuego
    for i in range(3): guarda(f'leno{i}',[tubo(recta((-.30,0,0),(.30,0,0),10,.02,60+i),np.linspace(.038-.006*i,.026,10),9,lambda P,N:np.clip(lin('3d3028')*(1-np.clip((P[:,0]+.05)/.3,0,1))[:,None]+lin('0e0c0b')*np.clip((P[:,0]+.05)/.3,0,1)[:,None],0,1),2.,irr=.2)],'corteza',suelo=0)
    np.savez('objetos.npz',**S)
main()
