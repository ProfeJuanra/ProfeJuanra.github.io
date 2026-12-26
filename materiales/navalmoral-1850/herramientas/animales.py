"""Animales de la escena modelados como superficies continuas (huesos y masas musculares fundidos), no con cajas. Z al frente, Y arriba, metros."""
import numpy as np,sys
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,gaussian_filter
import fast_simplification as fs
from pelo import nverts,nor
R3=gaussian_filter(np.random.default_rng(9).random((48,48,48)),.7,mode='wrap');R3=(R3-R3.mean())/R3.std()*.5
def ruido(p,f,o=2):
    r=0;a=1
    for _ in range(o): r=r+a*map_coordinates(R3,((p*f)%48).reshape(-1,3).T,order=1,mode='grid-wrap').reshape(p.shape[:-1]);a*=.5;f=f*2.1
    return r
def bola(p,a,b,r1,r2,sx=1.,sy=1.):
    q=(p-a)/[sx,sy,1];ba=(np.array(b)-a)/[sx,sy,1];h=np.clip((q@ba)/(ba@ba+1e-9),0,1);return np.linalg.norm(q-h[...,None]*ba,axis=-1)-(r1+(r2-r1)*h)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def rot(p,o,a): c,s=np.cos(a),np.sin(a);p=np.array(p,float);d=p-o;return np.array([p[0],o[1]+d[1]*c-d[2]*s,o[2]+d[1]*s+d[2]*c])
def sim(P): return [(k,)+tuple(np.array(x)*[s,1,1] if hasattr(x,'__len__') else x for x in q) for s in(1,-1) for k,*q in P]
ESP={}
def vaca(cuello=0.,cabeza=0.):
    o=np.array([0,.95,.50]);n=lambda *p:rot(p,o,cuello);nu=n(0,1.13,.95);h=lambda *p:rot(n(*p),nu,cabeza)
    C=[(.06,(0,.80,.40),(0,.78,.05),.25,.285,.86),(.06,(0,.78,.05),(0,.88,-.46),.285,.23,.9),(.05,(0,1.10,.36),(0,1.07,-.05),.085,.10,.8),(.05,(0,1.07,-.05),(0,1.10,-.52),.10,.10,1),(.05,(0,.60,.52),(0,.66,.25),.12,.13,.8),
       (.07,(0,.97,.48),n(0,1.08,.90),.20,.115,.72),(.04,(0,.70,.60),n(0,.93,.84),.075,.05,.42),(.04,h(0,1.14,.95),h(0,.93,1.24),.088,.060,.86),(.03,h(0,.90,1.262),h(0,.90,1.27),.062,.062,1.12),(.03,h(0,1.01,1.04),h(0,.93,1.18),.075,.05,.7)]
    C+=sim([(.05,(.14,1.02,-.44),(.15,1.02,-.56),.075,.06),(.10,(.14,.90,.34),(.165,.68,.44),.125,.10,.62),(.04,(.17,.66,.42),(.155,.60,.33),.09,.075,.8),(.03,(.155,.58,.34),(.145,.36,.39),.068,.043),(.02,(.145,.36,.39),(.14,.12,.37),.043,.032),(.015,(.14,.12,.37),(.14,.055,.405),.040,.044),
       (.10,(.12,.90,-.46),(.165,.64,-.33),.175,.115,.70),(.04,(.17,.66,-.34),(.145,.42,-.60),.105,.050,.75),(.02,(.145,.42,-.60),(.14,.13,-.56),.046,.034),(.015,(.14,.13,-.56),(.14,.055,-.52),.042,.045),(.02,h(.07,1.10,.955),h(.17,1.09,.91),.022,.036,1,.55),(.015,h(.17,1.09,.91),h(.225,1.055,.90),.036,.012,1,.55),(.012,h(.056,1.075,1.055),h(.05,1.06,1.08),.030,.022)])
    C+=[(.02,(0,1.08,-.62),(0,.86,-.755),.030,.020),(.02,(0,.86,-.755),(0,.52,-.74),.018,.016),(.03,(0,.50,-.74),(0,.34,-.74),.024,.034),(.05,(0,.56,-.28),(0,.55,-.36),.06,.055)]
    cu=[[h(s*.06,1.185,.95),h(s*.14,1.215,.945),h(s*.225,1.215,.98),h(s*.262,1.255,1.05),h(s*.25,1.33,1.09)] for s in(1,-1)]
    return dict(C=C,cu=cu,rc=(.028,.005),ojo=[h(s*.076,1.07,1.045) for s in(1,-1)],ro=.0155,v=.0135,tri=6400)
