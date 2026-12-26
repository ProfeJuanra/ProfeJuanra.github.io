"""Cuerpo humano paramétrico a partir de MakeHuman / MPFB2 (CC0): formas, esqueleto y posturas (metros, Y arriba, Z al frente)."""
import numpy as np, json, gzip, os
D=os.environ.get('MPFB','/home/user/makehumancommunity/mpfb2/src/mpfb/data/')
_o=None
def base():
    global _o
    if _o: return _o
    V,VT,F,FT,G=[],[],[],[],[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt'): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '):
            p=[q.split('/') for q in l.split()[1:]]; F.append([int(q[0])-1 for q in p]); FT.append([int(q[1])-1 for q in p]); G.append(g)
    W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']; R=json.load(open(D+'rigs/standard/rig.game_engine.json'))
    VG=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
    _o=dict(V=np.array(V),VT=np.array(VT),F=F,FT=FT,G=G,W=W,R=R,VG=VG); return _o
_t={}
def target(n):
    if n not in _t:
        i,d=[],[]
        for l in gzip.open(D+'targets/'+n+'.target.gz','rt'):
            q=l.split()
            if len(q)==4 and q[0][0]!='#': i.append(int(q[0])); d.append([float(x) for x in q[1:]])
        _t[n]=(np.array(i,int),np.array(d).reshape(-1,3))
    return _t[n]
def tramos(v,ns):  # interpolación entre extremos: ns=[(pos,nombre)...]
    for (a,na),(b,nb) in zip(ns,ns[1:]):
        if v<=b: k=(v-a)/(b-a); return [(na,1-k),(nb,k)]
    return [(ns[-1][1],1.)]
def cuerpo(sexo=0.,edad=.5,musculo=.5,peso=.5,rasgos={},alto=1.6):
    """sexo 0 mujer - 1 hombre; edad 0,19 criatura - 0,5 joven - 1 mayor. Devuelve los vértices en metros, con los pies en y=0."""
    b=base(); V=b['V'].copy()
    def suma(n,w):
        if w>1e-3: i,d=target(n); V[i]+=d*w
    ed=tramos(edad,[(0,'baby'),(.1875,'child'),(.5,'young'),(1,'old')]); mu=tramos(musculo,[(0,'minmuscle'),(.5,'averagemuscle'),(1,'maxmuscle')]); pe=tramos(peso,[(0,'minweight'),(.5,'averageweight'),(1,'maxweight')])
    for g,wg in(('female',1-sexo),('male',sexo)):
        for e,we in ed:
            suma(f'macrodetails/caucasian-{g}-{e}',wg*we)
            for m,wm in mu:
                for p,wp in pe: suma(f'macrodetails/universal-{g}-{e}-{m}-{p}',wg*we*wm*wp)
    for n,w in rasgos.items():
        if '/l-' in n: suma(n,w); suma(n.replace('/l-','/r-'),w)
        else: suma(n,w)
    V*=.1; nb=13380; y0=V[:nb,1].min(); k=alto/(V[:nb,1].max()-y0); V[:,1]-=y0; V*=k; return V
def articulaciones(V):
    b=base(); J={}
    for n,r in b['R'].items():
        h=r['head']
        ix=np.arange(b['VG'][h['cube_name']][0][0],b['VG'][h['cube_name']][0][1]+1) if h['strategy']=='CUBE' else np.array(h['vertex_indices'])
        J[n]=V[ix].mean(0)
    return J
def orden():
    R=base()['R']; o=[]; 
    def a(n):
        o.append(n)
        for m in R:
            if R[m]['parent']==n: a(m)
    a('Root'); return o
def pesos(nv=None):
    b=base(); o=orden(); W=np.zeros((len(b['V']),len(o)))
    for j,n in enumerate(o):
        for i,w in b['W'].get(n,[]): W[i,j]=w
    s=W.sum(1,keepdims=True); W[s[:,0]<1e-6,o.index('pelvis')]=1; return W/np.maximum(W.sum(1,keepdims=True),1e-9),o
uni=lambda v:np.asarray(v,float)/max(1e-9,np.linalg.norm(v))
def marco(d,n):  # base ortonormal con primer eje d y segundo lo más cercano a n
    d=uni(d); n=uni(np.asarray(n)-d*np.dot(n,d)); return np.stack([d,n,np.cross(d,n)],1)
def eje(a,ang):
    a=uni(a); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(ang)*K+(1-np.cos(ang))*K@K
