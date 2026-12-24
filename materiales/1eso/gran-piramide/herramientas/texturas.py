"""Texturas de la Gran Pirámide a partir de materiales CC0 de Poly Haven (rock_08, worn_rock_natural_01 y gravelly_sand)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
T='../w/assets/texturas/'
def lee(f,n): return np.asarray(Image.open(f).convert('RGB').resize((n,n),Image.LANCZOS)).astype(float)/255
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
def color(a,n,media,sat,con,s=70):
    c=lin(lee(a,n));L=c.mean(2,keepdims=True);f=gaussian_filter(L[...,0],s,mode='wrap')[...,None];c=c/f*f.mean();L=c.mean(2,keepdims=True);c=L+(c-L)*sat;c=np.clip(c/c.mean((0,1)),.02,4)**con;c=c/c.mean((0,1))*np.array(media);return srgb(np.clip(c,0,1))
def rel(a,n):
    N=lee(a+'-nor.jpg',n);A=lee(a+'-arm.jpg',n)[...,0];return np.stack([N[...,0],N[...,1],np.clip(A/np.percentile(A,95),0,1)],-1)
g=lambda a,f,q:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(T+f,quality=q,method=6)
# medias neutras: el color de cada elemento lo pone la escena
g(color('rock_08-dif.jpg',1024,(.42,.42,.42),.55,.9),'caliza.webp',80);g(rel('rock_08',1024),'caliza-r.webp',80)
g(color('gravelly_sand-dif.jpg',1024,(.42,.42,.42),.7,1.),'arena.webp',78);g(rel('gravelly_sand',1024),'arena-r.webp',74)