def oveja(cuello=0.,cabeza=0.,cabra=False):
    o=np.array([0,.52,.24]);n=lambda *p:rot(p,o,cuello);nu=n(0,.755,.42);h=lambda *p:rot(n(*p),nu,cabeza);e=.86 if cabra else 1.
    C=[(.04,(0,.47,.18),(0,.45,0),.150*e,.170*e,.84),(.04,(0,.45,0),(0,.50,-.23),.170*e,.145*e,.9),(.04,(0,.60,.16),(0,.60,-.25),.055,.06,.9),(.05,(0,.54,.24),n(0,.70,.37),.118*e,.074*e,.8),
       (.025,h(0,.755,.41),h(0,.655,.555),.055,.031,.84),(.015,h(0,.70,.455),h(0,.655,.53),.045,.030,.62),(.012,h(0,.645,.565),h(0,.642,.57),.030,.027,1.)]
    C+=sim([(.055,(.065,.50,.19),(.088,.36,.23),.078,.055,.62),(.02,(.088,.37,.21),(.080,.225,.215),.045,.024),(.015,(.080,.225,.215),(.078,.075,.205),.023,.0165),(.008,(.078,.07,.205),(.078,.028,.225),.020,.022),
       (.055,(.065,.50,-.22),(.092,.36,-.17),.10,.062,.66),(.02,(.095,.37,-.17),(.082,.245,-.295),.058,.026,.8),(.015,(.082,.245,-.295),(.080,.08,-.275),.0235,.0175),(.008,(.080,.075,-.275),(.080,.028,-.255),.021,.023),
       (.012,h(.036,.762,.415),h(.085,.752,.39),.011,.021,1,.5),(.01,h(.085,.752,.39),h(.128,.728,.385),.021,.006,1,.5),(.008,h(.034,.728,.465),h(.031,.72,.48),.0165,.012)])
    C+=[(.02,(0,.585,-.34),(0,.50 if not cabra else .65,-.385 if not cabra else -.43),.026,.014)]
    if cabra: C+=[(.01,h(0,.625,.545),h(0,.555,.545),.018,.005,.8)];cu=[[h(s*.022,.800,.415),h(s*.032,.880,.395),h(s*.044,.945,.335),h(s*.060,.975,.255),h(s*.078,.965,.18)] for s in(1,-1)]
    else: cu=[[h(s*.030,.795,.41),h(s*.060,.84,.375),h(s*.095,.835,.325),h(s*.118,.785,.305),h(s*.128,.735,.335),h(s*.135,.715,.385)] for s in(1,-1)]
    return dict(C=C,cu=cu,rc=(.0165 if not cabra else .0145,.004),ojo=[h(s*.0445,.7265,.468) for s in(1,-1)],ro=.0085,v=.0085,tri=5200,lana=0 if cabra else .016)
def cerdo(cuello=0.,cabeza=0.):
    o=np.array([0,.50,.28]);h=lambda *p:rot(p,o,cuello)
    C=[(.05,(0,.45,.22),(0,.42,0),.165,.175,.78),(.05,(0,.42,0),(0,.45,-.28),.175,.140,.84),(.04,(0,.60,.18),(0,.57,-.20),.055,.05,.6),(.06,(0,.49,.26),h(0,.49,.40),.155,.125,.82),(.04,h(0,.50,.41),h(0,.415,.555),.112,.062,.80),(.025,h(0,.415,.555),h(0,.385,.625),.058,.046,.92),(.006,h(0,.382,.635),h(0,.381,.643),.044,.044,1.05),(.03,h(0,.42,.46),h(0,.36,.57),.080,.040,.86)]
    C+=sim([(.03,(.085,.42,.22),(.10,.27,.24),.085,.055,.7),(.02,(.10,.27,.24),(.095,.15,.235),.042,.026),(.01,(.095,.15,.235),(.095,.03,.25),.025,.025),(.03,(.085,.42,-.25),(.105,.27,-.21),.105,.06,.7),(.02,(.105,.27,-.21),(.095,.17,-.31),.052,.028),(.01,(.095,.17,-.31),(.095,.03,-.29),.026,.026),(.012,h(.058,.595,.41),h(.088,.650,.44),.034,.036,1,.9),(.012,h(.088,.650,.44),h(.105,.655,.505),.034,.010,1,.7)])
    C+=[(.015,(0,.50,-.40),(.02,.40,-.445),.016,.009)]
    return dict(C=C,cu=[],rc=(0,0),ojo=[h(s*.068,.510,.490) for s in(1,-1)],ro=.0085,v=.0095,tri=4600,cerda=1)
