"""Gran Esfinge de Guiza, estado actual. Medidas de conjunto (Wikipedia en inglés, «Great Sphinx of Giza»): 73 m de las garras a la cola,
20 m de la base a lo alto de la cabeza y 19 m de ancho en las ancas. El resto de proporciones es aproximado. Z hacia delante, Y arriba, metros."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
from pelo import nverts
from animales_util import ruido, lin
def bola(p,a,b,r1,r2,sx=1.,sy=1.):
    a=np.array(a,float);b=np.array(b,float);q=(p-a)/[sx,sy,1];ba=(b-a)/[sx,sy,1];h=np.clip((q@ba)/(ba@ba+1e-9),0,1);return np.linalg.norm(q-h[...,None]*ba,axis=-1)-(r1+(r2-r1)*h)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
C=[(2.2,(0,5.9,-30.0),(0,6.3,10),6.4,6.2,1.20,1.0),     # tronco
   (2.4,(0,7.0,9),(0,9.6,15.2),6.2,5.0,1.22,1.0),         # pecho y hombros
   (1.6,(0,10.5,15.2),(0,15.6,16.2),3.7,3.3,1.05,1.0),    # cuello
   (0.9,(0,16.3,16.6),(0,16.9,16.9),3.15,3.1,0.95,1.0),   # cabeza
   (1.2,(0,18.0,15.6),(0,18.2,16.4),2.9,2.6,1.25,0.62),   # tocado sobre la frente, ancho y aplastado
   (1.6,(0,17.0,14.6),(0,11.8,12.2),3.3,3.8,1.2,1.0)]     # caída del tocado por detrás
for s in(1,-1):
    C+=[(2.0,(s*5.2,4.6,-28.5),(s*5.7,3.4,-18.5),3.9,3.5,1.0,1.0),   # ancas
        (1.3,(s*6.3,2.0,-21),(s*6.5,1.7,-7),2.1,1.8,1.0,1.0),        # patas traseras recogidas
        (1.8,(s*4.7,2.6,13),(s*4.7,2.1,34.2),2.9,2.3,1.0,1.0),       # patas delanteras extendidas
        (0.9,(s*3.5,17.6,16.0),(s*5.6,11.2,15.4),1.5,2.4,1.0,1.0),   # alas del tocado (nemes)
        (0.7,(s*4.6,13.2,15.9),(s*5.4,10.8,16.6),2.0,2.2,1.0,1.0)]   # su remate sobre los hombros
v=.33;lo=np.array([-13,-1,-38.5]);hi=np.array([13,21.5,38.5]);n=((hi-lo)/v).astype(int)+1
g=np.stack(np.meshgrid(*[lo[i]+v*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).astype(np.float32);f=None
for c in C:
    d=bola(g,*c[1:]);f=d if f is None else smin(f,d,c[0])
f=np.maximum(f,-(g[...,1]-0.0))            # base plana
# cara: plano frontal algo tendido (sin nariz) y frente bajo el tocado
f=np.where(g[...,1]>12.6,np.maximum(f,(g[...,2]-19.55+(g[...,1]-16.5)*-.05)),f)
# erosión: estratos horizontales más blandos en el cuerpo, casi nada en la cabeza
y=g[...,1];blando=np.clip((13.-y)/3,0,1)*np.clip((y-1.2)/1.5,0,1)
f=f+blando*(.20*np.sin(y*2.9+ruido(g,.08,2)*3.)*.5+.22*ruido(g*[1,3.2,1],.22,2))+.09*ruido(g,.5,2)
M,T,_,_=marching_cubes(f,0.,spacing=(v,)*3);M=M+lo;N=nverts(M,T)
if ((M-M.mean(0))*N).sum()<0: T=T[:,::-1]
M,T=fs.simplify(M.astype(np.float32),T.astype(np.int32),target_count=18000);M=M.astype(float);T=T.astype(int);N=nverts(M,T)
print('medidas',(M.max(0)-M.min(0)).round(2),'ancho en ancas',np.ptp(M[(M[:,2]<-15)&(M[:,2]>-30)][:,0]).round(2))
# ajuste exacto a las medidas publicadas
ex=M.max(0)-M.min(0);M[:,2]=(M[:,2]-M[:,2].min())*73./ex[2]-36.5;M[:,1]=(M[:,1]-M[:,1].min())*20./ex[1]
an=np.ptp(M[(M[:,2]<-15)&(M[:,2]>-30)][:,0]);M[:,0]*=19./an;N=nverts(M,T)
print('ajustada',(M.max(0)-M.min(0)).round(2),len(M),len(T))
yy=M[:,1];base=lin('a8936c');est=.5+.5*np.sin(yy*2.9+ruido(M,.08,2)*3.)
c=base*(0.80+0.24*est*np.clip((13-yy)/3,0,1))[:,None]*(1+.10*ruido(M,.35,3))[:,None]
cab=np.clip((yy-13.5)/2,0,1)[:,None];c=c*(1-cab)+lin('b39d76')*(1+.06*ruido(M,.6,2))[:,None]*cab     # la cabeza, de roca más dura y clara
c*=(0.82+0.18*np.clip(yy/2.5,0,1))[:,None]
uv=np.stack([np.arctan2(M[:,0],M[:,1]-8)*3.0,M[:,2]*.25],1)
np.savez('esfinge.npz',**{'esfinge.piedra|p':M,'esfinge.piedra|n':N,'esfinge.piedra|c':np.clip(c,0,1),'esfinge.piedra|u':uv,'esfinge.piedra|t':T,'esfinge.piedra|dist':np.array(6.),'esfinge.piedra|fuerza':np.array(1.2)})
