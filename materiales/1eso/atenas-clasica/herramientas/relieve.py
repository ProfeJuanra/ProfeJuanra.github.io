"""Relieve de Atenas alrededor de la Acrópolis: Terrain Tiles (SRTM y otros, vía AWS). Origen: el Partenón (37,9715 N, 23,7266 E); x al este, z al sur."""
import numpy as np, json, gzip, struct, baja
from scipy.ndimage import gaussian_filter
LAT0,LON0=37.9715,23.7266; MX=111320*np.cos(np.radians(LAT0)); MZ=110950.
A,_,meta=baja.mosaico(14,38.01,37.93,23.67,23.78)
def rej(x0,z0,nx,nz,paso,suave):
    x=x0+np.arange(nx)*paso; z=z0+np.arange(nz)*paso; X,Z=np.meshgrid(x,z); lat=LAT0-Z/MZ; lon=LON0+X/MX
    H=baja.muestrea(A,meta,lat,lon,3); return gaussian_filter(H,suave)
C=dict(x0=-1050,z0=-950,nx=166,nz=151,paso=10); L=dict(x0=-4000,z0=-4000,nx=101,nz=101,paso=80)
HC=rej(C['x0'],C['z0'],C['nx'],C['nz'],C['paso'],1.0); HL=rej(L['x0'],L['z0'],L['nx'],L['nz'],L['paso'],0.6)
print('cerca',HC.min().round(1),HC.max().round(1),'lejos',HL.min().round(1),HL.max().round(1))
def en(x,z): return HC[int(round((z-C['z0'])/C['paso'])),int(round((x-C['x0'])/C['paso']))]
for n,(x,z) in dict(partenon=(0,0),propileos=(-131,-21),agora=(-330,-560),hefesto=(-432,-527),pnyx=(-630,-18),areopago=(-250,-80),teatro=(104,129),dipilon=(-650,-1100+200)).items(): print(n,round(float(en(x,z)),1))
np.save('HC.npy',HC); np.save('HL.npy',HL)
cab=dict(cerca=C,lejos=L,escala=10,origen=[LAT0,LON0]); j=json.dumps(cab).encode()
dat=np.round(HC*10).astype('<i2').tobytes()+np.round(HL*10).astype('<i2').tobytes()
b=gzip.compress(struct.pack('<I',len(j))+j+dat,9,mtime=0); open('relieve.bin','wb').write(b); print(len(b)//1024,'KB')
from PIL import Image
gz,gx=np.gradient(HC,10); i=np.clip(.6+(gx*.7+gz*.7)*1.2,0,1); Image.fromarray((i*255).astype('u1')).resize((830,755)).save('rel.png')