def perro(cuello=0.,cabeza=0.):
    o=np.array([0,.45,.20]);n=lambda *p:rot(p,o,cuello);nu=n(0,.60,.30);h=lambda *p:rot(n(*p),nu,cabeza)
    C=[(.03,(0,.385,.17),(0,.375,.02),.105,.103,.78),(.03,(0,.375,.02),(0,.425,-.20),.098,.072,.8),(.03,(0,.47,.13),(0,.475,-.20),.035,.035,1),(.04,(0,.44,.18),n(0,.570,.27),.092,.070,.88),(.02,h(0,.595,.300),h(0,.590,.345),.068,.058,1.0),(.02,h(0,.572,.375),h(0,.552,.452),.043,.031,.95),(.006,h(0,.566,.470),h(0,.566,.474),.0165,.015,1.1)]
    C+=sim([(.02,(.055,.41,.17),(.066,.29,.16),.055,.036,.7),(.015,(.066,.29,.16),(.062,.13,.185),.030,.020),(.01,(.062,.13,.185),(.062,.05,.19),.020,.020),(.008,(.062,.028,.195),(.062,.022,.22),.021,.018,1.1,.9),(.025,(.055,.41,-.19),(.070,.28,-.15),.070,.043,.72),(.015,(.070,.28,-.15),(.062,.165,-.255),.038,.021),(.01,(.062,.165,-.255),(.062,.05,-.225),.020,.020),(.008,(.062,.028,-.22),(.062,.022,-.195),.021,.018,1.1,.9),(.012,h(.042,.640,.300),h(.056,.680,.305),.026,.021,1,1),(.010,h(.056,.680,.305),h(.066,.688,.345),.020,.008,1,.8)])
    C+=[(.02,(0,.465,-.25),(0,.50,-.34),.022,.024),(.02,(0,.50,-.34),(0,.60,-.385),.026,.026),(.02,(0,.60,-.385),(0,.665,-.33),.026,.010)]
    return dict(C=C,cu=[],rc=(0,0),ojo=[h(s*.033,.603,.392) for s in(1,-1)],ro=.0075,v=.0075,tri=4600,cerda=.6)
