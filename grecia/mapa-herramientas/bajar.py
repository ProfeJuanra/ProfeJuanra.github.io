# Descarga las elevaciones de Terrain Tiles para cada encuadre y las guarda en <nombre>.npy
import sys,json,math,numpy as np; from baja import *
K=math.cos(math.radians(38))
# nombre: nivel de tesela, latN, latS, lonO, lonE, ancho en píxeles
V={'egeo':(8,41.7,34.6,19.2,29.8,2000),'creta':(10,36.7,34.7,23.3,26.6,1500),'centro':(10,39.15,36.55,21.2,24.5,1500),
   'mediterraneo':(6,48.2,29.3,-6.8,42.6,2400),'magna':(8,41.6,36.2,11.8,18.8,1500),'oriente':(6,47.5,21.5,17.5,80.5,2400)}
for n in sys.argv[1:]:
  z,a,b,c,d,W=V[n]; H=round(W*(a-b)/((d-c)*K)); A,_,meta=mosaico(z,a+.02,b-.02,c-.02,d+.02); ss=2
  la=a-(np.arange(H*ss)+.5)/(H*ss)*(a-b); lo=c+(np.arange(W*ss)+.5)/(W*ss)*(d-c); LO,LA=np.meshgrid(lo,la)
  E=muestrea(A,meta,LA,LO).reshape(H,ss,W,ss).mean((1,3)); np.save(n+'.npy',E.astype('f4')); json.dump([a,b,c,d,W,H],open(n+'.json','w')); print(n,E.shape,E.min(),E.max())
