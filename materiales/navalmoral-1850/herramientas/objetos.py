"""Objetos de Navalmoral hacia 1850 (cántaro, cesto de ropa, varas, escoba, serón, yugo, poyo, losa). Parte de los objetos de la escena, con formas de taller: piedra piqueteada, madera sin escuadrar, barro a mano, cestería cosida. Metros, Y arriba."""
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
def vasija(n,pf,h,cx=None):
    pf=np.array(pf,float);t=np.linspace(0,1,len(pf));cs=CubicSpline(t,pf);ex=cs(np.linspace(0,1,20));g=.0065;d=np.gradient(ex,axis=0);nn=nor(np.stack([-d[:,1],d[:,0]],1));inn=ex+nn*g;inn[:,0]=np.maximum(inn[:,0],.0005);lab=ex[-1]+nor(d[-1])*.004+nn[-1]*g*.5;pr=np.concatenate([[[.0005,ex[0,1]]],ex,[lab],inn[::-1],[[.0005,inn[0,1]+.001]]]);A=34;a=np.linspace(0,2*np.pi,A+1);q=np.stack([pr[:,None,0]*np.cos(a),np.repeat(pr[:,1:2],A+1,1),pr[:,None,0]*np.sin(a)],-1);w=ruido(np.stack([np.cos(a)*.16,a*0+1,np.sin(a)*.16],-1)[None]+np.stack([pr[:,1]*0,pr[:,1],pr[:,1]*0],-1)[:,None],7,2);w[:,-1]=w[:,0];q[...,[0,2]]*=(1+w*.028)[...,None];q[...,1]+=w*.003*(pr[:,1:2]>.03);m=A+1;j=(np.arange(len(pr)-1)[:,None]*m+np.arange(A)).ravel();T=np.concatenate([np.stack([j,j+m+1,j+1],1),np.stack([j,j+m,j+m+1],1)]);P=q.reshape(-1,3);N=nverts(P,T);
    N2=N.reshape(len(pr),m,3);N2[:,0]=N2[:,-1]=nor(N2[:,0]+N2[:,-1]);N=N2.reshape(-1,3);c=lin(h);z=ruido(P,8,2);k=np.clip(z*1.6-.35,0,1)[:,None];col=np.clip(c*(1+.16*ruido(P,24,2))[:,None]*(1-k)+(c*.35+lin('2a2523')*.4)*k,0,1);guarda(n,[(P,N,col,np.stack([np.tile(a*.5,len(pr)),np.repeat(np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]*3,m)],1),T)],'ceramica',fuerza=1.7,dist=.25)
def cesta(n,r0,r1,h,vu,llena=None):
    t=np.linspace(0,1,vu*26);an=t*vu*2*np.pi;y=t*h;r=r0+(r1-r0)*np.sin(t*1.35)/np.sin(1.35);C=np.stack([np.cos(an)*r,y+h/vu*.5,np.sin(an)*r],1);cc=lin('a58a57');p=[tubo(C,h/vu*.56,6,lambda P,N:np.clip(cc*(1+.20*np.sin(np.arctan2(P[:,2],P[:,0])*41+P[:,1]*190)+.12*ruido(P,18,2))[:,None],0,1),6.)]
    a=np.linspace(0,2*np.pi,25);D=np.concatenate([np.stack([np.cos(a)*r0,a*0+.012,np.sin(a)*r0],1),[[0,.012,0]]]);p.append((D,np.tile([0,1.,0],(26,1)),np.tile(cc*.5,(26,1)),D[:,[0,2]]*4,np.array([[i+1,i,25] for i in range(24)])))
    if llena:
        q=lambda P,N:np.clip(lin(llena)*(1+.25*ruido(P,40,2))[:,None],0,1);rr=r1*.93;g=[(np.cos(b)*rr*k,h*.82+.05*(1-k*k)+.012*ruido(np.array([[np.cos(b)*k,k,np.sin(b)*k]]),5,2)[0],np.sin(b)*rr*k) for k in np.linspace(0,1,9) for b in np.linspace(0,2*np.pi,25)];P=np.array(g);j=(np.arange(8)[:,None]*25+np.arange(24)).ravel();T=np.concatenate([np.stack([j,j+1,j+26],1),np.stack([j,j+26,j+25],1)]);N=nverts(P,T);N*=np.sign(N[:,1:2]+1e-9);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);T[f[:,1]<0]=T[f[:,1]<0][:,::-1];p.append((P,N,q(P,N),P[:,[0,2]]*4,T))
    guarda(n,p,'cesteria',dist=.3)

