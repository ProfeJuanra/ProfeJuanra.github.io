"""Relieve del valle del Eurotas en Esparta: Terrain Tiles (SRTM y otros, vía AWS). Origen: la acrópolis (37,0819 N, 22,4236 E); x al este, z al sur."""
import numpy as np, json, gzip, struct, baja
from scipy.ndimage import gaussian_filter
LAT0,LON0=37.0819,22.4236; MX=111320*np.cos(np.radians(LAT0)); MZ=110950.
A,_,meta=baja.mosaico(13,37.22,36.94,22.24,22.60)
def rej(x0,z0,nx,nz,paso,suave):
    x=x0+np.arange(nx)*paso; z=z0+np.arange(nz)*paso; X,Z=np.meshgrid(x,z); lat=LAT0-Z/MZ; lon=LON0+X/MX
    return gaussian_filter(baja.muestrea(A,meta,lat,lon,3),suave)
C=dict(x0=-1400,z0=-1300,nx=241,nz=191,paso=20); L=dict(x0=-14000,z0=-14000,nx=141,nz=141,paso=200)
HC=rej(C['x0'],C['z0'],C['nx'],C['nz'],C['paso'],0.8); HL=rej(L['x0'],L['z0'],L['nx'],L['nz'],L['paso'],0.5)
print('MX',round(MX),'cerca',HC.min().round(1),HC.max().round(1),'lejos',HL.min().round(1),HL.max().round(1))
def en(x,z): return float(HC[int(round((z-C['z0'])/C['paso'])),int(round((x-C['x0'])/C['paso']))])
for n,(la,lo) in dict(acropolis=(37.0819,22.4236),ortia=(37.0831,22.4350),meneleo=(37.0650,22.4530)).items():
    x=(lo-LON0)*MX; z=-(la-LAT0)*MZ; print(n,round(x),round(z),round(en(x,z),1))
cab=dict(cerca=C,lejos=L,escala=10,origen=[LAT0,LON0]); j=json.dumps(cab).encode()
dat=np.round(HC*10).astype('<i2').tobytes()+np.round(HL*10).astype('<i2').tobytes()
b=gzip.compress(struct.pack('<I',len(j))+j+dat,9,mtime=0); open('relieve.bin','wb').write(b); print(len(b)//1024,'KB')
from PIL import Image
gz,gx=np.gradient(HC,20); i=np.clip(.6+(gx*.7+gz*.7)*1.5,0,1); Image.fromarray((i*255).astype('u1')).resize((964,764)).save('rel.png')
