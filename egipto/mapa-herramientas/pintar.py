# Pinta la base del mapa a partir de elevaciones reales (SRTM/ETOPO1, teselas Terrain Tiles) y Natural Earth.
import numpy as np,json,sys,math,os; os.makedirs('salida',exist_ok=True)
from PIL import Image,ImageDraw
from scipy import ndimage as nd
n=sys.argv[1]; E=np.load(n+'.npy').astype(float); a,b,c,d,W,H=json.load(open(n+'.json')); K=math.cos(math.radians(26.5))
la=a-(np.arange(H)+.5)/H*(a-b); lo=c+(np.arange(W)+.5)/W*(d-c); LO,LA=np.meshgrid(lo,la); km=(a-b)*111.0/H   # km por píxel
xy=lambda q:((q[0]-c)/(d-c)*W,(a-q[1])/(a-b)*H)
def lineas(f,ok):
    o=[]
    for q in json.load(open(f))['features']:
        if not q['geometry'] or not ok(q['properties']): continue
        g=q['geometry'];o+=[g['coordinates']] if g['type']=='LineString' else g['coordinates']
    return o
R=lineas('ne/ne_10m_rivers_lake_centerlines.geojson',lambda p:p.get('name') in('Nile','Rosetta Branch','Damietta Branch'))
def masc(poligs,s=4):
    im=Image.new('L',(W*s,H*s),0);D=ImageDraw.Draw(im)
    for an,v in poligs: D.polygon([tuple(t*s for t in xy(q)) for q in an],fill=v)
    return np.asarray(im.resize((W,H),Image.BOX)).astype(float)/255
tierra=[]
for q in json.load(open('ne/ne_10m_land.geojson'))['features']:
    g=q['geometry']
    for P in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
        x=[p[0] for p in P[0]];y=[p[1] for p in P[0]]
        if max(x)<c or min(x)>d or max(y)<b or min(y)>a: continue
        tierra+=[(P[0],255)]+[(h,0) for h in P[1:]]
T=masc(tierra) if n in('todo','delta') else np.ones((H,W))
im=Image.new('L',(W,H),0);D=ImageDraw.Draw(im)
for L in R: D.line([xy(q) for q in L],fill=255,width=1)
rio=np.asarray(im)>0
rng=np.random.default_rng(4)
def ruido(k): 
    k=max(k,1);z=nd.zoom(rng.random((int(H/k)+3,int(W/k)+3)),k,order=3)[:H,:W]; return (z-z.mean())/z.std()
nz=ruido(26)*.5+ruido(9)*.35+ruido(3.4)*.3
dist,(iy,ix)=nd.distance_transform_edt(~rio,return_indices=True); dist*=km
# Nubia: se quita el lago Nasser (presa de Asuán, 1964-1970) y se rehace un valle estrecho
nil=LA<23.97; z0=177.5
lago=nil&(E<184)&(dist<60)&(LO>30.4)
if lago.any():
    ds=nd.distance_transform_edt(lago)*km; f=dist/(dist+ds+1e-6); E=np.where(lago,184-62*(1-np.clip(f,0,1)**.7),E)
