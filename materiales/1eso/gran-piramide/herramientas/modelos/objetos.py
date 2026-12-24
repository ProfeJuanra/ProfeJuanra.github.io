"""Objetos del Reino Antiguo para la Gran Pirámide (barcas, trineo, jarras, palmeras, papiros y figuras lejanas). Metros, Y arriba."""
import numpy as np,os,sys
from taller import *
from taller import S
import fast_simplification as fs
V3=lambda *a:np.array(a,float)
def caja(a,b,col,uvs=2.,irr=.0,n=1):
    a,b=np.array(a,float),np.array(b,float);P=[];N=[];U=[];T=[]
    for e in range(3):
        for s in(0,1):
            u,v=[(1,2),(2,0),(0,1)][e];g=np.linspace(0,1,n+1);A,B=np.meshgrid(g,g,indexing='ij');p=np.zeros((A.size,3));p[:,u]=(a+(b-a)*A.reshape(-1,1))[:,u];p[:,v]=(a+(b-a)*B.reshape(-1,1))[:,v];p[:,e]=[a,b][s][e];no=np.zeros(3);no[e]=2*s-1
            j=(np.arange(n)[:,None]*(n+1)+np.arange(n)).ravel();t=np.concatenate([np.stack([j,j+n+1,j+1],1),np.stack([j+1,j+n+1,j+n+2],1)]);t=t if s else t[:,::-1];T.append(t+sum(map(len,P)));P.append(p);N.append(np.tile(no,(len(p),1)));U.append(p[:,[u,v]]*uvs)
    P,N=np.concatenate(P),np.concatenate(N)
    if irr: P=P+N*0+ruido(P*1.,3.1,2)[:,None]*irr*nor(P-(a+b)/2)
    return P,N,col(P,N),np.concatenate(U),np.concatenate(T)
def torno(pf,h,m=22,man=.12,oscuro=.35):
    pf=np.array(pf,float);cs=CubicSpline(np.linspace(0,1,len(pf)),pf);ex=cs(np.linspace(0,1,18));ex[:,0]=np.maximum(ex[:,0],.002);inn=ex[::-1][:5]*[.9,1];pr=np.concatenate([ex,inn]);a=np.linspace(0,2*np.pi,m+1)
    P=np.stack([np.cos(a)[None]*pr[:,:1],np.broadcast_to(pr[:,1:],(len(pr),m+1)),np.sin(a)[None]*pr[:,:1]],-1).reshape(-1,3);j=(np.arange(len(pr)-1)[:,None]*(m+1)+np.arange(m)).ravel();T=np.concatenate([np.stack([j,j+m+1,j+1],1),np.stack([j+1,j+m+1,j+m+2],1)])
    N=nverts(P,T);N=N.reshape(len(pr),m+1,3);N[:,0]=N[:,-1]=nor(N[:,0]+N[:,-1]);N=N.reshape(-1,3);k=6*(m+1)
    if (N[k]*[P[k][0],0,P[k][2]]).sum()<0: N=-N;T=T[:,::-1]
    c=plano(h,man,9)(P,N);c[18*(m+1):]*=oscuro;return P,N,c,np.stack([np.tile(a/6.283*3,len(pr)),np.repeat(np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]*4,m+1)],1),T
