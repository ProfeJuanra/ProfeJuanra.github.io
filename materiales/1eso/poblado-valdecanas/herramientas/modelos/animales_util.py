import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
R3=gaussian_filter(np.random.default_rng(9).random((48,48,48)),.7,mode='wrap');R3=(R3-R3.mean())/R3.std()*.5
def ruido(p,f,o=2):
    r=0;a=1
    for _ in range(o): r=r+a*map_coordinates(R3,((p*f)%48).reshape(-1,3).T,order=1,mode='grid-wrap').reshape(p.shape[:-1]);a*=.5;f=f*2.1
    return r
lin=lambda h:np.array([((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in[int(h[i:i+2],16)/255 for i in(0,2,4)]])
