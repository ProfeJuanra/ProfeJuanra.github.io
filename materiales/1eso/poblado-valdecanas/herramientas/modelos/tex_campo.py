# Remata las láminas: reduce, rellena el color bajo la transparencia (para que no salgan bordes) y guarda en webp
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter as gf
D='../w/assets/texturas/'
def remata(f,tam,sal,q,cel):
    im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(float)/255
    pre=np.dstack([a[...,:3]*a[...,3:],a[...,3]]);h,w=tam
    pre=np.dstack([np.asarray(Image.fromarray(pre[...,i].astype(np.float32),'F').resize((w,h),Image.BOX)) for i in range(4)])
    al=pre[...,3];c=pre[...,:3]/np.maximum(al,1e-4)[...,None];cw=w//cel
    for k in range(cel):
        s=slice(k*cw,(k+1)*cw);A=al[:,s];P=pre[:,s,:3];ac=np.zeros_like(P)+P.sum((0,1))/A.sum()
        for r in (24,8,3):
            g=gf(A,r)[...,None];ac=np.where(g>.02,gf(P,(r,r,0))/np.maximum(g,1e-4),ac)
        c[:,s]=np.where(A[...,None]>.06,c[:,s],ac)
    Image.fromarray((np.clip(np.dstack([c,al]),0,1)*255+.5).astype(np.uint8),'RGBA').save(D+sal,quality=q,method=6,exact=True,alpha_quality=90)
remata('campo-raw.png',(512,2048),'campo.webp',82,4)
remata('hojas-raw.png',(256,1024),'hojas.webp',84,4)
_s=np.asarray(Image.open('sierras-raw.png')).astype(float);_s[...,:3]=_s[...,:3]*.60+np.array([206,214,219])*.40   # bruma de la distancia
Image.fromarray(_s.astype(np.uint8),'RGBA').save(D+'sierras.webp',quality=80,method=6)
O='../../out/texturas/'
for n,q in (('tierra',70),('pasto',74),('tierra-r',62)): Image.open(O+n+'.webp').convert('RGB').save(D+n+'.webp',quality=q,method=6)
Image.open(O+'ruido.webp').convert('RGB').resize((256,256),Image.BOX).save(D+'ruido.webp',quality=86,method=6)
b=Image.new('RGB',(2048,1100),(120,150,110));
for f,y in (('campo',0),('hojas',512),('sierras',780)):
    im=Image.open(D+f+'.webp').convert('RGBA');im=im.resize((2048,im.height*2048//im.width)) if f=='sierras' else im;b.paste(im,(0,y),im)
b.save('t.jpg')
