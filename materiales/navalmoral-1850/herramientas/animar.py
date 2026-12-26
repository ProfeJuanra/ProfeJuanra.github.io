"""Claves de animación (giros locales por hueso) y agarre de las herramientas en la mano."""
import numpy as np,humano as H,personas as Q,json,copy
from patron import estirar
HUE=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[a+s for s in('_l','_r') for a in('clavicle','upperarm','lowerarm','hand')]
ag=Q.agarre;u=H.uni
def mano(P,s,**k): P['mano_'+s]={**P['mano_'+s],**k}
def movs(n,p):
    K=[]
    def c(): K.append(copy.deepcopy(p));return K[-1]
    if n.startswith('lavandera'):
        for dz,co in((-.07,-5),(.09,8)):
            q=c();q['columna']=(q['columna'][0]+co,q['columna'][1],0)
            for s in 'lr': m=q['mano_'+s];mano(q,s,p=(m['p'][0],m['p'][1],m['p'][2]+dz))
    if n=='curtidor':
        for a,b in((0,.06),(.06,0)): q=c();mano(q,'l',p=(.14+a*.3,.50+a*.6,.52-a));mano(q,'r',p=(-.17-b*.3,.46+b*.6,.40-b))
    if n=='vecino':
        q=c();m=q['mano_r'];mano(q,'r',p=(m['p'][0]-.04,m['p'][1]+.07,m['p'][2]+.03));q['cabeza']=(4,-16,0);q=c();mano(q,'r',p=(m['p'][0]+.05,m['p'][1]-.05,m['p'][2]-.02))
    if n=='barrendera':
        k=1.54/1.64;B=u((.18,1,.12))
        for dx,dz in((-.10,.05),(.10,-.03)):
            q=c();q['mano_l']=ag(np.array((.06+dx*.4,1.12,.36+dz*.4))*k,B+np.array((dx*.5,0,dz*.5)),(-.75,.05,.6),-1,codo=(1,-.7,0));q['mano_r']=ag(np.array((.02+dx,.95,.34+dz))*k,B+np.array((dx*.5,0,dz*.5)),(.75,.05,.6),1,codo=(-1,-.7,0));q['columna']=(14,dx*40,-3)
    if n=='sentada':
        q=c();m=q['mano_r'];mano(q,'r',p=(m['p'][0]-.03,m['p'][1]+.05,m['p'][2]+.02));q=c()
    return K
VARA=((.02,1.24,.34),(0,1,.06),(0,0,1));kz=1.45/1.64;kb=1.63/1.6;ka=1.0;ke=1.54/1.64
UT=dict(labrador=('hand_l','vara',*VARA),zagal=('hand_l','vara_zagal',tuple(np.array(VARA[0])*kz),VARA[1],VARA[2]),anciano=('hand_r','baston',(-.27,.98,.30),(0,1,0),(0,0,1)),boyero=('hand_r','aguijada',tuple(np.array((-.27,.98,.30))*kb),(0,1,0),(0,0,1)),
  barrendera=('hand_r','escoba',tuple(np.array((.02,.95,.34))*ke+u((.18,1,.12))*.10),(.18,1,.12),(0,0,1)))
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
