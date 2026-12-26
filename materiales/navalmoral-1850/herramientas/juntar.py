import numpy as np,sys,json,os
from empaquetar import paquete
import personas as Q
HU=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[a+x for x in('_l','_r') for a in('clavicle','upperarm','lowerarm','hand')]
def vale(a,b): # ¿puede un vértice del hueso a depender también de b? (evita que una mano junto a la cara se pegue a ella)
    if a==b: return True
    if a[-2:] in('_l','_r') and b[-2:] in('_l','_r') and a[-2:]!=b[-2:]: return not any(k in a+b for k in('hand','lowerarm','upperarm'))
    ra,rb=[('hand','lowerarm','upperarm').index(h[:-2]) if h[:-2] in('hand','lowerarm','upperarm') else 3 for h in(a,b)]
    return abs(ra-rb)<=1
VALE=np.array([[vale(a,b) for b in HU] for a in HU])
def limpia(W):
    n=W*VALE[W.argmax(1)];return n/n.sum(1,keepdims=True)
M={};E={}
for n in Q.P:
    if not os.path.exists(f'mont_{n}.npz'): print('falta',n);continue
    d=np.load(f'mont_{n}.npz')
    for k in('piel','tela','pelo'): M[n+'.'+k]={a:d[f'{k}_{a}'] for a in 'pnwcut'}
    for k in('piel','tela'):
        m=M[n+'.'+k];m['w']=limpia(m['w']);D=m['w'].argmax(1)[m['t']];mano=np.isin(D,[HU.index('hand_l'),HU.index('hand_r')]);malo=mano.any(1)&(D<6).any(1);m['t']=m['t'][~malo]
        if malo.any(): print(n,k,'triángulos mano-cuerpo quitados:',malo.sum())
    E[n]=dict(p=d['hp'].round(4).tolist())
    if os.path.exists(f'anim_{n}.json'): E[n]['anim']=json.load(open(f'anim_{n}.json'))
b=paquete(M,dict(huesos=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[a+s for s in('_l','_r') for a in('clavicle','upperarm','lowerarm','hand')],personas=E));open(sys.argv[1] if len(sys.argv)>1 else '../modelos/personas.bin','wb').write(b);print(len(b)//1024,'KB','tri',sum(len(m['t']) for m in M.values()))
