"""Relieve de Giza para la reconstrucción de la Gran Pirámide.
Fuentes: cotas y trazado de la dársena, los diques y el brazo del Nilo, Lehner 2020 (fig. 11.1 y págs. 198, 239-245);
meseta y desierto, modelo de elevaciones SRTM (USGS, a través de Terrain Tiles en AWS), sin las pirámides.
x = este, z = sur (m) desde el centro de Keops; altura en m sobre su base (60 m s. n. m.)."""
import numpy as np,sys,json,struct,gzip
from scipy.ndimage import gaussian_filter,distance_transform_edt as edt,map_coordinates
from scipy.interpolate import griddata
from PIL import Image,ImageDraw
E=2.38;PX=lambda a,b:((a-614)*E,(b-647)*E)
X0,X1,Z0,Z1,D=-1400,2700,-1500,1700,10
xs=np.arange(X0,X1+1,D);zs=np.arange(Z0,Z1+1,D);X,Z=np.meshgrid(xs,zs)
def poli(P,ap=4):  # máscara suave de un polígono dado en píxeles de la figura
    im=Image.new('L',(len(xs)*ap,len(zs)*ap));ImageDraw.Draw(im).polygon([((PX(a,b)[0]-X0)/D*ap,(PX(a,b)[1]-Z0)/D*ap) for a,b in P],fill=255)
    return np.asarray(im.resize((len(xs),len(zs)),Image.BOX)).astype(float)/255
def dist(P):  # distancia con signo (m) a un polígono: positiva dentro
    m=poli(P)>.5;return (edt(m)-edt(~m))*D
