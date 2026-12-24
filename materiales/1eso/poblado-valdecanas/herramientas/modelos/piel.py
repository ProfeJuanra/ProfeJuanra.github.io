"""Textura de piel propia (color neutro que luego se tiñe) + relieve, pintada en 3D para que no tenga costuras."""
import numpy as np,humano as H
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,map_coordinates
N=2048; b=H.base(); V=H.cuerpo(.5,.5,.5,.45,{},1.6); J=H.articulaciones(V)
pos=np.zeros((N,N,3),np.float32); ok=np.zeros((N,N),bool); VT=b['VT']; W,o=H.pesos(); peso=np.zeros((N,N),np.float32) # peso de la cabeza
ih=o.index('head'); im=[i for i,n in enumerate(o) if n.startswith(('hand','thumb','index','middle','ring','pinky'))]; ipie=[i for i,n in enumerate(o) if n.startswith(('foot','ball'))]; wman=np.zeros((N,N),np.float32); wpie=np.zeros((N,N),np.float32)
for f,ft,g in zip(b['F'],b['FT'],b['G']):
    if g!='body': continue
    for t in ((0,1,2),(0,2,3))[:len(f)-2]:
        uv=VT[[ft[i] for i in t]]*[N,N]; uv[:,1]=N-uv[:,1]; i=[f[k] for k in t]; x0,y0=np.maximum(np.floor(uv.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(uv.max(0)).astype(int)+2,N)
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); d=(uv[1,1]-uv[2,1])*(uv[0,0]-uv[2,0])+(uv[2,0]-uv[1,0])*(uv[0,1]-uv[2,1])
        if abs(d)<1e-9: continue
        l0=((uv[1,1]-uv[2,1])*(X-uv[2,0])+(uv[2,0]-uv[1,0])*(Y-uv[2,1]))/d; l1=((uv[2,1]-uv[0,1])*(X-uv[2,0])+(uv[0,0]-uv[2,0])*(Y-uv[2,1]))/d; l2=1-l0-l1; m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if not m.any(): continue
        L=np.stack([l0[m],l1[m],l2[m]],1); s=(slice(y0,y1),slice(x0,x1)); pos[s][m]=L@V[i]; ok[s][m]=True
        for A,ix in((peso,[ih]),(wman,im),(wpie,ipie)): A[s][m]=L@W[i][:,ix].sum(1)
print('cobertura',ok.mean())
idx=distance_transform_edt(~ok,return_distances=False,return_indices=True); q=lambda A:A[idx[0],idx[1]]; pos=q(pos);peso=q(peso);wman=q(wman);wpie=q(wpie)
rng=np.random.default_rng(4); R3=rng.random((64,64,64)).astype(np.float32)
def ruido(f,o=1): 
    r=0;a=1;s=0
    for _ in range(o): r=r+a*map_coordinates(R3,((pos*f)%64).reshape(-1,3).T,order=1,mode='grid-wrap').reshape(N,N);s+=a;a*=.5;f*=2.03
    return r/s
mas=lambda n:np.asarray(Image.open(H.D+f'textures/mpfb_{n}.jpg').convert('L').resize((N,N)),np.float32)/255
def cerca(p,r): return np.exp(-((pos-np.array(p))**2).sum(-1)/(r*r))
med=ruido(28,3)-.5; fin=ruido(240,2)-.5; mot=ruido(9,2)-.5
C=np.ones((N,N,3),np.float32)*[.83,.80,.78]
rojo=np.zeros((N,N),np.float32)
ojo=[V[14598:14670].mean(0),V[14670:14742].mean(0)]; cab=V[:13380]; nariz=cab[(abs(cab[:,0])<.004)&(cab[:,1]<ojo[0][1])&(cab[:,1]>ojo[0][1]-.06)]; nariz=nariz[nariz[:,2].argmax()]; print('ojo',ojo[0].round(3),'nariz',nariz.round(3))
rojo+=.55*cerca(nariz,.017)
for s in(-1,1): rojo+=.55*cerca([s*.043,nariz[1]-.004,nariz[2]-.033],.026)
rojo+=.75*mas('ears')
for s in 'lr':
    for n,r,k in(('lowerarm_',.04,.45),('calf_',.055,.4)): rojo+=k*cerca(J[n+s]+[0,0,-.02 if n[0]=='l' else .03],r)
    for d in('thumb','index','middle','ring','pinky'):
        for t in('_01_','_02_','_03_'): rojo+=.35*cerca(J[d+t+s],.009)