lin=lambda h:np.array([((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in[int(h[i:i+2],16)/255 for i in(0,2,4)]])
def hacer(e,D,colf):
    v=D['v'];A=np.array([x for c in D['C'] for x in(c[1],c[2])]);r=max(c[3] for c in D['C']);lo=A.min(0)-.12-.0*r;hi=A.max(0)+.12;lo-= [.12,0,.1];hi+=[.12,.1,.1]
    n=((hi-lo)/v).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+v*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).astype(np.float32);f=None
    for c in D['C']:
        d=bola(g,c[1],c[2],*c[3:]);f=d if f is None else smin(f,d,c[0])
    M,T,_,_=marching_cubes(f,0.,spacing=(v,)*3);M=M+lo;T=T[:,::-1] if False else T
    N=nverts(M,T);
    if ((M-M.mean(0))*N).sum()<0: T=T[:,::-1];N=-N
    cu0=np.array(D['ojo']).mean(0);dc=np.linalg.norm((M-cu0)*[.8,1,1],axis=1);cuerpo=np.clip((M[:,1]-(.42 if e.startswith('v') else .26))/.08,0,1)*np.clip((dc-(.09 if D.get('lana') else .2))/.07,0,1)
    if D.get('lana'):
        from scipy.spatial import cKDTree;rg=np.random.default_rng(3);S=M[rg.choice(len(M),950)];d2=cKDTree(S).query(M,k=2)[0];cel=np.clip(1-(d2[:,0]/.030)**2,0,1);M=M+N*(cuerpo*(.012+.013*cel+.006*ruido(M,22,1)))[:,None]
    M=M+N*(ruido(M,14,2)*.0022+ruido(M,5,1)*.003*(1 if not e.startswith('v') else 2))[:,None]
    M,T=fs.simplify(M.astype(np.float32),T.astype(np.int32),target_count=D['tri']);M=M.astype(float);N=nverts(M,T)
    C,uv=colf(M,N,cuerpo_f:=None,D);P,NN,CC,UU,TT=[M],[N],[C],[uv],[T];o=len(M)
    # lomo -> UV: pelo tendido hacia atrás y hacia abajo
    for cu in D['cu']:
        K=np.array(cu);t=np.linspace(0,len(K)-1,22);from scipy.interpolate import CubicSpline;q=CubicSpline(np.arange(len(K)),K)(t);tg=nor(np.gradient(q,axis=0));u=nor(np.cross(tg,[.2,.3,1.]));w=np.cross(tg,u);a=np.linspace(0,2*np.pi,9);f=np.linspace(0,1,22);rr=D['rc'][0]*(1-f**1.4)+D['rc'][1]*f**1.4;rr=rr*(1+.05*np.sin(f*70)*(1-f));n1=np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*w[:,None];p=q[:,None]+n1*rr[:,None,None];j=(np.arange(21)[:,None]*9+np.arange(8)).ravel()+o
        P.append(p.reshape(-1,3));NN.append(n1.reshape(-1,3));c0,c1=(lin('cdbf9f'),lin('2c2620')) if e.startswith('v') else (lin('8d7b61'),lin('4c4032'));k=np.clip((f-.55)/.4,0,1)[:,None]**1.2;cc=(c0*(1-k)+c1*k)*(.9+.14*np.sin(f*70))[:,None]*np.clip(.45+f*4,0,1)[:,None];CC.append(np.repeat(cc,9,0));UU.append(np.tile([.03,.03],(len(p)*9,1)));TT.append(np.concatenate([np.stack([j,j+1,j+10],1),np.stack([j,j+10,j+9],1)]));o+=len(p)*9
    for x in D['ojo']:
        th,ph=np.meshgrid(np.linspace(0,np.pi,7),np.linspace(0,2*np.pi,11),indexing='ij');q=np.stack([np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph)],-1).reshape(-1,3);j=(np.arange(6)[:,None]*11+np.arange(10)).ravel()+o;P.append(np.array(x)+q*D['ro']);NN.append(q);CC.append(np.tile([.012,.008,.006],(77,1)));UU.append(np.tile([.03,.03],(77,1)));TT.append(np.concatenate([np.stack([j,j+1,j+12],1),np.stack([j,j+12,j+11],1)]));o+=77
    P,NN,CC,UU,TT=map(np.concatenate,(P,NN,CC,UU,TT));y0=P[:,1].min();P[:,1]-=y0+.004;return dict(p=P,n=NN,c=CC,u=UU,t=TT)
def uvs(M,esc):
    # cilíndrica alrededor del eje del cuerpo; en patas, por altura
    a=np.arctan2(M[:,0],M[:,1]-M[:,1].max()*.55);return np.stack([a*.35*esc,M[:,2]*1.0*esc],1)
def pinta(base,vientre,patas,morro,man=.12,franja=None,lomo=None,pezu='2a2420'):
    b,v,pa,mo,pz=map(lin,(base,vientre,patas,morro,pezu))
    def f(M,N,_,D):
        y=M[:,1];H=y.max();ho=np.array(D['ojo']).mean(0);c=np.tile(b,(len(M),1));mix=lambda c,k,q:c*(1-k[:,None])+q*k[:,None];s=np.clip
        c=mix(c,s(-N[:,1]*1.3-.35,0,1)*s((y-.2)/.1,0,1)*.8,v);yp=.42 if H>.9 and D['v']>.012 else .27;c=mix(c,s((yp-y)/.12,0,1)*.9,pa)
        # hocico: lejos de los ojos hacia delante
        d=np.linalg.norm(M-ho,axis=1);cb=(np.linalg.norm(M-ho,axis=1)<(.36 if yp>.3 else .19))&(np.linalg.norm(M-ho,axis=1)>(.17 if yp>.3 else .085))
        pun=np.array(D['C'][[i for i,q in enumerate(D['C'])][-1]][1]) if False else None
        z=M@nor(hocico(D)-ho);zz=(z-z[np.linalg.norm(M-hocico(D),axis=1).argmin()]);c=mix(c,np.exp(-(np.linalg.norm(M-hocico(D),axis=1)/(.075 if yp>.3 else .038))**4),mo)
        if lomo: c=mix(c,np.exp(-(M[:,0]/(.05*H))**2)*s(N[:,1]*2-.6,0,1)*.7,lin(lomo))
        if D.get('lana'): l=s((d-.10)/.05,0,1)*s((y-.27)/.05,0,1);c=mix(mix(c,1-l,pa),np.zeros(len(M)),pa)
        c=mix(c,s((.045 if yp<.3 else .075)-y,0,.012)/.012,pz);c=c*(1+man*ruido(M,9,3)*1.1)[:,None];return s(c,0,1),uvs(M,1.)
    return f
