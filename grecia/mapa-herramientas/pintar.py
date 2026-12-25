# Pinta la base de un encuadre a partir de elevaciones reales. Uso: python3 pintar.py egeo creta ...
import sys,os; from comun_mapa import *; from scipy import ndimage as nd
AJ={'egeo':(7,1.0,6),'creta':(3.2,1.6,7),'centro':(3.6,1.5,7),'mediterraneo':(17,.7,4),'magna':(6,1.1,6),'oriente':(20,.6,4)}   # exageración, suavizado, detalle de ríos
ARIDO=[(-7,33),(-2,34.2),(3,34.8),(8,34.3),(10.2,34),(11,32.8),(15,31.8),(19,30.4),(20,31.6),(22.5,32.2),(25,31.6),(29,31.0),(32.5,31.2),(34.4,31.2),(35.6,31.7),(36.4,33.6),(37.5,35),(40.5,35.9),(43,35.4),(45,34),(48,31.8),(51,29.6),(53,29.3),(54,32),(51.5,34.8),(54,36),(58,38),(59,40),(56,42),(52,43),(50,47),(56,48),(70,48),(70,43.5),(66,41),(62,38.5),(63,35.5),(66,33),(67,30.5),(69.5,31.5),(72,31),(75,29),(81,27),(81,20),(-8,20)]
def pinta(n):
    B=Base(n); W,H,km=B.W,B.H,B.km; E=np.load(n+'.npy').astype(float); LO,LA=B.malla(); ex,su,det=AJ[n]
    T=B.tierra(); L=B.lagos()*T if n!='creta' else np.zeros((H,W)); rng=np.random.default_rng(4)
    def ruido(k):
        k=max(k,1);z=nd.zoom(rng.random((int(H/k)+3,int(W/k)+3)),k,order=3)[:H,:W]; return (z-z.mean())/z.std()
    nz=ruido(28)*.5+ruido(9)*.35+ruido(3.4)*.3
    Es=nd.gaussian_filter(np.where(T>.5,np.maximum(E,0) if n not in('oriente','mediterraneo') else E,0),su); gy,gx=np.gradient(Es,km*1000); nx,ny=-gx*ex,gy*ex; m=np.sqrt(nx**2+ny**2+1)
    lu=[(315,42,.62),(270,50,.2),(0,50,.18)]; r=math.radians
    s=sum(w*np.clip((nx*math.sin(r(z))*math.cos(r(al))+ny*math.cos(r(z))*math.cos(r(al))+math.sin(r(al)))/m,0,1) for z,al,w in lu)/sum(w*math.sin(r(al)) for z,al,w in lu)
    R=lambda t,v:np.stack([np.interp(v,[q[0] for q in t],[q[1][i] for q in t]) for i in range(3)],-1); v=E+nz*(14+E.clip(0)*.05)
    hum=R([(-20,(186,203,142)),(80,(192,205,146)),(300,(205,207,154)),(700,(214,200,153)),(1200,(202,180,138)),(1900,(181,158,126)),(2700,(196,184,168)),(4200,(238,238,240))],v)
    ari=R([(-60,(226,210,170)),(150,(238,222,184)),(500,(232,211,167)),(1000,(219,192,147)),(1800,(196,166,126)),(2800,(182,160,136)),(4300,(238,238,240))],v)
    C=hum
    Rs=B.rios(det); im=Image.new('L',(W*2,H*2),0);D=ImageDraw.Draw(im)
    for q in Rs: D.line([tuple(2*t for t in B.xy(*p[:2])) for p in q],fill=255,width=3)
    rio=np.asarray(im.resize((W,H),Image.BOX)).astype(float)/255
    if n in('mediterraneo','oriente'):
        w=nd.gaussian_filter(B.masc([(ARIDO,255)],1),45/km); w=np.clip(w+nz*.05,0,1); g=B.rios(3); im=Image.new('L',(W,H),0);D=ImageDraw.Draw(im)
        for q in g: D.line([B.xy(*p[:2]) for p in q],fill=255,width=1)
        dr=nd.distance_transform_edt(np.asarray(im)==0)*km; w=w*(1-np.clip(1.6-dr/14+nz*.15,0,1)*.85)   # riberas verdes de los grandes ríos
        delta=(((LA-30.95)/.62)**2+((LO-31.1)/1.05)**2)<1; w=w*(1-nd.gaussian_filter(delta.astype(float),12/km)*.9)
        C=hum*(1-w[...,None])+ari*w[...,None]
    C=C*(1+.02*(ruido(60)*.6+ruido(5)*.4))[...,None]*np.clip(.44+.58*s,.38,1.2)[...,None]
    C=C*(1-rio[...,None]*.8)+np.array([92,150,184])*rio[...,None]*.8
    C=C*(1-L[...,None])+np.array([128,184,208])*L[...,None]
    dc=nd.distance_transform_edt(T<.5)*km; p=np.clip(-E,0,3000); t=np.clip(np.sqrt(nd.gaussian_filter(p,3)/2600),0,1)*np.clip(dc/(8 if km<1 else 25),0,1)
    mar=np.stack([np.interp(t,[0,.12,.5,1],q) for q in([188,156,112,84],[222,206,174,146],[226,221,204,184])],-1)
    o=np.exp(-((dc-2.6*km)/(1.8*km))**2)*.30; mar=mar*(1-o[...,None])+255*o[...,None]
    C=C*T[...,None]+mar*(1-T[...,None]); im=Image.fromarray(np.clip(C,0,255).astype('u1')); im.save(n+'-b.png'); im.save(f'salida/{n}.webp',quality=80,method=6); np.save(n+'-t.npy',(T*(1-L)).astype('f4'))
    print(n,W,H,round(km,2),os.path.getsize(f'salida/{n}.webp')//1024,'KB')
for n in sys.argv[1:]: pinta(n)