s=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# --- Meseta y desierto: SRTM suavizado y sin las tres pirámides ---
c=np.load('dem/cerca.npy');g=np.linspace(-2000,2000,401);GX,GZ=np.meshgrid(g,g);m=np.zeros_like(c,bool)
for cx,cz,r in((0,0,190),(-331,343,190),(-564,726,120),(200,86,90)): m|=(abs(GX-cx)<r)&(abs(GZ-cz)<r)
w=(~m).astype(float);B=gaussian_filter(c*w,5)/np.maximum(gaussian_filter(w,5),1e-3)
for _ in range(300): B=np.where(m,gaussian_filter(B,4),B)
B=gaussian_filter(B,2);P=map_coordinates(B,[(Z+2000)/10,(X+2000)/10],order=1,mode='nearest')-60
def nivel(P,x,z,rx,rz,h,b): d=np.maximum(np.maximum(abs(X-x)-rx,abs(Z-z)-rz),0);return P+(h-P)*(1-s(0,b,d))
def tend(P): return P
# Plataformas niveladas de las pirámides y campo oriental casi llano
# el terreno natural baja unos 6 grados hacia el sureste (Lehner 2020)
P=nivel(P,-564,726,75,75,12,110);P=nivel(P,-331,343,125,125,10.4,120)
MO=nivel(P,60,10,240,165,0,150)
kd=1-s(-420,-120,X-(-250))*1.
# --- Borde de la meseta (escarpe): cima y pie de la figura 11.1 ---
CIMA=[(40,640),(110,600),(200,540),(300,470),(330,455),(400,500),(500,505),(560,512),(640,540),(705,578),(760,603),(800,640),(803,700),(792,780),(735,805),(700,830),(655,872),(610,935),(640,985),(700,990),(780,985),(825,1040),(850,1150),(880,1300),(890,1700),(-300,1700),(-300,760)]
d=dist(CIMA)
# --- Valle en la Antigüedad: puntos acotados de la figura ---
C=[(745,45,12),(745,180,12),(690,250,12),(620,300,12.2),(612,350,12.2),(630,430,12.3),(680,490,12.4),(740,545,12.8),(830,560,14),(900,560,14.5),(900,430,14),(870,500,11.5),(560,130,16),(460,95,18),(400,75,19),(280,170,20),(590,200,17),(640,120,15),(800,60,12),(800,200,12),(850,350,12),(980,330,12),(960,440,12.4),(1000,300,12),(860,130,12),
(1040,420,13),(1090,130,14),(1090,260,13),(1150,200,14.8),(1210,280,15.4),(1240,330,15.4),(1190,350,15.2),(1130,380,14),(1110,430,14),(1175,470,15.6),(1190,540,15.6),(962,527,15.2),(950,600,15),(1080,670,14.6),(1000,770,14.2),(980,815,14.2),(880,745,15.5),(870,650,20),(840,610,20),(830,700,21),(815,760,20),(790,840,17),(900,700,15.4),(905,800,15),(780,880,16.5),(760,930,17),
(1240,640,16.2),(1240,700,15.6),(1160,620,16),(1320,650,15.6),(1500,310,15.4),(1470,250,15),(1440,180,15),(1390,90,15),(1600,290,14),(1560,90,13),(1700,170,12.4),(1840,200,12),(1560,470,15.4),(1610,525,15.4),(1750,545,14.6),(1750,600,15.4),(1840,650,15.4),(1500,520,13),(1840,420,13),(1650,400,14),
(930,930,15.4),(1005,925,14.2),(1090,900,14),(1110,1020,14),(1120,1180,14),(1200,1000,12),(1200,1300,12),(1000,1200,11.5),(1000,1390,11.5),(930,1010,16),(920,1150,16),(960,1180,15.2),(1300,860,15.2),(1290,920,16.2),(1440,860,15),(1300,1000,12),(1600,850,16.2),(1720,905,15.2),(1680,960,13.2),(1770,1000,14),(1560,930,12.2),(1400,1100,12),(1520,1080,12),(1600,1200,11.8),(1840,1200,12),(1840,1390,12),(1400,1300,12),(860,850,16),(870,1080,18),(890,1250,19),(880,1400,20)]
Q=np.array([[*PX(a,b),e] for a,b,e in C]);V=griddata(Q[:,:2],Q[:,2],(X,Z),'linear');Vn=griddata(Q[:,:2],Q[:,2],(X,Z),'nearest');V=gaussian_filter(np.where(np.isnan(V),Vn,V),2.2)-60;kd=1-s(-560,-160,X);V=V*(1-kd)+np.clip(gaussian_filter(P,3),-47.5,-20)*kd
RIO=[(1085,20),(1150,160),(1200,205),(1290,262),(1302,315),(1262,382),(1168,425),(1170,440),(1206,540),(1190,566),(1165,545),(1132,436),(1062,474),(992,500),(1000,560),(1012,632),(1080,628),(1106,650),(1108,690),(1088,707),(1048,716),(1040,805),(1015,830),(872,842),(870,818),(812,818),(820,935),(745,905),(725,955),(868,955),(866,895),(1090,877),(1200,862),(1330,837),(1440,826),(1580,792),(1740,812),(1860,890),(1860,695),(1700,622),(1560,592),(1442,545),(1440,420),(1466,322),(1392,172),(1300,20)]
ISLA=[(1130,597),(1200,574),(1322,604),(1346,640),(1346,692),(1300,732),(1200,742),(1176,692)]
CAN=[(828,20),(868,20),(1062,472),(1040,480)]
def cava(H,P,fondo,tal=3.): dd=dist(P);return np.where(dd>-20,np.minimum(H,np.maximum(fondo-60,H-np.maximum(dd,0)/tal)),H)
VA=V.copy();r=dist(RIO);r=np.minimum(r,-dist(ISLA));VA=np.minimum(VA,np.maximum(4-60,VA-np.maximum(r,0)/3.));VA=cava(VA,CAN,8)
# La cantera de Keops: al sur, en el Campo Central (forma y hondura aproximadas)
CANT=[(588,752),(668,760),(700,800),(690,850),(640,880),(570,862),(560,800)]
q=dist(CANT);cantera=np.clip(q,0,60)/60*13+0*q
def junta(Vv,pie):  # une meseta y valle con el escarpe
    a=s(-pie,6,d+gaussian_filter(np.random.default_rng(3).normal(size=d.shape),3)*60);return Vv+(np.maximum(MO,Vv+2)-Vv)*a