HOC={}
def hocico(D): return HOC[id(D['C'])]

def caballo(cuello=0.,cabeza=0.,burro=False):
    """Caballo (alzada 1,50 m) o asno (1,10 m). cuello>0 baja la cabeza (pastar o beber)."""
    k=.74 if burro else 1.;q=lambda *p:np.array(p)*k;o=q(0,1.28,.50);n=lambda *p:rot(q(*p),o,cuello);nu=n(0,1.82,.90);ca=1.17 if burro else 1.;hh=lambda x,y,z:rot(n(x*ca,1.82+(y-1.82)*ca,.90+(z-.90)*ca),nu,cabeza);g=.86 if burro else 1.;r=lambda x:x*k
    C=[(r(.07),q(0,1.14,.42),q(0,1.10,.05),r(.25),r(.285),.82),(r(.07),q(0,1.10,.05),q(0,1.17,-.44),r(.285),r(.25),.88),(r(.05),q(0,1.44,.36),q(0,1.38,0),r(.07),r(.08),.9),(r(.05),q(0,1.38,0),q(0,1.44,-.46),r(.08),r(.12),1.2),(r(.05),q(0,.96,.40),q(0,.94,0),r(.15),r(.155),.9),(r(.06),q(0,1.20,.50),q(0,1.16,.60),r(.17),r(.13),.9),
       (r(.09),q(0,1.30,.50),n(0,1.80,.88),r(.24)*g,r(.125)*g,.55),(r(.05),q(0,1.06,.58),n(0,1.56,.86),r(.12)*g,r(.085)*g,.5),
       (r(.04),hh(0,1.80,.92),hh(0,1.60,1.14),r(.12),r(.095),.78),(r(.04),hh(0,1.60,1.14),hh(0,1.42,1.33),r(.095),r(.066),.80),(r(.02),hh(0,1.397,1.352),hh(0,1.392,1.357),r(.064),r(.064),1.0),(r(.04),hh(0,1.68,.95),hh(0,1.50,1.10),r(.115),r(.07),.6),(r(.02),hh(0,1.49,1.14),hh(0,1.375,1.30),r(.05),r(.045),.8)]
    C+=sim([(r(.10),q(.14,1.26,.42),q(.165,.97,.38),r(.15),r(.10),.6),(r(.04),q(.165,.97,.38),q(.155,.62,.39),r(.085),r(.052),.85),(r(.02),q(.155,.62,.39),q(.155,.57,.39),r(.056),r(.052)),(r(.02),q(.155,.57,.39),q(.152,.26,.38),r(.040),r(.034)),(r(.015),q(.152,.26,.38),q(.152,.22,.385),r(.043),r(.041)),(r(.012),q(.152,.22,.385),q(.152,.11,.42),r(.036),r(.044)),(r(.008),q(.152,.09,.425),q(.152,.03,.44),r(.052),r(.062)),
       (r(.11),q(.13,1.25,-.44),q(.175,.97,-.36),r(.21),r(.13),.66),(r(.05),q(.175,.97,-.36),q(.165,.64,-.62),r(.115),r(.054),.75),(r(.02),q(.165,.64,-.62),q(.165,.585,-.63),r(.058),r(.05)),(r(.02),q(.165,.585,-.63),q(.16,.26,-.585),r(.043),r(.036)),(r(.015),q(.16,.26,-.585),q(.16,.22,-.58),r(.044),r(.042)),(r(.012),q(.16,.22,-.58),q(.16,.11,-.545),r(.037),r(.045)),(r(.008),q(.16,.09,-.54),q(.16,.03,-.525),r(.053),r(.062)),
       (r(.010),hh(.06,1.86,.90),hh(.078,2.00,.885) if not burro else hh(.10,2.10,.85),r(.034) if not burro else r(.042),r(.010),1,.6),(r(.012),hh(.070,1.672,1.04),hh(.068,1.662,1.055),r(.024),r(.018))])
    if not burro: cr=[(n(.025,1.885,.80),n(.03,1.50,.34),.045,.055,.6),(n(.075,1.80,.80),n(.085,1.42,.36),.04,.05,.5),(hh(0,1.87,.93),hh(0,1.74,1.05),.036,.015,.6),(q(0,1.42,-.60),q(0,1.22,-.76),.05,.07,1),(q(0,1.22,-.76),q(0,.55,-.80),.07,.035,.85)]
    else: cr=[(n(0,1.86,.86),n(0,1.50,.48),r(.026),r(.03),.35),(q(0,1.40,-.60),q(0,.95,-.72),r(.024),r(.022),1),(q(0,.95,-.72),q(0,.70,-.735),r(.03),r(.045),1)]
    C+=[(.02*k,a,b,r1,r2,sx) for a,b,r1,r2,sx in cr]
    return dict(C=C,cu=[],rc=(0,0),ojo=[hh(s*.090,1.705,1.02) for s in(1,-1)],ro=.017*k,v=.0145*k,tri=7600 if not burro else 6400,cerda=.5,alz=1.50*k,crin=[(a,b,max(r1,r2)*(1.5 if sx<1 else 1.3)) for a,b,r1,r2,sx in cr[(0 if not burro else 1):]])