def euler(x,y,z): r=np.radians; return eje([0,1,0],r(y))@eje([1,0,0],r(x))@eje([0,0,1],r(z))
def rotvec(R):
    a=np.arccos(np.clip((np.trace(R)-1)/2,-1,1))
    if a<1e-6: return np.zeros(3)
    if a>3.13: w,v=np.linalg.eigh((R+R.T)/2); return v[:,2]*a
    return a/(2*np.sin(a))*np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])
def posar(J,P,alto):
    """P: pelvis=[x,y,z], giro pelvis, columna, cabeza, mano_l/r=dict(p,dedos,palma,codo,cierre), pie_l/r=dict(p,dir,arriba,rodilla). Medidas en metros reales."""
    R=base()['R']; o=orden(); G={}; X={}
    def pon(n,Rw): # rotación mundial absoluta
        p=R[n]['parent']; X[n]=X[p]+G[p]@(J[n]-J[p]) if p else J[n].copy(); G[n]=Rw
    I=np.eye(3); X['Root']=J['Root'].copy(); G['Root']=I
    Rp=euler(*P.get('giro',(0,0,0))); G['pelvis']=Rp; X['pelvis']=np.array(P['pelvis'],float) if 'pelvis' in P else J['pelvis'].copy()
    c=np.array(P.get('columna',(0,0,0)),float); q=Rp
    for n,k in(('spine_01',.4),('spine_02',.35),('spine_03',.25)): q=q@euler(*(c*k)); pon(n,q)
    cab=np.array(P.get('cabeza',(0,0,0)),float); qn=q@euler(*(cab*.45)); pon('neck_01',qn); pon('head',qn@euler(*(cab*.55)))
    for s,sg in(('l',1),('r',-1)):
        m=P.get('mano_'+s); cl=P.get('hombro_'+s,(0,0,0)); pon('clavicle_'+s,G['spine_03']@euler(*cl))
        S=X['clavicle_'+s]+G['clavicle_'+s]@(J['upperarm_'+s]-J['clavicle_'+s]); a0=J['lowerarm_'+s]-J['upperarm_'+s]; b0=J['hand_'+s]-J['lowerarm_'+s]; a,b=np.linalg.norm(a0),np.linalg.norm(b0)
        T=np.array(m['p'],float); d=T-S; L=np.linalg.norm(d); Lm=(a+b)*.995
        if L>Lm: print('   aviso: mano',s,'no llega por',round(L-Lm,3)); T=S+d/L*Lm; d=T-S; L=Lm
        u=d/L; h=uni(np.array(m.get('codo',(sg*.5,-1,-.4)),float)-u*np.dot(m.get('codo',(sg*.5,-1,-.4)),u)); ca=(a*a+L*L-b*b)/(2*a*L); E=S+u*a*ca+h*a*np.sqrt(max(0,1-ca*ca))
        n=np.cross(E-S,T-E); n=uni(n) if np.linalg.norm(n)>1e-6 else uni(np.cross(u,[0,0,1])); n0=np.cross(a0,[0,0,1])
        pon('upperarm_'+s,marco(E-S,n)@marco(a0,n0).T); Rl=marco(T-E,n)@marco(b0,n0).T
        f0=J['middle_01_'+s]-J['hand_'+s]; an=J['index_01_'+s]-J['pinky_01_'+s]; pal0=np.cross(f0,an)*(-sg if True else 1); pal0=uni(pal0)
        if np.dot(pal0,[0,-1,0])<0: pal0=-pal0     # en reposo la palma mira abajo/adentro
        Rh=marco(m.get('dedos',T-E),m.get('palma',(0,-1,0)))@marco(f0,pal0).T
        tw=rotvec(Rh@Rl.T); ax=uni(T-E); Rl=eje(ax,np.dot(tw,ax)*.55)@Rl
        pon('lowerarm_'+s,Rl); pon('hand_'+s,Rh); ci=m.get('cierre',.25); ab=m.get('abre',0)
        for k,fi in enumerate(('index','middle','ring','pinky')):
            c1=ci[k] if hasattr(ci,'__len__') else ci; Rf=Rh; d0=J[fi+'_02_'+s]-J[fi+'_01_'+s]; ej=np.cross(d0,pal0)
            for j,(t,g) in enumerate((('_01_',75),('_02_',95),('_03_',60))): Rf=Rf@eje(ej,np.radians(g*c1+4)); pon(fi+t+s,Rf)
        cp=m.get('pulgar',.3); d0=J['thumb_02_'+s]-J['thumb_01_'+s]; Rf=Rh@eje(uni(f0),-sg*np.radians(38*cp)*1.0); ej=np.cross(d0,uni(f0)*.2+pal0)
        for t,g in(('_01_',18),('_02_',30),('_03_',40)): Rf=Rf@eje(ej,np.radians(g*cp)); pon('thumb'+t+s,Rf)
        m=P.get('pie_'+s); H=X['pelvis']+Rp@(J['thigh_'+s]-J['pelvis']); a0=J['calf_'+s]-J['thigh_'+s]; b0=J['foot_'+s]-J['calf_'+s]; a,b=np.linalg.norm(a0),np.linalg.norm(b0)
        T=np.array(m['p'],float) if m else X['pelvis']*0+J['foot_'+s]; d=T-H; L=np.linalg.norm(d); Lm=(a+b)*.998
        if L>Lm: print('   aviso: pie',s,'no llega por',round(L-Lm,3)); T=H+d/L*Lm; d=T-H; L=Lm
        rd=np.array((m or {}).get('rodilla',(0,0,1)),float); u=d/L; h=uni(rd-u*np.dot(rd,u)); ca=np.clip((a*a+L*L-b*b)/(2*a*L),-1,1); E=H+u*a*ca+h*a*np.sqrt(max(0,1-ca*ca))
        n=np.cross(E-H,T-E); n=uni(n) if np.linalg.norm(n)>1e-6 else uni(np.cross(u,-h)); n0=np.cross(a0,[0,0,-1.])
        pon('thigh_'+s,marco(E-H,n)@marco(a0,n0).T); pon('calf_'+s,marco(T-E,n)@marco(b0,n0).T)
        z0=J['ball_'+s]-J['foot_'+s]; Rf=marco((m or {}).get('dir',z0*[1,0,1]),(m or {}).get('arriba',(0,1,0)))@marco(z0*[1,0,1],(0,1,0)).T; pon('foot_'+s,Rf); pon('ball_'+s,Rf@eje([1,0,0],np.radians((m or {}).get('puntas',0))))
    return G,X
