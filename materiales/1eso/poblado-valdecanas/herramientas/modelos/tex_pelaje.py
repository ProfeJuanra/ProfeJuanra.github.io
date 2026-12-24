import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
r=np.random.default_rng(5);N=512;im=Image.new('L',(N,N),110);d=ImageDraw.Draw(im)
for i in range(16000):
    x,y=r.random(2)*N;a=r.normal()*.22;l=9+r.random()*17;g=int(np.clip(70+i/16000*90+r.normal()*42,0,255));p=[(x+np.sin(a*k*1.2)*l*k,y+l*k) for k in(0,.35,.7,1)]
    for ox in(0,N,-N):
        for oy in(0,-N): d.line([(q+ox,w+oy) for q,w in p],fill=g,width=1 if r.random()<.6 else 2)
g=gaussian_filter(np.asarray(im,float),.6,mode='wrap');g=np.clip(150+(g-g.mean())*1.0,0,255);Image.fromarray(g.astype(np.uint8)).convert('RGB').save('../w/assets/texturas/pelaje.webp',quality=80)
P=r.random((420,2))*N;Q=np.concatenate([P+[a,b] for a in(-N,0,N) for b in(-N,0,N)]);Y,X=np.mgrid[0:N,0:N];D,I=cKDTree(Q).query(np.stack([X.ravel(),Y.ravel()],1),k=2);d1=D[:,0].reshape(N,N);bd=(D[:,1]-D[:,0]).reshape(N,N);C=Q[I[:,0]];an=np.arctan2(Y-C[:,1].reshape(N,N),X-C[:,0].reshape(N,N));ph=(I[:,0]%420).reshape(N,N)
h=np.clip(bd/9,0,1)**.6*.65+.25*np.sin(an*1.+d1*.85+ph)*np.clip(d1/5,0,1)+.12*gaussian_filter(r.normal(size=(N,N)),1,mode='wrap');h=(h-h.min())/(h.max()-h.min());Image.fromarray((60+185*h).astype(np.uint8)).convert('RGB').save('../w/assets/texturas/lana.webp',quality=80)