AN=junta(VA,75)
# --- Hoy: llanura unos 5 m más alta por el limo, sin dársena; el pie, cubierto de arena y escombros ---
VH=np.full_like(V,18.2-60)+gaussian_filter(np.random.default_rng(5).normal(size=V.shape),14)*9;VH+=(np.maximum(V+60-14.5,0)*.9)*(1-kd);VH=VH*(1-kd)+np.maximum(V,-42)*kd
HO=junta(VH,130)
for H in(AN,HO):
    H[:]=np.where((abs(X)<150)&(abs(Z)<150),0,H)

# --- Lejos: 24 km de lado, cada 160 m ---
L=np.load('dem/lejos.npy');gl=np.linspace(-14000,14000,281);R=12000;pl=160;gg=np.arange(-R,R+1,pl);LX,LZ=np.meshgrid(gg,gg);L=np.clip(L,10,400);Ls=gaussian_filter(L,5);L=gaussian_filter(L,1.);Ls=map_coordinates(Ls,[(LZ+14000)/100,(LX+14000)/100],order=1)-60;LL=map_coordinates(L,[(LZ+14000)/100,(LX+14000)/100],order=1)-60
# valle: lo que queda por debajo de 26 m s. n. m. al este del desierto se aplana
val=1-s(-36,-24,Ls);val=np.where(LX>1200+LZ*.35*(LZ>0),np.maximum(val,1-s(-18,10,Ls)),val);LA=LL*(1-val)+val*(12.2-60);LH=LL*(1-val)+val*(18.5-60)

def orla(H,LL):  # el borde del terreno cercano enlaza con el lejano
    f=map_coordinates(LL,[(Z+R)/pl,(X+R)/pl],order=1);b=np.minimum(np.minimum(X-X0,X1-X),np.minimum(Z-Z0,Z1-Z));k=s(0,260,b);return H*k+f*(1-k)
AN2=AN-cantera*(AN>-35);HO2=HO-cantera*.85*(HO>-35)
AN2=orla(AN2,LA);HO2=orla(HO2,LH)
sale={}
for n,H in(('antes',AN2),('hoy',HO2)): sale[n]=np.round(H*20).astype(int); print(n,H.min().round(1),H.max().round(1))
for n,H in(('lejosAntes',LA),('lejosHoy',LH)): sale[n]=np.round(H*20).astype(int)
cab=dict(cerca=dict(x0=X0,z0=Z0,paso=D,nx=len(xs),nz=len(zs)),lejos=dict(x0=-R,z0=-R,paso=pl,nx=len(gg),nz=len(gg)),escala=20,orden=list(sale));dat=b''
for n in sale:
    a=sale[n];dx=np.diff(a,axis=1,prepend=0);dx[:,0]=np.diff(a[:,0],prepend=0);u=(dx.ravel()&0xffff).astype('<u2');dat+=(u&255).astype('u1').tobytes()+(u>>8).astype('u1').tobytes()
j=json.dumps(cab).encode();b=gzip.compress(struct.pack('<I',len(j))+j+dat,9,mtime=0);open('w/assets/relieve.bin','wb').write(b);print(len(b)//1024,'KB')
np.save('AN.npy',AN2);np.save('HO.npy',HO2);np.save('LA.npy',LA)
def som(H,p,agua=None):
    gz,gx=np.gradient(H,p);i=np.clip(.6+(gx*.7+gz*.7)*1.6,0,1);im=np.stack([i*230,i*205,i*160],-1)
    if agua is not None: k=H<agua;im[k]=np.stack([90+0*H[k],120+H[k]+60,130+0*H[k]],-1)
    return Image.fromarray(np.clip(im,0,255).astype('u1'))
a=som(AN2,D,-46.3).resize((1025,802));b=som(HO2,D).resize((1025,802));c=som(LA,pl,-46.3).resize((802,802));t=Image.new('RGB',(2852,802));t.paste(a,(0,0));t.paste(b,(1025,0));t.paste(c,(2050,0));t.save('rel.png')