rojo+=.18*wman+.22*wpie
rojo=rojo*(1+1.2*med)+.35*mot+.25*med; C*=1+rojo[...,None]*np.array([.0,-.13,-.15])
C*=(1+.16*med+.13*fin+.10*mot)[...,None]
pec=np.clip((ruido(420)-.90)*12,0,1)*np.clip(peso*1.3+.25,0,1); C*=1-pec[...,None]*np.array([.16,.26,.32])     # pecas y lunares
L=gaussian_filter(mas('lips'),2)*(1+.4*(ruido(500)-.5)); L=np.clip(L,0,1)[...,None]; C=C*(1-L)+C*np.array([.86,.60,.58])*L
A=gaussian_filter(mas('aureolae'),5)[...,None]*.75; C*=1-A*np.array([.30,.45,.45])
for n in('fingernails','toenails'): u=gaussian_filter(mas(n),1.2)[...,None]; C=C*(1-u)+np.array([.86,.74,.70])*u*(1+.1*fin[...,None])
for e in ojo: # cuenca y párpado
    k=cerca(e+[0,.004,.012],.0165)[...,None]; C*=1-k*np.array([.13,.20,.18])
bo=gaussian_filter(mas('inside-mouth'),3)[...,None]; C=C*(1-bo)+np.array([.35,.14,.13])*bo
# suciedad de tierra en pies, rodillas y manos
suc=np.clip(np.clip(1-pos[...,1]/.10,0,1)*.9+.35*wman*np.clip(ruido(60,2)*2-.7,0,1),0,1)*np.clip(.55+1.5*mot+med,0,1); C=C*(1-suc[...,None]*.45)+np.array([.50,.40,.30])*suc[...,None]*.45
# cejas: pelillos pintados
from PIL import ImageDraw
UVp=np.stack(np.nonzero(ok)[::-1],1); P=pos[ok]; ce=Image.new('L',(N*2,N*2),0); dr=ImageDraw.Draw(ce)
from scipy.spatial import cKDTree
frente=P[(peso[ok]>.9)&(P[:,2]>ojo[0][2]-.02)]; uf=UVp[(peso[ok]>.9)&(P[:,2]>ojo[0][2]-.02)]; T=cKDTree(frente[:,:2])
for s in(-1,1):
    ec=abs(ojo[0][0]); 
    for _ in range(330):
        t=rng.random(); x=ec-.019+t*.044; yc=ojo[0][1]+.0225+.0035*np.sin(min(t*1.2,1)*np.pi*.6)-.0060*max(0,t-.6)/.4; an=.0030*(1-.72*t**1.5); y=yc+(rng.random()-.5)*2*an; a=np.radians(68-58*t+rng.normal()*13-22*np.sign(y-yc)*(1-t)*.6); l=.0068*(.65+.6*rng.random()); p=[(s*x,y),(s*(x+np.cos(a)*l*.6),y+np.sin(a)*l*.6),(s*(x+np.cos(a-.35)*l),y+np.sin(a-.35)*l)]
        d,i=T.query(p); 
        if d.max()<.004: dr.line([tuple(uf[k]*2) for k in i],fill=int(150+90*rng.random()),width=2)
ce=np.asarray(ce.resize((N,N),Image.LANCZOS),np.float32)/255; ce=np.clip(ce*.85+gaussian_filter(ce,6)*.32,0,1)[...,None]; C=C*(1-ce*.9)+np.array([.13,.10,.085])*ce*.9
# ojo (en un hueco libre del atlas): disco con iris y venillas
E=Image.open('../mhgit/makehuman/data/eyes/materials/brown_eye.png').convert('RGB'); w=E.width; k=w/300; c=(212*k,690*k-600*k); r=66*k
ec=E.crop((int(c[0]-r),int(c[1]-r),int(c[0]+r),int(c[1]+r))).resize((200,200),Image.LANCZOS); libre=None
D=distance_transform_edt(~ok)
for y in range(130,N-130,10):
    for x in range(130,N-130,10):
        if D[y,x]>150: libre=(x,y); break
    if libre: break
print('hueco para el ojo',libre,D.max())
x,y=libre; ea=np.asarray(ec,np.float32)/255; yy,xx=np.mgrid[-1:1:200j,-1:1:200j];ir=np.clip((.56-np.hypot(xx,yy))/.05,0,1)[...,None];ea=ea*[.93,.92,.90]*(1-ir)+np.clip(ea.mean(-1,keepdims=True)*np.array([2.3,1.62,1.10]),0,1)*ir; C[y-100:y+100,x-100:x+100]=ea; 
im=Image.fromarray((np.clip(C,0,1)*255).astype(np.uint8)); im.save('piel2k.png')
# relieve: poros, pliegues finos y nudillos
h=ruido(900)*.5+ruido(480,2)*.9+ruido(150,2)*.7+1.6*L[...,0]*ruido(700); h=gaussian_filter(h,.8); gy,gx=np.gradient(h); nx,ny=-gx*2.2,gy*2.2; nn=np.stack([nx,ny,np.ones_like(nx)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); nn[y-110:y+110,x-110:x+110]=[0,0,1]
Image.fromarray(((nn*.5+.5)*255).astype(np.uint8)).save('pielN2k.png'); np.save('piel_ojo.npy',np.array([x/N,1-y/N,92/N]))
im.resize((1000,1000)).save('piel_v.jpg'); 
fx=np.argwhere(mas('lips')>.5).mean(0).astype(int); print(fx); im.crop((fx[1]-330,fx[0]-420,fx[1]+330,fx[0]+240)).resize((1000,1000)).save('cara_v.jpg')