def main():
    vasija('cantaro',[(.075,0),(.12,.035),(.165,.15),(.16,.26),(.10,.345),(.055,.39),(.05,.43),(.066,.455)],'a8683f')
    # asa del cántaro
    k=[k for k in S if k.startswith('cantaro.')][0].split('|')[0];asa=tubo(np.array([(.058,.425,0),(.115,.43,0),(.165,.39,0),(.185,.31,0),(.165,.25,0)]),[.016,.017,.017,.016,.017],7,plano('a8683f',.16,24),2.,irr=.08)
    for a,v in zip('pncut',asa): S[k+'|'+a]=np.concatenate([S[k+'|'+a],v+(len(S[k+'|p']) if a=='t' else 0)]) if a!='t' else np.concatenate([S[k+'|t'],np.asarray(v)+len(S[k+'|p'])-len(asa[0])])
    cesta('cesto_ropa',.17,.25,.22,10,'d6d0c1');cesta('cesto',.15,.22,.20,9)
    guarda('vara',[tubo(recta((0,-1.24,0),(0,.42,0),22,.018,4),np.interp(np.linspace(0,1,22),[0,1],[.0125,.0165]),8,plano('735536',.2,9),2.,irr=.13)],'madera')
    guarda('vara_zagal',[tubo(recta((0,-1.09,0),(0,.36,0),20,.016,5),np.interp(np.linspace(0,1,20),[0,1],[.011,.015]),8,plano('735536',.2,9),2.,irr=.13)],'madera')
    guarda('baston',[tubo(recta((0,-.98,0),(0,.12,0),16,.012,7),np.interp(np.linspace(0,1,16),[0,1],[.011,.016]),8,plano('6a4e33',.2,9),2.,irr=.13)],'madera')
    guarda('aguijada',[tubo(recta((0,-1.02,0),(0,1.05,0),26,.02,9),np.interp(np.linspace(0,1,26),[0,1],[.014,.009]),8,plano('7a5c3a',.2,9),2.,irr=.1)],'madera')
    # escoba de ramas: palo y haz atado
    p=[tubo(recta((0,-.55,0),(0,.62,0),18,.012,3),.0125,8,plano('7a5c3a',.2,9),2.,irr=.1)];q=np.random.default_rng(5)
    for i in range(46):
        a=q.random()*6.28;r0=q.random()*.022;d=np.array([np.cos(a)*(.05+q.random()*.11),-.42-q.random()*.14,np.sin(a)*(.035+q.random()*.06)]);b=np.array([np.cos(a)*r0,-.50,np.sin(a)*r0]);p.append(tubo(recta(b,b+d,5,.012,i),[.0035,.003,.0026,.002,.0012],4,plano('8a7a4a' if i%3 else '6f6238',.2,30),3.,tapas=False))
    p.append(tubo(np.array([(np.cos(a)*.03,-.56,np.sin(a)*.026) for a in np.linspace(0,6.3,14)]),.005,5,plano('5a4630',.1,9),3.,tapas=False));guarda('escoba',p,'madera')
    # serón de esparto sobre la albarda: dos senos y el puente
    def fs_(p_):
        d=np.minimum(elip(p_,(.27,-.10,0),(.15,.24,.27)),elip(p_,(-.27,-.10,0),(.15,.24,.27)));pu=np.maximum(np.abs(p_[...,1]-.10-.05*np.cos(p_[...,0]*4.2))-.035,np.maximum(np.abs(p_[...,0])-.30,np.abs(p_[...,2])-.25));d=np.minimum(d,pu);return d+ruido(p_,12,2)*.006
    def ce(P,N): c=lin('b39a62');return np.clip(c*(1+.22*np.sin(P[:,1]*260+np.sin(P[:,2]*40)*1.5)+.14*ruido(P,20,2))[:,None]*np.clip(.55+.45*(P[:,1]+.35)/.3,.5,1)[:,None],0,1)
    guarda('seron',[sdf(fs_,(-.46,-.38,-.31),(.46,.20,.31),.012,3000,ce,8.)],'cesteria',dist=.3)
    # carga de leña menuda para el burro
    p=[];q=np.random.default_rng(8)
    for s_ in(-1,1):
        for i in range(16): y=q.random()*.24-.05;x=s_*(.20+q.random()*.16);z0=-.42+q.random()*.06;p.append(tubo(recta((x,y,z0),(x+q.normal()*.03,y+q.normal()*.03,z0+.78+q.random()*.1),6,.02,i+int(s_*50+50)),.014+q.random()*.012,6,plano('6a543c',.25,12),2.,irr=.2,semi=i))
    guarda('carga_lena',p,'corteza')
    # yugo de bueyes (se apoya en la cerviz): viga curva con dos arcos
    Cq=np.array([(-.62,-.04,0),(-.45,.03,0),(-.30,-.02,0),(-.12,.05,0),(0,.07,0),(.12,.05,0),(.30,-.02,0),(.45,.03,0),(.62,-.04,0)]);tt=np.linspace(0,1,34);Cy=CubicSpline(np.linspace(0,1,9),Cq)(tt)
    guarda('yugo',[tubo(Cy,.045+.012*np.cos(tt*4*np.pi),8,plano('6b4f33',.2,9),2.,irr=.1)],'madera')
    # poyo de granito y losa de lavar
    caja=lambda r,e=.03:(lambda p_:(np.linalg.norm(np.maximum(np.abs(p_)-np.array(r)+e,0),axis=-1)-e)+ruido(p_,7,2)*.008+ruido(p_,40,1)*.0015)
    cg=lambda P,N:np.clip(plano('8e867a',.16,16)(P,N)*(1+.2*np.clip(ruido(P,150,1),-1,1))[:,None],0,1)
    guarda('poyo',[sdf(lambda p_:caja((.55,.20,.20))(p_-[0,.20,0]),(-.62,-.02,-.26),(.62,.46,.26),.014,2200,cg)],'piedra')
    guarda('losa',[sdf(lambda p_:caja((.30,.035,.22),.02)(p_@np.array(ej((1,0,0),-16)).T),(-.36,-.14,-.28),(.36,.14,.28),.010,1400,cg)],'piedra')
    # ropa mojada: un rebujo de lienzo sobre la losa
    guarda('ropa',[sdf(lambda p_:elip(p_,(0,.03,0),(.17,.05,.12))+ruido(p_,16,3)*.018,(-.24,-.05,-.19),(.24,.13,.19),.008,1100,lambda P,N:np.clip(lin('d2cdc0')*(1+.12*ruido(P,30,2))[:,None]*np.clip(.72+N[:,1:2]*.3,0,1),0,1),8.)],'tela')
    np.savez('objetos_nv.npz',**S)
main()
