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
def main():
    import json
    v=dict(
     vaca_pie=(vaca(-.05,.12),pinta('5d3d24','7a5e41','3a281a','b7a48c',.10,lomo='3a2617')),vaca_pasta=(vaca(1.12,-.42),pinta('5d3d24','7a5e41','3a281a','b7a48c',.10,lomo='3a2617')),
     oveja_pie=(oveja(0,.05),pinta('b09a7a','a58f70','4a382a','3b2d22',.12)),oveja_pasta=(oveja(1.28,-.35),pinta('b09a7a','a58f70','4a382a','3b2d22',.12)),oveja_mira=(oveja(-.2,.2),pinta('b09a7a','a58f70','4a382a','3b2d22',.12)),
     cabra_pie=(oveja(-.12,.12,True),pinta('6e4f33','a08a6c','33251a','2c211a',.12,lomo='22180f')),cabra_pasta=(oveja(1.2,-.35,True),pinta('6e4f33','a08a6c','33251a','2c211a',.12,lomo='22180f')),
     cerdo_pie=(cerdo(0),pinta('3a2c21','4a3a2c','251b14','4c3a31',.16,lomo='1c140e')),cerdo_hoza=(cerdo(.42),pinta('3a2c21','4a3a2c','251b14','4c3a31',.16,lomo='1c140e')),perro=(perro(0,0),pinta('7a5838','a18a6b','8f7352','1c1613',.12,lomo='4a3320')))
    PU={'vaca':(0,.90,1.31),'oveja':(0,.64,.595),'cabra':(0,.64,.595),'cerdo':(0,.381,.665),'perro':(0,.566,.478)};AN=dict(vaca_pie=(-.05,.12),vaca_pasta=(1.12,-.42),oveja_pie=(0,.05),oveja_pasta=(1.28,-.35),oveja_mira=(-.2,.2),cabra_pie=(-.12,.12),cabra_pasta=(1.2,-.35),cerdo_pie=(0,0),cerdo_hoza=(.42,0),perro=(0,0));OO={'vaca':((0,.95,.50),(0,1.13,.95)),'oveja':((0,.52,.24),(0,.755,.42)),'cabra':((0,.52,.24),(0,.755,.42)),'cerdo':((0,.50,.28),(0,0,0)),'perro':((0,.45,.20),(0,.60,.30))}
    S={}
    for n,(D,cf) in v.items():
        e=n.split('_')[0];o,nu=map(np.array,OO[e]);c,h=AN[n];q=rot(PU[e],o,c)
        if h: q=rot(q,rot(nu,o,c),h)
        HOC[id(D['C'])]=q;m=hacer(e[0],D,cf);print(n,len(m['p']),len(m['t']),m['p'].min(0).round(2),m['p'].max(0).round(2))
        for k,a in m.items(): S[n+'|'+k]=a
    np.savez('animales.npz',**S)
main()