def mat2q(R):
    from math import sqrt
    t=np.trace(R)
    if t>0: s=sqrt(t+1)*2; q=[.25*s,(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s]
    else:
        i=int(np.argmax(np.diag(R))); j,k=(i+1)%3,(i+2)%3; s=sqrt(max(1e-12,1+R[i,i]-R[j,j]-R[k,k]))*2; q=[0]*4; q[0]=(R[k,j]-R[j,k])/s; q[1+i]=.25*s; q[1+j]=(R[j,i]+R[i,j])/s; q[1+k]=(R[k,i]+R[i,k])/s
    return np.array(q)
def qm(a,b): w,x,y,z=np.moveaxis(a,-1,0); W,X,Y,Z=np.moveaxis(b,-1,0); return np.stack([w*W-x*X-y*Y-z*Z,w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W],-1)
def deformar(V,W,o,J,G,X):
    """Cuaterniones duales: los codos y rodillas doblados no pierden volumen."""
    Q=[];T=[];ref=mat2q(G['pelvis'])
    for n in o:
        q=mat2q(G[n]); par=base()['R'][n]['parent']; r=Q[o.index(par)] if par else ref
        if np.dot(q,r)<0:q=-q
        t=X[n]-G[n]@J[n]; Q.append(q); T.append(.5*qm(np.array([0,*t]),q))
    Q,T=np.array(Q),np.array(T); q=W@Q; d=W@T; l=np.linalg.norm(q,axis=1,keepdims=True); q/=l; d/=l
    t=2*qm(d,q*[1,-1,-1,-1])[:,1:]; w,x=q[:,:1],q[:,1:]; return V+2*np.cross(x,np.cross(x,V)+w*V)+t
def interpola(J,G,X,k):
    """Paso intermedio entre el reposo (k=0) y la postura (k=1): giros locales repartidos."""
    R=base()['R']; g,x={},{}
    for n in orden():
        p=R[n]['parent']; loc=(G[p].T if p else np.eye(3))@G[n]; q=eje(rotvec(loc),np.linalg.norm(rotvec(loc))*k)
        if not p: g[n]=q; x[n]=J[n].copy(); continue
        g[n]=g[p]@q
        if n=='pelvis': x[n]=J[n]+(X[n]-J[n])*k
        else: x[n]=x[p]+g[p]@(J[n]-J[p])
    return g,x