def con_crin(f,col):
    cc=lin(col)
    def g(M,N,_,D):
        c,uv=f(M,N,_,D)
        for a,b,rr in D.get('crin',[]):
            ba=b-a;h=np.clip(((M-a)@ba)/(ba@ba),0,1);d=np.linalg.norm(M-a-h[:,None]*ba,axis=1);k=np.clip(1.55-d/rr,0,1)[:,None];c=c*(1-k)+cc*(1+.25*ruido(M,30,2))[:,None]*k
        return np.clip(c,0,1),uv
    return g
def gallina(cuello=0.,cabeza=0.):
    dy=.05;o=np.array([0,.27-dy,.07]);n=lambda x,y,z:rot((x,y-dy,z),o,cuello);h=n;B=lambda x,y,z:(x,y-dy,z)
    C=[(.02,B(0,.245,.04),B(0,.235,-.07),.085,.080,.86),(.02,B(0,.26,-.07),B(0,.34,-.17),.055,.020,.55),(.012,B(0,.33,-.15),B(0,.41,-.21),.045,.012,.35),(.02,B(0,.27,.07),n(0,.385,.125),.050,.030,.9),(.008,h(0,.395,.130),h(0,.40,.150),.030,.026,.85),(.004,h(0,.398,.165),h(0,.388,.192),.012,.003,.8),(.004,h(0,.425,.135),h(0,.432,.160),.016,.010,.3),(.004,h(0,.378,.158),h(0,.360,.162),.010,.008,.5)]
    C+=sim([(.006,(.035,.15,.01),(.038,.075,.0),.018,.007),(.003,(.038,.075,.0),(.038,.012,.015),.006,.006),(.002,(.038,.010,.015),(.036,.006,.055),.006,.004),(.002,(.038,.010,.015),(.06,.006,.04),.005,.003),(.002,(.038,.010,.015),(.018,.006,.04),.005,.003),(.012,B(.06,.26,.03),B(.07,.24,-.10),.045,.030,.45)])
    return dict(C=C,cu=[],rc=(0,0),ojo=[h(s*.021,.405,.150) for s in(1,-1)],ro=.0045,v=.0042,tri=2600,cerda=.3,alz=.38)
