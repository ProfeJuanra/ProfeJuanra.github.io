"""Granito y cascajo del dolmen a partir de fotografías CC0 (Poly Haven: rock_3, gray_rocks), llevadas al gris del granito de La Vera, con cristales añadidos."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
P='../ph/';D='../w/assets/texturas/';L=lambda f:np.asarray(Image.open(P+f).convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(float)/255
wf=lambda a,s:gf(a,s,mode='wrap')
rg=np.random.default_rng(5);S=1024
c=L('rock_3.jpg');n=L('rock_3_nor_gl.jpg');g=c.mean(2)
bajo=wf(g,60);g=g/bajo*bajo.mean();g=g/g.mean()                       # sin manchas grandes (repetirían)
hoyo=np.clip((.62-g)/.35,0,1);g=1+(g-1)*.55;g=np.where(hoyo>0,g*(1-.0*hoyo)+.12*hoyo,g)   # las oquedades negras, más suaves
# cristales: feldespato claro, cuarzo gris y mica negra (2-6 mm; 1 px = 1,4 mm)
def grano(s,u): a=wf(rg.normal(size=(S,S)),s);a/=a.std();return np.clip((a-u)*1.6,0,1)
fe,cu,mi=grano(1.9,.9),grano(1.6,1.0),grano(1.05,1.55)
al=np.clip(g,.35,1.5)[...,None]*np.array([.640,.612,.566])
al=al*(1-.55*fe[...,None])+np.array([.80,.765,.70])*.55*fe[...,None]*np.clip(g,.6,1.2)[...,None]
al=al*(1-.35*cu[...,None])+np.array([.47,.46,.445])*.35*cu[...,None];al=al*(1-.62*mi[...,None])+np.array([.17,.16,.15])*.62*mi[...,None]
cr=(c/np.maximum(c.mean(2,keepdims=True),.02));cr=cr/cr.mean((0,1));al*=1+(cr-1)*.45          # algo del color real de líquenes y óxido
Image.fromarray((np.clip(al,0,1)*255).astype(np.uint8)).save(D+'granito.webp',quality=80,method=6)
h=wf(fe*.8-mi*.9-cu*.2,.7);gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.32;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.32
r=np.dstack([np.clip(n[...,0]-gx*.5,0,1),np.clip(n[...,1]+gy*.5,0,1),np.clip(g*.5,0,1)])
Image.fromarray((r*255).astype(np.uint8)).save(D+'granito-r.webp',quality=74,method=6)
k=L('gray_rocks.jpg');m=L('gray_rocks_nor_gl.jpg');a=L('gray_rocks_arm.jpg')[...,0];b=k.mean(2);v=np.clip((k[...,1]-np.maximum(k[...,0],k[...,2]))*8,0,1)[...,None]
k=k*(1-v)+(b[...,None]*.6)*v;t=np.array([1.10,1.02,.90]);k=(k*.55+b[...,None]*.45)*t;k=k/k.mean()*.44
Image.fromarray((np.clip(k,0,1)*255).astype(np.uint8)).save(D+'cascajo.webp',quality=76,method=6)
Image.fromarray((np.clip(np.dstack([m[...,0],m[...,1],a]),0,1)*255).astype(np.uint8)).save(D+'cascajo-r.webp',quality=70,method=6)
o=Image.new('RGB',(2048,1024))
for i,f in enumerate(('granito','granito-r','cascajo','cascajo-r')): o.paste(Image.open(D+f+'.webp').resize((512,512)),(i*512,0));o.paste(Image.open(D+f+'.webp').crop((0,0,512,512)),(i*512,512))
o.save('t1.jpg')