# altura del río, suavizada a lo largo del cauce
def alt_rio(rio,E):
    m=nd.percentile_filter(E,8,size=max(3,int(9/km)|1)) if n in('todo','delta') else E; sg={'todo':14,'delta':9,'menfis':3,'tebas':2}[n]/km; paso=max(1,int(sg/6)); A=lambda z:nd.gaussian_filter(z[:H//paso*paso,:W//paso*paso].reshape(H//paso,paso,W//paso,paso).sum((1,3)),sg/paso,truncate=6)
    w=A(rio.astype(float)); v=A(np.where(rio,m,0)); ok=w>w.max()*1e-9; z=np.where(ok,v/np.maximum(w,1e-300),0); i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); z=z[tuple(i)]
    return nd.map_coordinates(z,[np.mgrid[0:H,0:W][0]/paso-.5,np.mgrid[0:H,0:W][1]/paso-.5],order=1,mode='nearest')
q=None
if n in('menfis','tebas'):
    S=nd.gaussian_filter(E,1.2); q=S<({'menfis':15.3,'tebas':70.6}[n]); q&=dist<(2.2 if n=='menfis' else 6); lb,k=nd.label(q); sz=nd.sum(q,lb,range(1,k+1)); q=np.isin(lb,[i+1 for i in range(k) if sz[i]>sz.max()*.10]); q=nd.binary_opening(nd.binary_closing(np.pad(q,20),iterations=9 if n=="menfis" else 3)[20:-20,20:-20],iterations=1); print('cauce',q.sum(),k)
    if n=='menfis':   # une los tramos que cortan los puentes
        for _ in range(8):
            lb,k=nd.label(q,np.ones((3,3))); 
            if k<2: break
            sz=nd.sum(q,lb,range(1,k+1)); g=int(np.argmax(sz))+1; dd,(jy,jx)=nd.distance_transform_edt(lb!=g,return_indices=True); o=np.where((lb>0)&(lb!=g),dd,1e9); p=np.unravel_index(np.argmin(o),o.shape); print('hueco',int(o[p]))
            im=Image.fromarray(q.astype('u1')*255); ImageDraw.Draw(im).line([(int(p[1]),int(p[0])),(int(jx[p]),int(jy[p]))],fill=255,width=11); q=np.asarray(im)>0
        q[:26]&=(np.mgrid[0:26,0:W][1]<W*.5)
    rio=q; dist,_i=nd.distance_transform_edt(~rio,return_indices=True); dist*=km
Er=alt_rio(rio,E)
hs=nd.gaussian_filter(E,{'todo':.6,'delta':1,'menfis':5,'tebas':5}[n])-Er
val=np.clip(({'todo':10.5,'delta':10,'menfis':20,'tebas':15}[n]+nz*1.6-hs)/2.2,0,1)*np.clip((({'todo':17,'delta':17,'menfis':14,'tebas':14}[n])+nz*1.5-dist)/1.2,0,1)*(LA<(31 if n=='menfis' else 30.12))*(LA>=23.97)
val=np.maximum(val,np.clip((1.3+nz*.25-dist)/.5,0,1)*(LA<24.3))
DEL=[(31.23,30.08),(31.02,30.16),(30.78,30.42),(30.36,30.72),(30.02,30.93),(29.95,31.13),(30.06,31.26),(30.12,31.24),(31.38,30.27),(31.55,30.33),(31.86,30.55),(32.08,30.78),(32.33,30.93),(32.62,31.03),(32.62,31.25),(32.2,31.45),(31.5,31.75),(31.0,31.75),(30.3,31.6),(29.85,31.28),(29.78,31.1),(30.0,30.9)]
DEL=[(30.03,31.22),(30.12,31.05),(30.30,30.86),(30.55,30.62),(30.76,30.42),(30.92,30.12),(31.02,29.93),(31.16,29.78),(31.35,29.95),(31.7,30.3),(31.8,31.2),(31.7,32.1),(31.3,32.6),(31.02,32.55),(30.94,32.3),(30.80,32.12),(30.62,31.95),(30.48,31.68),(30.32,31.46),(30.18,31.32)]
if n!='tebas':
    p=masc([([(q[1],q[0]) for q in DEL],255)],2 if n=='todo' else 1); p=nd.gaussian_filter(p,3/km/2); val=np.maximum(val,np.clip((p-.5+nz*.09)/.12,0,1)*np.clip((26-E)/6,0,1))
# El Fayum: depresión por debajo de unos 23 m, con su lago
fy=((LA-29.33)**2/.30**2+(LO-30.72)**2/.42**2)<1; val=np.maximum(val,fy*np.clip((23+nz*2-E)/3,0,1)*np.clip((E+44+nz)/3,0,1))
agua=fy*np.clip((-39-E+nz)/2.5,0,1)
# oasis: zonas bajas junto a sus pozos
for ola,olo,ry,rx in [(28.35,28.9,.17,.17),(25.55,29.0,.13,.42),(25.35,30.55,.52,.13),(24.55,30.58,.22,.12)]:
    r=((LA-ola)/ry)**2+((LO-olo)/rx)**2; m=r<1
    if m.any() and n=='todo': u=np.percentile(E[m],45); val=np.maximum(val,np.clip((1-r)*3,0,1)*np.clip((u-E)/12+nz*.55-.15,0,1)*.9)
val=nd.gaussian_filter(val,.7)*(1-agua)
# sombreado
ex={'todo':9,'delta':5,'menfis':2.2,'tebas':1.5}[n]; Es=nd.gaussian_filter(np.where(T>.5,E,0),{'todo':.5,'delta':.8,'menfis':1.3,'tebas':1.2}[n]); gy,gx=np.gradient(Es,km*1000); nx,ny,nzz=-gx*ex,gy*ex,1.0; m=np.sqrt(nx**2+ny**2+1)
s=sum(w*np.clip((nx*math.sin(math.radians(z))*math.cos(math.radians(al))+ny*math.cos(math.radians(z))*math.cos(math.radians(al))+math.sin(math.radians(al)))/m,0,1) for z,al,w in[(315,42,.62),(270,50,.2),(0,50,.18)]); s=s/ (sum(w*math.sin(math.radians(al)) for z,al,w in[(315,42,.62),(270,50,.2),(0,50,.18)]))
rampa=[(-60,(222,203,160)),(60,(238,219,178)),(250,(233,206,157)),(500,(221,186,134)),(900,(197,155,108)),(1500,(166,125,90)),(2600,(140,104,80))]
des=np.stack([np.interp(E+nz*18,[r[0] for r in rampa],[r[1][i] for r in rampa]) for i in range(3)],-1)
des*= (1+.022*(ruido(60)*.6+ruido(5)*.4))[...,None]
C=des*np.clip(.42+.60*s,.35,1.22)[...,None]
fin=ruido(max(1.2,.35/km)) ; ver=np.stack([134+8*nz+8*fin,165+7*nz+7*fin,92+6*nz+5*fin],-1)*np.clip(.55+.45*s,.6,1.15)[...,None]
C=C*(1-val[...,None])+ver*val[...,None]
orla=np.clip(nd.gaussian_filter(val,1.6)-val,0,1)*.5; C*=1-orla[...,None]*.5
lagoC=np.array([96,158,186]); C=C*(1-agua[...,None])+lagoC*agua[...,None]
# el río, ancho según el detalle
if n in('menfis','tebas'):
    r0=nd.gaussian_filter(nd.binary_closing(q,iterations=3).astype(float),1.4); r0=np.clip((r0-.35)*4,0,1); np.save(n+'-rio.npy',r0); C=C*(1-r0[...,None])+np.array([74,138,176])*r0[...,None]
# mar
if T.min()<1:
    dc=nd.distance_transform_edt(T<.5)*km; p=np.clip(-E,0,2600); t=np.clip(np.sqrt(nd.gaussian_filter(p,3)/2200),0,1)*np.clip(dc/25,0,1); mar=np.stack([np.interp(t,[0,.12,.5,1],v) for v in([188,150,98,66],[222,204,164,128],[224,219,198,172])],-1); mar*=np.clip(.80+.20*sum([s]),.8,1.1)[...,None]
    o=np.exp(-((dc-3*km)/(2.0*km))**2)*.28; mar=mar*(1-o[...,None])+255*o[...,None]; C=C*T[...,None]+mar*(1-T[...,None])
Image.fromarray(np.clip(C,0,255).astype('u1')).save(n+'-b.png'); Image.fromarray(np.clip(C,0,255).astype('u1')).save(f'salida/{n}.webp',quality=82,method=6)
import os;print(n,W,H,os.path.getsize(f'salida/{n}.webp')//1024,'KB')