def barca(n,L,B,pal,vela):
    # Casco en media luna, de tablones; proporciones de las barcas del Reino Antiguo (relieves y barca de Keops)
    m=26;k=9;t=np.linspace(-1,1,m);P=[]
    for i,u in enumerate(t):
        w=B/2*(1-abs(u)**2.6)**.62+.05;y0=-.85*(1-u*u)+ (abs(u)**3.2)*L*.085;y1=.72+abs(u)**2.8*L*(.15 if u>0 else .19)
        for a in np.linspace(-1,1,k): h=abs(a)**2.1;P.append((a*w*(.35+.65*abs(a)**.6),y0+(y1-y0)*h,u*L/2))
    P=np.array(P);j=(np.arange(m-1)[:,None]*k+np.arange(k-1)).ravel();T=np.concatenate([np.stack([j,j+k,j+1],1),np.stack([j+1,j+k,j+k+1],1)]);N=nverts(P,T)
    if (N[(m//2)*k][0]*P[(m//2)*k][0])<0: N=-N;T=T[:,::-1]
    col=lambda P,N:plano('7d5a38',.22,5)(P,N)*(.8+.35*(np.sin(P[:,1]*16)>-.75))[:,None]
    uv=np.stack([P[:,2]*1.3,P[:,1]*2+P[:,0]],1);par=[(P,N,col(P,N),uv,T),(P*[.94,1,.985]+[0,.03,0],-N,col(P,N)*.6,uv,T[:,::-1])]
    for s in(-1,1): par.append(tubo(np.array([P[i*k+(0 if s<0 else k-1)] for i in range(m)]),.055,6,plano('6a4a2c',.2,8),1.2))
    y=lambda z:.18+abs(z/(L/2))**2.8*L*.1
    zs=np.linspace(-L*.36,L*.36,7);par.append(caja((-B*.40,.33,-L*.34),(B*.40,.42,L*.34),plano('8a6844',.25,6),1.6,n=5))
    zc=-L*.12;par+= [caja((-B*.26,.4,zc-L*.075),(B*.26,1.75,zc+L*.075),lambda P,N:plano('a98d5c',.2,14)(P,N)*(.8+.3*(np.sin(P[:,2]*24+P[:,0]*24)>0))[:,None],2.,n=2),caja((-B*.29,1.75,zc-L*.085),(B*.29,1.86,zc+L*.085),plano('c9ab74',.2,12),2.)]
    for s in(-1,1): # remos timoneros
        par.append(tubo(recta((s*B*.30,1.9,-L*.36),(s*B*.62,-.6,-L*.47),6,.0),.035,6,plano('6a4a2c',.2,8),1.));par.append(caja((s*B*.62-.03,-1.0,-L*.485),(s*B*.62+.03,.0,-L*.455),plano('6a4a2c',.2,8),2.))
    H=L*.46
    if pal:
        zm=L*.13;par+=[tubo(recta((-B*.22,.2,zm),(0,H,zm-.1),9,.02),np.linspace(.10,.06,9),7,plano('7a5a3a',.2,8),1.),tubo(recta((B*.22,.2,zm),(0,H,zm-.1),9,.02),np.linspace(.10,.06,9),7,plano('7a5a3a',.2,8),1.)]
        par.append(tubo(recta((-B*.7,H*.96,zm+.12),(B*.7,H*.96,zm+.12),9,.04),.05,6,plano('7a5a3a',.2,8),1.))
        for a,b in(((0,H,zm-.1),(0,P[-1*k+4][1],L*.47)),((0,H,zm-.1),(0,1.2,-L*.40)),((0,H,zm-.1),(B*.4,.6,-L*.28)),((0,H,zm-.1),(-B*.4,.6,-L*.28))): par.append(tubo(recta(a,b,6,.05),.014,4,plano('8d7850',.1,8),1.,False))
    else: par.append(tubo(recta((0,2.1,-L*.30),(0,2.15,L*.30),9,.05),.085,6,plano('7a5a3a',.2,8),1.))
    guarda(n,par,'madera',dist=1.2,suelo=0)
    if vela:
        g=np.linspace(0,1,9);A,Bb=np.meshgrid(g,g,indexing='ij');X=(A-.5)*2*(B*.68-(1-Bb)*B*.16);Y=1.9+Bb*(H*.95-1.9);Z=L*.13+.22+np.sin(A*np.pi)*np.sin(np.clip(Bb*1.05,0,1)*np.pi)*L*.055;P2=np.stack([X,Y,Z],-1).reshape(-1,3);j=(np.arange(8)[:,None]*9+np.arange(8)).ravel();T2=np.concatenate([np.stack([j,j+9,j+1],1),np.stack([j+1,j+9,j+10],1)]);N2=nverts(P2,T2)
        guarda(n,[(P2,N2,plano('ddd0b2',.10,2)(P2,N2),P2[:,:2]*.35,T2)],'tela',dist=.8,suelo=0)
def palmera(n,alto,nf,nl,sem,lig=False):
    r=np.random.default_rng(sem);C=recta((0,-.4,0),(r.uniform(-.9,.9),alto,r.uniform(-.9,.9)),7 if lig else 26,.35,sem);a=np.linspace(0,1,len(C));rad=.21-.06*a+.05*np.exp(-a*9)
    if not lig: rad=rad*(1+.09*np.sin(np.arange(len(C))*np.pi))
    guarda(n,[tubo(C,rad,5 if lig else 11,lambda P,N:plano('7f6a50',.3,7)(P,N)*(.8+.3*np.sin(P[:,1]*19))[:,None],1.2,False,irr=0 if lig else .16,semi=sem)],'corteza',dist=.5,suelo=0)
    top=C[-1];P=[];N=[];K=[];T=[];U=[];o=0;c0=lin('66743a');c1=lin('8b8a4e');cs=lin('9a7f4c')
    for i in range(nf):
        el=np.interp((i+.5)/nf,[0,.18,.8,1],[1.35,1.0,.05,-1.0]);az=i*2.39996+r.normal()*.12;L=r.uniform(2.9,3.7)*(1 if el<1.1 else .8);seco=el<-.55;d=np.array([np.cos(az),0,np.sin(az)]);lat=np.array([-np.sin(az),0,np.cos(az)]);m=6 if lig else 13;s=np.linspace(0,1,m)
        ang=el-s**1.4*(1.15+.25*r.random());st=L/(m-1);X=np.r_[0,np.cumsum(np.cos(ang[:-1])*st)];Y=np.r_[0,np.cumsum(np.sin(ang[:-1])*st)];R=top+d*X[:,None]+np.array([0,1,0])*Y[:,None];tg=nor(np.gradient(R,axis=0));up=nor(np.cross(lat,tg));up=up*np.sign(up[:,1:2]+1e-6)
        co=(cs if seco else c0)*(.75+.5*r.random())
        for q in range(nl):
            u=.14+.86*(q+.5)/nl;j=min(m-2,int(u*(m-1)));f=u*(m-1)-j;p0=R[j]*(1-f)+R[j+1]*f;t=tg[j];l=(.62*np.sin(np.pi*min(1,u*.86+.12))+.10)*(1.35 if lig else 1);w=.05 if not lig else .30
            for sg in(-1,1):
                e=nor(lat*sg*.80+t*.62+up[j]*.28);p1=p0+e*l-np.array([0,.10*l,0]);b=t*w;nn=nor(up[j]+lat*sg*-.25+np.array([0,.4,0]));P+= [p0-b,p0+b,p1];N+=[nn]*3;v=(.72+.38*u)*(.9+.2*r.random());K+=[co*v*.75,co*v*.75,(co*.7+c1*.3)*v*1.15];U+=[(0,0),(1,0),(.5,1)];T.append((o,o+1,o+2));o+=3
        for j in range(m-1): # raquis
            w=lat*.035*(1-s[j]);P+=[R[j]-w,R[j]+w,R[j+1]];N+=[up[j]]*3;K+=[c1]*3;U+=[(0,0),(1,0),(.5,1)];T.append((o,o+1,o+2));o+=3
    guarda(n,[(np.array(P),np.array(N),np.clip(np.array(K),0,1),np.array(U,float),np.array(T))],'hoja',dist=1.2,suelo=0,fuerza=1.)
def mata(n,tallos,alto,umb,sem,h0,h1):
    r=np.random.default_rng(sem);P=[];N=[];K=[];T=[];U=[];o=0;a0=lin(h0);a1=lin(h1)
    for i in range(tallos):
        an=r.uniform(0,6.283);d=r.uniform(0,.55)**.7;b=np.array([np.cos(an)*d,0,np.sin(an)*d]);l=alto*r.uniform(.7,1.1);to=b*(1+r.uniform(.3,.9))+np.array([0,l,0]);w=np.array([np.cos(an+1.6),0,np.sin(an+1.6)])*(.016 if umb else .03);n0=nor(np.array([np.cos(an),1.2,np.sin(an)]));v=r.uniform(.8,1.15)
        P+=[b-w,b+w,to+w*.4,to-w*.4] ;N+=[n0]*4;K+=[a0*v*.45,a0*v*.45,a0*v,a0*v];U+=[(0,0)]*4;T+=[(o,o+1,o+2),(o,o+2,o+3)];o+=4
        if umb:
            for q in range(umb):
                z=r.uniform(0,6.283);e=nor(np.array([np.cos(z),r.uniform(.15,1.5),np.sin(z)]));p1=to+e*.24;w=nor(np.cross(e,[0,1,.1]))*.028;P+=[to,p1-w,p1+w];N+=[nor(e+[0,.6,0])]*3;K+=[a1*v*.8,a1*v*1.2,a1*v*1.2];U+=[(0,0)]*3;T.append((o,o+1,o+2));o+=3
    guarda(n,[(np.array(P),np.array(N),np.clip(np.array(K),0,1),np.array(U,float),np.array(T))],'hoja',dist=.6,fuerza=.6)
def lejos(n):
    f=f'mont_{n}.npz'
    if not os.path.exists(f): print('sin',f);return
    d=np.load(f);PP=[];CC=[];TT=[];o=0
    for k,c0,t in(('piel',lin('9a6a48'),170),('tela',None,90),('pelo',None,24)):
        p,t0,c=d[k+'_p'].astype(np.float32),d[k+'_t'],d[k+'_c']
        if len(p)==0: continue
        q=np.round(p,4);_,i,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);p2=p[i];t2=inv.ravel()[t0];t2=t2[(t2[:,0]!=t2[:,1])&(t2[:,1]!=t2[:,2])&(t2[:,0]!=t2[:,2])];P,T=fs.simplify(p2,t2.astype(np.int32),target_count=t)
        from scipy.spatial import cKDTree;ii=cKDTree(p).query(P)[1];C=c[ii][:,:3];C=C*(np.array([.62,.36,.22]) if k=='piel' else 1);PP.append(P);CC.append(C);TT.append(T+o);o+=len(P)
    P=np.concatenate(PP).astype(float);T=np.concatenate(TT);guarda('lej_'+n,[(P,nverts(P,T),np.clip(np.concatenate(CC),0,1),P[:,:2],T)],'lejos',dist=.5,fuerza=.8)
def main():
    cal=plano('d9caa6',.10,5)
    patin=[tubo(CubicSpline([0,.1,.6,.9,1],np.array([(x,.10,-1.35),(x,.085,-1.1),(x,.085,.5),(x*.98,.13,1.2),(x*.95,.36,1.52)]))(np.linspace(0,1,20)),np.interp(np.linspace(0,1,20),[0,.1,.8,1],[.07,.085,.08,.05]),9,plano('7a5a38',.24,12),1.6,irr=.05,semi=i) for i,x in enumerate((-.42,.42))]
    trav=[tubo(recta((-.55,.185,z),(.55,.185,z),7,.01,30+i),.045,7,plano('856643',.24,15),1.8,irr=.08,semi=i+5) for i,z in enumerate((-1.0,-.4,.2,.8))]
    cu=lambda z,s:[tubo(np.array([(-.52,.2,z),(-.60,.55,z+s),(-.60,1.02,z+s),(-.5,1.07,z+s),(0,1.09,z),(.5,1.07,z-s),(.60,1.02,z-s),(.60,.55,z-s),(.52,.2,z)]),.018,6,plano('a08856',.2,30),3.,False)]
    guarda('trineo',patin+trav+cu(-.55,.05)+cu(.35,-.06),'madera',dist=.4)
    blk=lambda e,sem,nt=900:sdf(lambda p:((np.abs((p-[0,e[1],0])/e)**9).sum(-1)**(1/9)-1)*min(e)+ruido(p+sem,2.3,3)*.018+ruido(p+sem,9,2)*.008,(-e[0]*1.2,-.1,-e[2]*1.2),(e[0]*1.2,e[1]*2.2,e[2]*1.2),.045,nt,cal,.8)
    b=blk((.56,.40,.80),0);b[0][:,1]+=.23;guarda('carga',[b],'caliza',dist=.4)
    for i,e in enumerate(((.62,.38,.72),(.70,.42,.55),(.52,.36,.62))): guarda(f'sillar{i}',[blk(e,3+i*7)],'caliza',dist=.5);guarda(f'sillar{i}b',[blk(e,3+i*7,110)],'caliza',dist=.5)
    guarda('vara',[tubo(recta((0,-1.0,0),(0,.62,0),14,.010,7),np.interp(np.linspace(0,1,14),[0,1],[.012,.016]),7,plano('6d4e30',.2,9),2.,irr=.05)],'madera',suelo=0)
    guarda('palanca',[tubo(recta((0,0,-1.7),(0,0,1.7),16,.02,51),np.interp(np.linspace(0,1,16),[0,.9,1],[.036,.050,.034]),8,plano('7a5c3c',.22,9),1.6,irr=.06)],'madera',suelo=0)
    jar=torno([(.015,0),(.07,.03),(.118,.13),(.112,.24),(.062,.33),(.058,.38),(.074,.405)],'a8623c');guarda('jarra',[jar],'ceramica',suelo=0,dist=.2)
    tin=torno([(.05,0),(.17,.07),(.25,.30),(.225,.55),(.12,.70),(.115,.76),(.15,.80)],'9d5a37');guarda('tinaja',[tin],'ceramica',dist=.4)
    # papiro del escriba sobre el faldellin y paleta
    g=np.linspace(-1,1,13);A,Bb=np.meshgrid(g,[0,1.],indexing='ij');P=np.stack([A*.19,.012*np.cos(A*2.2)-.01,(Bb-.5)*.24],-1).reshape(-1,3);j=np.arange(12)*2;T=np.concatenate([np.stack([j,j+1,j+2],1),np.stack([j+2,j+1,j+3],1)]);N=nverts(P,T);T=T if N[:,1].mean()>0 else T[:,::-1];N=N*np.sign(N[:,1].mean())
    guarda('papiro',[(P,N,plano('cdb27a',.15,30)(P,N),P[:,[0,2]]*3,T),tubo([(-.19,.005,-.12),(-.19,.005,.12)],.017,8,plano('c2a56c',.15,30)),tubo([(.19,.005,-.12),(.19,.005,.12)],.013,8,plano('c2a56c',.15,30))],'paja',suelo=0,dist=.1)
    # bloque de revestimiento con el talud de 51,8 grados
    h=1.05;c=h/1.2729;w=.75;Q=np.array([(-w,0,.0),(w,0,0),(w,h,-c),(-w,h,-c),(-w,0,-2),(w,0,-2),(w,h,-2),(-w,h,-2)],float);F=[(0,1,2,3),(3,2,6,7),(1,5,6,2),(4,0,3,7),(5,4,7,6)];P=[];N=[];T=[];U=[]
    for f in F:
        q=Q[list(f)];nn=nor(np.cross(q[1]-q[0],q[2]-q[0]));o=len(P)*4;P.append(q);N.append(np.tile(nn,(4,1)));e=nor(q[1]-q[0]);U.append(np.stack([(q-q[0])@e,(q-q[0])@np.cross(nn,e)],1));T+=[(o,o+1,o+2),(o,o+2,o+3)]
    P,N=np.concatenate(P),np.concatenate(N);guarda('revestido',[(P,N,plano('eee3c6',.05,4)(P,N),np.concatenate(U),np.array(T))],'caliza',dist=.8)
    guarda('piedra_pulir',[sdf(lambda p:elip(p,(0,0,0),(.085,.035,.055))+ruido(p,18,2)*.003,(-.11,-.06,-.08),(.11,.06,.08),.007,220,plano('6b6259',.15,20))],'piedra',suelo=0)
    rr=np.random.default_rng(5);cr=[];
    esp_=lambda:None
    # cesta de panes
    t=np.linspace(0,1,150);an=t*8*2*np.pi;r=.13+(.05)*np.sin(t*1.35)/np.sin(1.35);C=np.stack([np.cos(an)*r,t*.14+.01,np.sin(an)*r],1);cc=lin('b0915a')
    pan=[(p[0]*[1,.62,1]+[np.cos(q)*.085*k,.145+.02*(1-k),np.sin(q)*.085*k],)+tuple(p[1:]) for q,k in((0,1),(1.26,1),(2.5,1),(3.8,1),(5,1),(0,0)) for p in[sdf(lambda p:elip(p,(0,0,0),(.055,.055,.055)),(-.07,)*3,(.07,)*3,.012,120,plano('b98a4c',.25,20))]]
    guarda('cesta_pan',[tubo(C,.011,5,lambda P,N:np.clip(cc*(1+.2*np.sin(np.arctan2(P[:,2],P[:,0])*40))[:,None],0,1),2.)]+pan,'cesteria',dist=.25)
    barca('barca_v',17,4.4,True,True);barca('barca_c',22,6.0,False,False);barca('barca_s',9.5,2.2,False,False)
    for i,(h,s) in enumerate(((9.5,3),(7.2,8))): palmera(f'palmera{i}',h,30,17,s);palmera(f'palmera{i}b',h,15,5,s,True)
    mata('papiros',26,2.6,9,3,'5d7336','8f9a4c');mata('canas',34,1.5,0,5,'6c7d3a','8f9a4c')
    for n in('tiraA','tiraB','palanca','aguador','capataz','sacerdote','portadora','pulidor'): lejos(n)
    np.savez('objetos.npz',**S)
main()