def main():
    T='b','v'
    PV=('5d3d24','7a5e41','3a281a','b7a48c',.10);v=dict(
     caballo_pie=(caballo(.0,.05),con_crin(pinta('5a3a22','6b4a2e','231a14','3a2c24',.08),'16110e')),caballo_bebe=(caballo(1.02,-.30),con_crin(pinta('33261e','40322a','1c1613','2a211c',.08),'120e0c')),caballo_tordo=(caballo(.12,.12),con_crin(pinta('7f7a72','8f8a81','4a463f','3a3632',.14),'d0cabf')),
     burro_pie=(caballo(.18,.10,True),con_crin(pinta('6e6257','c3bbac','5c5248','d8d0c2',.10,lomo='3a332d'),'2a2420')),burro_bebe=(caballo(1.0,-.30,True),con_crin(pinta('5a4c40','b9b1a2','4a4038','d0c8b8',.10,lomo='2e2722'),'221c18')),
     buey_pie=(vaca(.10,.05),pinta('6a3a22','7d5236','4a2a1a','b7a48c',.10,lomo='4a2617')),buey_negro=(vaca(.18,.10),pinta('2a2420','3a332d','1c1815','6a5e52',.08)),vaca_pasta=(vaca(1.12,-.42),pinta('6a3a22','7d5236','4a2a1a','b7a48c',.10,lomo='4a2617')),vaca_bebe=(vaca(.95,-.30),pinta('2a2420','3a332d','1c1815','6a5e52',.08)),
     oveja_pie=(oveja(0,.05),pinta('c2b396','b3a385','8a7a66','6a5a4c',.12)),oveja_pasta=(oveja(1.28,-.35),pinta('c2b396','b3a385','8a7a66','6a5a4c',.12)),oveja_mira=(oveja(-.2,.2),pinta('b8a88a','b3a385','8a7a66','6a5a4c',.12)),
     cabra_pie=(oveja(-.12,.12,True),pinta('6e4f33','a08a6c','33251a','2c211a',.12,lomo='22180f')),cabra_pasta=(oveja(1.2,-.35,True),pinta('3a2e26','6a5a4a','241c17','2c211a',.12)),
     cerdo_pie=(cerdo(0),pinta('2e2420','3a2e28','1e1714','4a3a33',.14,lomo='18110d')),cerdo_hoza=(cerdo(.42),pinta('2e2420','3a2e28','1e1714','4a3a33',.14,lomo='18110d')),perro=(perro(0,0),pinta('8a6a45','b39a78','9a7d58','1c1613',.12,lomo='5a4026')),
     gallina_pie=(gallina(.0),pinta('7a4a2a','9a6a42','b08a3a','b08a3a',.25,lomo='4a2a18',pezu='b08a3a')),gallina_pica=(gallina(1.25),pinta('2a2624','3a3430','b08a3a','b08a3a',.2,pezu='b08a3a')),gallina_blanca=(gallina(.5),pinta('cfc6b4','d8d0c0','b08a3a','b08a3a',.12,pezu='b08a3a')))
    PU={'vaca':(0,.90,1.31),'buey':(0,.90,1.31),'oveja':(0,.64,.595),'cabra':(0,.64,.595),'cerdo':(0,.381,.665),'perro':(0,.566,.478),'caballo':(0,1.385,1.36),'burro':(0,1.385,1.36),'gallina':(0,.39,.19)}
    S={};sel=sys.argv[1:]
    for n,(D,cf) in v.items():
        e=n.split('_')[0]
        if sel and not any(n.startswith(x) for x in sel): continue
        HOC[id(D['C'])]=hoc(n,e,D);m=hacer('v' if e in('vaca','buey','caballo','burro') else e[0],D,cf);print(n,len(m['p']),len(m['t']),m['p'].min(0).round(2),m['p'].max(0).round(2),flush=True)
        for k,a in m.items(): S[n+'|'+k]=a
    np.savez('animales%s.npz'%('_'+sel[0] if sel else ''),**S)
def hoc(n,e,D):
    # punta del hocico: extremo de cápsula del plano medio, cerca de los ojos, más adelantado y bajo
    ho=np.array(D['ojo']).mean(0);P=np.array([c[2] for c in D['C']]+[c[1] for c in D['C']],float);alz=D.get('alz',P[:,1].max());P=P[np.abs(P[:,0])<.02];d=P-ho;mk=np.linalg.norm(d,axis=1)<alz*.33;P=P[mk];d=d[mk];up=nor(np.array(D['ojo']).mean(0)-np.array(D['C'][0][1]));eje=nor(np.array([0,-.55,1.]));return P[(d@eje).argmax()]
main()
