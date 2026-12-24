import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
r=np.random.default_rng(8);N=512;w=dict(mode='wrap')
n=lambda s:(lambda a:(a-a.mean())/a.std())(G(r.normal(size=(N,N)),s,**w))
f=n(.8)*.5+n(2)*.6+n(6)*.4-np.clip(n(1.6)-1.6,0,9)*1.4
m=n(1.2)*.25+n(4)*.5+n(12)*.6+np.minimum(0,np.abs(n(9))-.09)*8*.5
v=n((.6,14))*.6+n((1.6,40))*.8+n((5,60))*.5
v=v.T   # vetas a lo largo de V
c=lambda a:np.clip(128+a*34,0,255);Image.fromarray(np.dstack([c(f),c(m),c(v)]).astype(np.uint8)).save('../w/assets/texturas/grano.webp',quality=82)
