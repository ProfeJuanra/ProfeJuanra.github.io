"""Claves de animación (giros locales por hueso) y agarre de las herramientas en la mano."""
import numpy as np,humano as H,personas as Q,json,copy
from patron import estirar
HUE=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[a+s for s in('_l','_r') for a in('clavicle','upperarm','lowerarm','hand')]
ag=Q.agarre;u=H.uni
def mano(P,s,**k): P['mano_'+s]={**P['mano_'+s],**k}
def movs(n,p):
    n=Q.P[n].get('mov',n);K=[]
    def c(): K.append(copy.deepcopy(p));return K[-1]
    if n=='moledora':
        for dz,co in((-.075,-5),(.095,9)):
            q=c();q['columna']=(q['columna'][0]+co,0,0)
            for s,x in(('l',.085),('r',-.085)): mano(q,s,p=(x,.262,.50+dz))
    if n=='tallador':
        q=c();mano(q,'r',p=(-.15,.90,.33));q=c();mano(q,'r',p=(-.045,.735,.345));q['columna']=(33,-3,0)
    if n=='hachero':
        for ce,di,co,gi in(((0,1.32,.42),(0,.80,-.60),2,6),((0,1.16,.50),(0,.75,.66),14,14),((0,.70,.52),(0,-.50,.87),34,26)):
            q=c();di=u(di);ce=np.array(ce);q['columna']=(co,0,0);q['giro']=(gi,0,0);q['mano_l']=ag(ce,di,(-.8,.1,.35),-1,codo=(1,-.7,.1));q['mano_r']=ag(ce+di*.13,di,(.8,.1,.35),1,codo=(-1,-.7,.1));q['cabeza']=(14-co*.5,0,0)
    if n=='tejedora': q=c();mano(q,'r',p=(-.24,1.14,.38));q=c();mano(q,'r',p=(.06,1.19,.42));q['columna']=(7,4,0)
    if n=='sellador':
        for a,b in((0,.05),(.05,0)): q=c();mano(q,'l',p=(.17+a*.3,.225+a*.5,.60-a));mano(q,'r',p=(-.15-b*.3,.225+b*.5,.55-b))
    if n=='cavador': q=c();q=c();q['columna']=(28,0,0);mano(q,'l',p=(.10,.33,.36));mano(q,'r',p=(-.10,.33,.36))
    if n=='segador1':
        for cx,cz,g in((-.22,.46,-12),(-.02,.36,2)): q=c();q['mano_r']=ag((cx,.44,cz),(-.75,.15,-.2+g*.02),(.15,-.35,.9),1,codo=(-1,.2,-.4));q['columna']=(30,-8+g*.4,0)
    if n=='segador3':
        for cx,cz,g in((-.24,.37,-10),(-.05,.29,4)): q=c();q['mano_r']=ag((cx,.36,cz),(-.7,.1,-.3+g*.02),(.15,-.35,.9),1,codo=(-1,.2,-.4));q['columna']=(26,10+g*.4,0)
    if n=='tirador1':
        for a in(-1,1): q=c();q['giro']=(30+a*4,0,0);q['pelvis']=(0,.76-a*.012,.02+a*.05);[mano(q,z,p=np.array(q['mano_'+z]['p'])+(0,-.03*a,.075*a)) for z in 'lr']
    if n=='tirador2':
        for a in(-1,1): q=c();q['giro']=(-12-a*5,0,0);q['pelvis']=(0,.72-a*.015,-.12-a*.05);[mano(q,z,p=np.array(q['mano_'+z]['p'])+(0,-.01*a,-.085*a)) for z in 'lr']
    if n=='palanquero':
        for a in(-1,1): q=c();q['giro']=(24+a*5,0,0);q['pelvis']=(0,.80-a*.02,-.06+a*.02);[mano(q,z,p=np.array(q['mano_'+z]['p'])+(0,-.055*a,.02*a)) for z in 'lr']
    if n=='aguador':
        for a in(0,1): q=c();q['columna']=(20+a*8,0,0);[mano(q,z,p=np.array(q['mano_'+z]['p'])+(0,-.05*a,.03*a)) for z in 'lr']
    if n=='escriba':
        for a in(0,1): q=c();mano(q,'r',p=(-.07+.07*a,.43,.33))
    if n=='pulidor':
        for a in(-1,1): q=c();q['columna']=(18+a*4,0,0);[mano(q,z,p=np.array(q['mano_'+z]['p'])+(0,.045*a,.05*a)) for z in 'lr']
    if n=='oferente': q=c();q=c();q['columna']=(27,0,0);[mano(q,z,p=np.array(q['mano_'+z]['p'])+(0,-.10,.07)) for z in 'lr']
    return K
UT=dict(capataz=('hand_l','vara',(.30,1.05,.30),(0,1,0),(0,0,1)))
R=H.base()['R']
for n,d in Q.P.items():
    V=H.cuerpo(d['sexo'],d['edad'],d['musculo'],d['peso'],Q.CARA[d['cara']],d['alto']);J=H.articulaciones(V);estirar(J,d);G0,X0=H.posar(J,d['pose'],d['alto']);out=dict(q0=[],claves=[])
    def loc(G): 
        r=[]
        for h in HUE:
            p=R[h]['parent'];q=H.mat2q((G[p].T if h!='pelvis' else np.eye(3))@G[h]);r.append([round(float(x),4) for x in(q[1],q[2],q[3],q[0])])
        return r
    out['q0']=loc(G0)
    for p in movs(n,d['pose']): G,_=H.posar(J,p,d['alto']);out['claves'].append(loc(G))
    if n in UT:
        h,ob,c,y,z=UT[n];y=u(y);z=np.array(z,float);z=u(z-y*(z@y));M=np.stack([np.cross(y,z),y,z],1);M=G0[h].T@M;t=G0[h].T@(np.array(c)-X0[h]);out['util']=dict(mano=h,que=ob,p=t.round(4).tolist(),q=[round(float(x),4) for x in H.mat2q(M)[[1,2,3,0]]])
    json.dump(out,open(f'anim_{n}.json','w'));print(n,len(out['claves']))
