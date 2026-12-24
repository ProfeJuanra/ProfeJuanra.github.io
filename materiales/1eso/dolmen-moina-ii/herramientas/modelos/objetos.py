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
    molde=f
    guarda('molino',[sdf(f,(-.24,-.05,-.38),(.24,.30,.38),.010,3400,cg)],'piedra')
    guarda('moleta',[sdf(lambda p:elip(p,(0,0,0),(.135,.036,.062))+ruido(p,14,2)*.0035,(-.17,-.07,-.09),(.17,.07,.09),.0065,900,plano('b7a78c',.12,14))],'piedra')
    # sílex: núcleo y lascas talladas (concoidea: recortes esféricos)
    def silex(r,n,s,ap=1.):
        q=np.random.default_rng(s);dd=nor(q.normal(size=(n,3)));R=q.uniform(.7,2.2,n)*r
        def f(p):
            d=elip(p,(0,0,0),(r,r*ap,r*.85))
            for k in range(n): c=dd[k]*[1,ap,.85]*r*.84+nor(dd[k]/np.array([1,ap,.85]))*R[k];d=np.maximum(d,R[k]-np.linalg.norm(p-c,axis=-1))
            return d
        def col(P,N): z=ruido(P*1.+s,26,2);c=lin('a39885')*(1+.18*z)[:,None];k=np.clip(ruido(P+s*2,9,1)*3-1.6,0,1)[:,None];return np.clip(c*(1-k)+lin('d9cfb9')*k,0,1)
        return sdf(f,(-r*1.2,)*3,(r*1.2,)*3,r/13,420,col)
    guarda('cayado',[tubo(recta((0,-1.24,0),(0,.42,0),22,.018,4),np.interp(np.linspace(0,1,22),[0,1],[.0125,.0165]),8,plano('735536',.2,9),2.,irr=.13)],'madera')
    guarda('baston',[tubo(recta((0,-.98,0),(0,.12,0),16,.012,7),np.interp(np.linspace(0,1,16),[0,1],[.011,.016]),8,plano('6a4e33',.2,9),2.,irr=.13)],'madera')
    # cerámica a mano: perfil con pared, irregular
    def vasija(n,pf,h,cx=None):
        pf=np.array(pf,float);t=np.linspace(0,1,len(pf));cs=CubicSpline(t,pf);ex=cs(np.linspace(0,1,20));g=.0065;d=np.gradient(ex,axis=0);nn=nor(np.stack([-d[:,1],d[:,0]],1));inn=ex+nn*g;inn[:,0]=np.maximum(inn[:,0],.0005);lab=ex[-1]+nor(d[-1])*.004+nn[-1]*g*.5;pr=np.concatenate([[[.0005,ex[0,1]]],ex,[lab],inn[::-1],[[.0005,inn[0,1]+.001]]]);A=34;a=np.linspace(0,2*np.pi,A+1);q=np.stack([pr[:,None,0]*np.cos(a),np.repeat(pr[:,1:2],A+1,1),pr[:,None,0]*np.sin(a)],-1);w=ruido(np.stack([np.cos(a)*.16,a*0+1,np.sin(a)*.16],-1)[None]+np.stack([pr[:,1]*0,pr[:,1],pr[:,1]*0],-1)[:,None],7,2);w[:,-1]=w[:,0];q[...,[0,2]]*=(1+w*.028)[...,None];q[...,1]+=w*.003*(pr[:,1:2]>.03);m=A+1;j=(np.arange(len(pr)-1)[:,None]*m+np.arange(A)).ravel();T=np.concatenate([np.stack([j,j+m+1,j+1],1),np.stack([j,j+m,j+m+1],1)]);P=q.reshape(-1,3);N=nverts(P,T);
        N2=N.reshape(len(pr),m,3);N2[:,0]=N2[:,-1]=nor(N2[:,0]+N2[:,-1]);N=N2.reshape(-1,3);c=lin(h);z=ruido(P,8,2);k=np.clip(z*1.6-.35,0,1)[:,None];col=np.clip(c*(1+.16*ruido(P,24,2))[:,None]*(1-k)+(c*.35+lin('2a2523')*.4)*k,0,1);guarda(n,[(P,N,col,np.stack([np.tile(a*.5,len(pr)),np.repeat(np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]*3,m)],1),T)],'ceramica',fuerza=1.7,dist=.25)
    vasija('cuenco',[(.035,0),(.075,.010),(.115,.045),(.130,.092)],'8a5a3a');vasija('olla',[(.05,0),(.125,.045),(.155,.13),(.128,.215),(.112,.25),(.120,.27)],'7d5238')
    # cestas cosidas en espiral
    def cesta(n,r0,r1,h,vu,llena=None):
        t=np.linspace(0,1,vu*26);an=t*vu*2*np.pi;y=t*h;r=r0+(r1-r0)*np.sin(t*1.35)/np.sin(1.35);C=np.stack([np.cos(an)*r,y+h/vu*.5,np.sin(an)*r],1);cc=lin('a58a57');p=[tubo(C,h/vu*.56,6,lambda P,N:np.clip(cc*(1+.20*np.sin(np.arctan2(P[:,2],P[:,0])*41+P[:,1]*190)+.12*ruido(P,18,2))[:,None],0,1),6.)]
        a=np.linspace(0,2*np.pi,25);D=np.concatenate([np.stack([np.cos(a)*r0,a*0+.012,np.sin(a)*r0],1),[[0,.012,0]]]);p.append((D,np.tile([0,1.,0],(26,1)),np.tile(cc*.5,(26,1)),D[:,[0,2]]*4,np.array([[i+1,i,25] for i in range(24)])))
        if llena:
            q=lambda P,N:np.clip(lin(llena)*(1+.25*ruido(P,40,2))[:,None],0,1);rr=r1*.93;g=[(np.cos(b)*rr*k,h*.82+.05*(1-k*k)+.012*ruido(np.array([[np.cos(b)*k,k,np.sin(b)*k]]),5,2)[0],np.sin(b)*rr*k) for k in np.linspace(0,1,9) for b in np.linspace(0,2*np.pi,25)];P=np.array(g);j=(np.arange(8)[:,None]*25+np.arange(24)).ravel();T=np.concatenate([np.stack([j,j+1,j+26],1),np.stack([j,j+26,j+25],1)]);N=nverts(P,T);N*=np.sign(N[:,1:2]+1e-9);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);T[f[:,1]<0]=T[f[:,1]<0][:,::-1];p.append((P,N,q(P,N),P[:,[0,2]]*4,T))
        guarda(n,p,'cesteria',dist=.3)
    cesta('cesta_barro',.13,.20,.20,11,'7a5a3e');cesta('cesta_grano',.11,.175,.15,9,'c79f55');cesta('cesta',.14,.21,.22,12)
    # ---- piezas propias del dolmen ----
    # molino barquiforme partido: el mismo molino, roto por una fractura irregular
    def fr(p): return smax(molde(p),p[...,2]-.045+ruido(p,9,3)*.035+.25*p[...,0],.006)
    guarda('molino_roto',[sdf(fr,(-.24,-.05,-.38),(.24,.30,.16),.011,1900,cg)],'piedra')
    # cuenco pintado en negro: trazos curvos junto al borde
    def pinta(P,N):
        a=np.arctan2(P[:,2],P[:,0]);c=lin('9a6a45')*(1+.14*ruido(P,24,2))[:,None];y=P[:,1];u=(a/(2*np.pi)*14)%1-.5;arco=.066-.020*np.sqrt(np.clip(1-(u/.46)**2,0,1))*1.6
        k=(np.abs(y-arco)<.0034)|((np.abs(y-.0735)<.0026));k=k&(N[:,0]*P[:,0]+N[:,2]*P[:,2]>0);return np.clip(np.where(k[:,None],lin('1d1815')*1.2,c),0,1)
    pf=CubicSpline([0,.4,.75,1],np.array([(.028,0),(.066,.018),(.083,.050),(.084,.080)]))(np.linspace(0,1,34));m=112;a=np.linspace(0,2*np.pi,m+1)
    d=np.gradient(pf,axis=0);nn=nor(np.stack([d[:,1],-d[:,0]],1));inn=pf-nn*.0055;inn[0,0]=.002;pr=np.concatenate([pf,inn[::-1][::3],[[.0005,.006]]]);pr=np.concatenate([[[.0005,0]],pr])
    P=np.stack([np.cos(a)[None]*pr[:,:1],np.broadcast_to(pr[:,1:],(len(pr),m+1)),np.sin(a)[None]*pr[:,:1]],-1).reshape(-1,3);P=P+0*P;P[:,[0,2]]*=(1+.02*ruido(P*[1,.3,1],9,1))[:,None]
    j=(np.arange(len(pr)-1)[:,None]*(m+1)+np.arange(m)).ravel();T=np.concatenate([np.stack([j,j+m+1,j+1],1),np.stack([j+1,j+m+1,j+m+2],1)]);N=nverts(P,T)
    N=N.reshape(len(pr),m+1,3);N[:,0]=N[:,-1]=nor(N[:,0]+N[:,-1]);N=N.reshape(-1,3);fc=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ce=P[T].mean(1);k=len(pf)//2
    sg=np.sign((N[(k)*(m+1)]*[P[k*(m+1)][0],0,P[k*(m+1)][2]]).sum());T=T if sg>0 else T[:,::-1];N=N*sg
    guarda('cuenco_pintado',[(P,N,pinta(P,N),np.stack([np.tile(a/(2*np.pi)*3,len(pr)),np.repeat(np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]*6,m+1)],1),T)],'ceramica')
    # puntas de flecha de base cóncava con aletas, talladas a presión (dos)
    for i in range(2):
        def pu(p):
            y=p[...,1];x=np.abs(p[...,0]);w=np.interp(y,[-.021,-.012,.005,.036],[.0135,.0145,.0110,.0]);w=w-.0006*np.sin(y*3200+i)
            base=.020-np.clip(.012-x,0,1)*.9;t=.0032*np.sqrt(np.clip(1-(x/np.maximum(w,1e-4))**2,0,1))+.0002;tl=.0005*np.sin(y*1500+p[...,0]*700*np.sign(p[...,2]))
            return np.maximum(np.maximum((x-w)*.8,-y-base),np.abs(p[...,2])-t+tl)
        guarda(f'punta{i}',[sdf(pu,(-.02,-.026,-.006),(.02,.04,.006),.0009,420,plano(('b9a88e','8f8a83')[i],.22,120),30.)],'pulida',suelo=0,dist=.02)
    # lámina de sílex: sección trapezoidal, ligera curva
    def la(p): z=p[...,2];y=p[...,1]-.004*(1-(z/.06)**2)*1.;x=np.abs(p[...,0]);w=.0098*(1-(np.abs(z)/.066)**8)+.0008*np.sin(z*300);return np.maximum(np.maximum(np.maximum(x*.42+y-.0045,-y-.0004),x-w),np.maximum(np.abs(z)-.062,y-.0032))
    guarda('lamina',[sdf(la,(-.014,-.006,-.068),(.014,.012,.068),.0013,420,plano('c4b49a',.2,70),20.)],'pulida',suelo=0,dist=.02)
    # hacha y azuela pulimentadas (sin mango)
    def ha(p,W,G,B): z=p[...,2];w=np.interp(z,[-.07,.07],[W*.62,W]);t=np.interp(z,[-.07,.01,.05,.07],[G*.7,G,G*.55,.0008]);y=p[...,1]-B*np.clip(z/.07,0,1)**2;return ((np.abs(p[...,0]/w)**2.5+np.abs(y/t)**2.2)**.45-1)*.010+np.maximum(0,np.abs(z-.0)-.066+.35*p[...,0]**2/W*np.sign(z))*1.0
    guarda('hacha_pulida',[sdf(lambda p:ha(p,.027,.017,0),(-.036,-.024,-.08),(.036,.024,.08),.0032,620,lambda P,N:np.clip(lin('3f4a43')*(1+.25*ruido(P,60,2))[:,None],0,1))],'pulida',dist=.05)
    guarda('azuela',[sdf(lambda p:ha(p,.022,.010,-.004),(-.03,-.018,-.08),(.03,.018,.08),.0026,520,lambda P,N:np.clip(lin('2f3834')*(1+.25*ruido(P,60,2))[:,None],0,1))],'pulida',dist=.05)
    # cuentas de collar de variscita: discos perforados
    a=np.linspace(0,2*np.pi,15);b=np.linspace(0,2*np.pi,8);A,B=np.meshgrid(a,b,indexing='ij');P=np.stack([np.cos(A)*(.0062+.0034*np.cos(B)),.0028*np.sin(B),np.sin(A)*(.0062+.0034*np.cos(B))],-1).reshape(-1,3);N=nor(np.stack([np.cos(A)*np.cos(B),np.sin(B)*1.3,np.sin(A)*np.cos(B)],-1).reshape(-1,3))
    j=(np.arange(14)[:,None]*8+np.arange(7)).ravel();T=np.concatenate([np.stack([j,j+1,j+8],1),np.stack([j+1,j+9,j+8],1)]);guarda('cuenta',[(P,N,plano('58a583',.3,200)(P,N),P[:,[0,2]]*30,T)],'pulida',suelo=0,dist=.01)
    # trineo de madera: dos patines con la punta levantada y travesaños atados
    pat=[tubo(CubicSpline([0,.12,.5,.85,1],np.array([(x,.10,-1.25),(x*.99,.10,-.95),(x,.095,0),(x*1.0,.12,.95),(x*.97,.34,1.32)]))(np.linspace(0,1,22)),np.interp(np.linspace(0,1,22),[0,.1,.8,1],[.075,.088,.082,.055]),11,plano('6d5236',.24,13),1.6,irr=.10,semi=i) for i,x in enumerate((-.46,.46))]
    tr=[tubo(recta((-.64,.205,z),(.64,.205,z),9,.012,30+i),.048,8,plano('7a5d3e',.24,15),1.8,irr=.12,semi=i+5) for i,z in enumerate((-.85,-.32,.25,.78))]
    at=[tubo([(x+np.cos(q)*.062*1.0,.155+np.sin(q)*.112,z+.035*np.sin(k*2.1)+(k-1)*.017) for q in np.linspace(0,2*np.pi,13)],.0085,5,plano('97804f',.15,40),1.,False) for x in(-.46,.46) for z in(-.85,-.32,.25,.78) for k in range(3)]
    guarda('trineo',pat+tr+at,'madera',dist=.35)
    for i in range(3): guarda(f'rodillo{i}',[tubo(recta((-.95,0,0),(.95,0,0),14,.02,40+i),np.interp(np.linspace(0,1,14),[0,1],[.098,.084]),13,plano(('5e4c3b','665441','564636')[i],.28,16),1.5,irr=.09,semi=i)],'corteza',suelo=0,dist=.12)
    guarda('palanca',[tubo(recta((0,0,-1.7),(0,0,1.7),18,.03,51),np.interp(np.linspace(0,1,18),[0,.9,1],[.036,.052,.034]),9,plano('70553a',.22,9),1.6,irr=.09)],'madera',suelo=0)
    for i in range(3): guarda(f'madero{i}',[tubo(recta((0,-.25,0),(0,1.02+.05*i,0),11,.018,70+i),np.interp(np.linspace(0,1,11),[0,.85,1],[.108,.098,.078]),12,plano(('57473a','62503f','4f4135')[i],.28,16),1.5,irr=.11,semi=i+9)],'corteza',dist=.25)
    # piedras del túmulo: bloques angulosos de granito, algo rodados; versión fina y ligera
    for i in range(5):
        r=np.random.default_rng(140+i);dd=nor(r.normal(size=(13,3)));Rr=r.uniform(.66,1.0,13);e=r.uniform([.95,.55,.75],[1.2,.8,1.0])
        def bl(p): q=p/e;h=(np.concatenate([q@dd.T-Rr,np.linalg.norm(q,axis=-1)[...,None]-1.06],-1))*9;return np.log(np.exp(np.clip(h,-60,60)).sum(-1))/9+ruido(p+i,2.2,3)*.07
        for suf,v,t in(('',.085,220),('b',.15,48)): guarda(f'bloque{i}{suf}',[sdf(bl,(-1.45,)*3,(1.45,)*3,v,t,lambda P,N:np.ones_like(P)*np.clip(.86+.16*ruido(P+i,1.7,2)[:,None],.4,1),1.)],'granito',suelo=0,dist=.9)
    # bolos del berrocal: grandes, redondeados, con alguna fisura
    for i in range(4):
        r=np.random.default_rng(160+i);e=r.uniform([.95,.70,.8],[1.2,.95,1.0]);an=r.uniform(0,3);nf=np.array([np.cos(an)*.35,.92,np.sin(an)*.35])
        def bo(p): d=((np.abs(p[...,0]/e[0])**2.5+np.abs(p[...,1]/e[1])**2.5+np.abs(p[...,2]/e[2])**2.5)**.4-1)*.8+ruido(p+i*3,1.3,2)*.16+ruido(p+i,4,3)*.045;return np.maximum(d,.028-np.abs(p@nf-.12-.05*ruido(p,2,2)))if i%2 else d
        for suf,v,t in(('',.055,1300),('b',.12,150)): guarda(f'bolo{i}{suf}',[sdf(bo,(-1.45,)*3,(1.45,)*3,v,t,lambda P,N:np.ones_like(P)*.92,1.)],'granito',suelo=0,dist=.8)
    for i in range(3): guarda(f'leno{i}',[tubo(recta((-.30,0,0),(.30,0,0),10,.02,60+i),np.linspace(.038-.006*i,.026,10),9,lambda P,N:np.clip(lin('3d3028')*(1-np.clip((P[:,0]+.05)/.3,0,1))[:,None]+lin('0e0c0b')*np.clip((P[:,0]+.05)/.3,0,1)[:,None],0,1),2.,irr=.2)],'corteza',suelo=0)
    np.savez('objetos.npz',**S)
main()
