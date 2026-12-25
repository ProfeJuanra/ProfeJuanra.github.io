# Funciones comunes: encuadres, máscara de tierra con la costa antigua (AWMC), lagos y ríos
import numpy as np,json,math
from PIL import Image,ImageDraw
K=math.cos(math.radians(38)); AWMC='/home/user/awmc/geodata/'
class Base:
    def __init__(s,n):
        s.n=n; s.a,s.b,s.c,s.d,s.W,s.H=json.load(open(n+'.json')); s.km=(s.a-s.b)*111.0/s.H
    def xy(s,lon,lat): return ((lon-s.c)/(s.d-s.c)*s.W,(s.a-lat)/(s.a-s.b)*s.H)
    def malla(s): return np.meshgrid(s.c+(np.arange(s.W)+.5)/s.W*(s.d-s.c), s.a-(np.arange(s.H)+.5)/s.H*(s.a-s.b))
    def masc(s,poligs,k=3):
        im=Image.new('L',(s.W*k,s.H*k),0);D=ImageDraw.Draw(im)
        for an,v in poligs:
            if len(an)>2: D.polygon([tuple(t*k for t in s.xy(*q[:2])) for q in an],fill=v)
        return np.asarray(im.resize((s.W,s.H),Image.BOX)).astype(float)/255
    def cerca(s,P):
        x=[p[0] for p in P];y=[p[1] for p in P]; return not(max(x)<s.c or min(x)>s.d or max(y)<s.b or min(y)>s.a)
    def geo(s,f,ok=lambda p:True):
        o=[]
        for q in json.load(open(f))['features']:
            g=q['geometry']
            if not g or not ok(q['properties']): continue
            for P in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
                if s.cerca(P[0]): o+=[(P[0],255)]+[(h,0) for h in P[1:]]
        return o
    def tierra(s):
        T=s.masc(s.geo('ne/ne_10m_land.geojson'))
        import shapefile
        ag=[]
        for f in('classical_open_water/classical_open_water','archaic_open_water/archaic_open_water'):   # golfos hoy colmatados
            for g in shapefile.Reader(AWMC+'Physical Data/open_water_awmc_work/'+f+'.shp').shapes():
                if s.cerca(g.points): ag.append((g.points,255))
        if ag: T=np.minimum(T,1-s.masc(ag))
        return T
    def lagos(s): 
        L=s.geo('ne/ne_10m_lakes.geojson',lambda p:p.get('featurecla')!='Reservoir' and (p.get('name') or '') not in('Lake Nasser','Suez Canal','Lake Razazah','Sarygamysh Köli','Aydar Ko‘l','Great Bitter Lake'))
        return s.masc(L)
    def rios(s,maxrank):
        o=[]
        for q in json.load(open('ne/ne_10m_rivers_lake_centerlines.geojson'))['features']:
            g=q['geometry'];p=q['properties']
            if not g or (p.get('scalerank') or 9)>maxrank or 'Canal' in (p.get('featurecla') or '')+(p.get('name') or ''): continue
            for L in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
                if s.cerca(L): o.append(L)
        return o
