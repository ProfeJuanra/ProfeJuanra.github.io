import sys,os;sys.path.insert(0,os.getcwd())
import bpy,numpy as np,humano as H,personas as Q,pelo as PE,time
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
nor=PE.nor;b=H.base();Wt,o=H.pesos();ojoUV=np.load('piel_ojo.npy');lin=lambda h:np.array([((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in[int(h[i:i+2],16)/255 for i in(0,2,4)]])
PIEL=['7d5236','8c5f40','6f4630','99694a','845639','a07453'];PELO=['17110d','1c1511','120e0b','1a1410','15100c','18120e'];TELA=['ddd3bd','cfc3a8','e4dccb','c9bb9d','d9cfb8','ece6d8']
HUE=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[a+s for s in('_l','_r') for a in('clavicle','upperarm','lowerarm','hand')]
def reduce(W): # pesos a los huesos que se exportan
    R=np.zeros((len(W),len(HUE)));
    for j,n in enumerate(o):
        m=n
        while m not in HUE: m=b['R'][m]['parent'] or 'pelvis'
        R[:,HUE.index(m)]+=W[:,j]
    return R
def malla(nom,V,F,uv=None):
    me=bpy.data.meshes.new(nom);me.from_pydata(V.tolist(),[],F);ob=bpy.data.objects.new(nom,me);bpy.context.scene.collection.objects.link(ob);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uv is not None: l=me.uv_layers.new(name='uv');l.data.foreach_set('uv',np.asarray(uv,np.float32).ravel())
    return ob
def leer(ob):
    me=ob.data;me.calc_loop_triangles();n=len(me.vertices);V=np.empty(n*3,np.float32);me.vertices.foreach_get('co',V);t=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',t);lv=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',lv);uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);return V.reshape(-1,3),lv,uv.reshape(-1,2),t.reshape(-1,3)
def decimar(ob,ratio,vg=None):
    m=ob.modifiers.new('d','DECIMATE');m.ratio=ratio;m.use_collapse_triangulate=True
    if vg is not None: g=ob.vertex_groups.new(name='g');[g.add([i],float(w),'REPLACE') for i,w in enumerate(vg) if w>0];m.vertex_group='g';m.vertex_group_factor=1.
    bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.modifier_apply(modifier='d');ob.select_set(False)
def ao(P,N,bv,n=96,dist=.55,suelo=True):
    rng=np.random.default_rng(1);r=np.zeros(len(P));u=rng.random((n,2));f=2*np.pi*u[:,0];s=np.sqrt(u[:,1]);L=np.stack([s*np.cos(f),s*np.sin(f),np.sqrt(1-u[:,1])],1)
    for i,(p,k) in enumerate(zip(P,N)):
        t=np.cross(k,[0,1,0] if abs(k[1])<.9 else [1,0,0]);t/=np.linalg.norm(t);D=L@np.stack([t,np.cross(k,t),k]);q=Vector(p+k*.0025);a=0
        for d in D:
            h=bv.ray_cast(q,Vector(d),dist);x=h[3] if h[0] is not None else dist
            if d[1]<-.05: x=min(x,max(.0,p[1])/-d[1])
            a+=min(1,x/dist)**.6
        r[i]=a/n
    return r
for n in sys.argv[sys.argv.index('--')+1:]:
    t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);d=Q.P[n];i=list(Q.P).index(n);D=np.load(f'out_{n}.npz');te=np.load(f'tela_{n}.npz')['V'];V,K,M,T,bo=D['V'],D['K'],D['M'],D['T'],D['bo'];G=dict(zip(o,D['G']));X=dict(zip(o,D['X']));esc=d['alto']/1.6 if d['edad']>.3 else .93;J=H.articulaciones(V)
    F=[(f,ft) for f,ft,g in zip(b['F'],b['FT'],b['G']) if g=='body'];NK=PE.nverts(K[:13380],np.array([t for f,_ in F for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))[:len(f)-2]]))
    nt=PE.nverts(te,T)
    if ((te-te.mean(0))*nt).sum(1).mean()<0: T=T[:,::-1].copy()
    # alisado de las arrugas rotas de la simulación, sin entrar en el cuerpo
    ed=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);ct=np.bincount(ed.ravel(),minlength=len(te))[:,None];bv0=np.zeros(len(te),bool);bv0[bo]=True;be=ed[bv0[ed].all(1)];cb=np.bincount(be.ravel(),minlength=len(te))[:,None];cu=cKDTree(K[:13380])
    def lap(a,e,c): z=np.zeros_like(a);np.add.at(z,e[:,0],a[e[:,1]]);np.add.at(z,e[:,1],a[e[:,0]]);return z/np.maximum(c,1)
    te=te.astype(float);n0=PE.nverts(te,T);rug=np.clip((1-(nor(lap(n0,ed,ct))*n0).sum(1))*9,0,1);rug=lap(lap(rug[:,None],ed,ct),ed,ct);rug=np.clip(.04+rug*1.5,0,.9)
    for it in range(14):
        L=np.where(bv0[:,None],lap(te,be,cb),lap(te,ed,ct));te=te+(L-te)*rug*(.75 if it%2==0 else -.35 if it<8 else .5)*np.where(bv0[:,None],.7,1)
        dq,iq=cu.query(te,k=4);nn=nor(NK[iq].sum(1));dp=((te-K[:13380][iq].mean(1))*nn).sum(1);te+=nn*(np.clip(.0065-dp,0,.03)*(dq[:,0]<.035))[:,None]
    bt=BVHTree.FromPolygons([Vector(v) for v in te],T.tolist());rng=np.random.default_rng(0);R=nor(rng.normal(size=(30,3)));tap=np.zeros(13380)
    for j in range(13380):
        q=Vector(K[j]+NK[j]*.001);tap[j]=np.mean([bt.ray_cast(q,Vector(r if r@NK[j]>0 else -r),.6)[0] is not None for r in R])
    cerca=cKDTree(te).query(K[:13380])[0];cub=(tap>.93);Kb=K[:13380]-NK*(np.clip((tap-.5)/.4,0,1)*np.clip(1-cerca/.03,0,1)*.006)[:,None]
    Fk=[(f,ft) for f,ft in F if not cub[f].all()];us=np.unique([v for f,_ in Fk for v in f]);mp=-np.ones(13380,int);mp[us]=np.arange(len(us))
    ob=malla('piel',Kb[us],[[int(mp[v]) for v in f] for f,_ in Fk],np.concatenate([b['VT'][ft] for _,ft in Fk]))
    wc=Wt[:13380][us];cab=wc[:,o.index('head')];cara=np.clip(cab*1.2,0,1)*(V[us][:,2]>J['head'][2]+.02);decimar(ob,.37,np.clip(1-(np.clip(cab*1.3,0,1)*.9 if d['pelo']=='ralo' else cara*.9),.0,1));A,lv,uv,TT=leer(ob)
    kt=cKDTree(Kb[us]);dd,ii=kt.query(A,k=3);iw=1/(dd+1e-5);iw/=iw.sum(1,keepdims=True);W1=(reduce(wc)[ii]*iw[...,None]).sum(1);V1=(V[us][ii]*iw[...,None]).sum(1);n1=nor((NK[us][ii]*iw[...,None]).sum(1))
    # ojos
    eA,eT,eU,eN=[],[],[],[];Rh,Xh=G['head'],X['head']
    for a,z in((14598,14670),(14670,14742)):
        c=V[a:z].mean(0);r=(V[a:z].max(0)-V[a:z].min(0)).max()/2*.985;th,ph=np.meshgrid(np.linspace(0,1.45,9),np.linspace(0,2*np.pi,19),indexing='ij');q=np.stack([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)],-1).reshape(-1,3);k=sum(map(len,eA));eA.append(Xh+(c+q*r-J['head'])@Rh.T);eN.append(q@Rh.T);eU.append(ojoUV[:2]+q[:,:2]*ojoUV[2]);j=(np.arange(8)[:,None]*19+np.arange(18)).ravel()+k;eT.append(np.concatenate([np.stack([j,j+19,j+20],1),np.stack([j,j+20,j+1],1)]))
    eA,eN,eU,eT=map(np.concatenate,(eA,eN,eU,eT))
    # pelo
    TB=np.array([t for f,_ in F for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))[:len(f)-2]]);pe=PE.Pelo(V[:14742],np.concatenate([K[:13380],K[13380:14742]]),TB,te,T,Rh,Xh,J['head'],esc,i+3);ce=V[:13380];sel=ce[(np.abs(ce[:,0])<.006)&(ce[:,1]<pe.ojo[1]-.06*esc)&(ce[:,1]>pe.ojo[1]-.16*esc)&(ce[:,2]>J['head'][2]+.045*esc)];pe.mentonY=sel[:,1].min()
    hP,hN,hU,hT,hTo=PE.peinar(pe,d['pelo'],d.get('barba',0));brazos=reduce(Wt[:13380]);jh=HUE.index('head');dh,ih=cKDTree(K[:13380]).query(hP);hW=np.zeros((len(hP),len(HUE)));hh=np.clip((hP[:,1]*0+((hP-Xh)@Rh)[:,1]+.06)/.06,0,1);hW[:,jh]=hh;hW+=(1-hh)[:,None]*np.eye(len(HUE))[HUE.index('spine_03')]
    # tela: UV en reposo, simplificación con las normales de la malla fina
    nt=PE.nverts(te,T);arm=reduce(D['Wm']);wa=arm[:,[j for j,h in enumerate(HUE) if h.startswith(('upperarm','lowerarm'))]].sum(1)>.5;c=M[T].mean(1);ca=wa[T].sum(1)>=2;uvT=np.zeros((len(T),3,2))
    for s,sg in(('l',1),('r',-1)):
        S=J['upperarm_'+s];u=nor(J['hand_'+s]-S);v=nor(np.cross(u,[0,0,1]));w=np.cross(u,v);m=ca&(c[:,0]*sg>0);q=M[T[m]]-S;an=np.arctan2(q@v,q@w);an=np.where((an.max(1)-an.min(1)>3)[:,None]&(an<0),an+2*np.pi,an);uvT[m]=np.stack([an*.062,q@u],-1)
    m=~ca;q=M[T[m]];an=np.arctan2(q[...,0],q[...,2]-J['pelvis'][2]);an=np.where((an.max(1)-an.min(1)>3)[:,None]&(an<0),an+2*np.pi,an);uvT[m]=np.stack([an*.17,q[...,1]],-1)
    ot=malla('tela',te,T.tolist(),uvT.reshape(-1,2));decimar(ot,min(1,4600/len(T)));B,lvt,uvt,Tt=leer(ot);dd,ii=cKDTree(te).query(B,k=3);iw=1/(dd+1e-5);iw/=iw.sum(1,keepdims=True);nB=nor((nt[ii]*iw[...,None]).sum(1));WB=(arm[ii]*iw[...,None]).sum(1);MB=(M[ii]*iw[...,None]).sum(1);borde=cKDTree(te[bo]).query(B)[0]
    # cinturón de cuerda, ceñido a la prenda ya caída
    fa=d['ropa']=='faldellin';yc=float(D['cint'])-(.028 if fa else .0);an=np.linspace(-np.pi,np.pi,73);am=np.arctan2(M[:,0],M[:,2]-J['pelvis'][2]);cC=[];
    for a in an:
        da=np.abs((am-a+np.pi)%(2*np.pi)-np.pi);w=np.exp(-(da/.12)**2-((M[:,1]-yc)/.010)**2)*(~wa);w/=w.sum()+1e-12;cC.append((te*w[:,None]).sum(0)+nor((nt*w[:,None]).sum(0))*.007)
    cC=np.array(cC);cC[-1]=cC[0]
    for _ in range(2): cC[1:-1]=cC[1:-1]*.5+(cC[2:]+cC[:-2])*.25
    P2=PE.Pelo.__new__(PE.Pelo);P2.tubos=[];P2.c=[];t2=nor(np.gradient(cC,axis=0));f0=np.array([0,1,0]);ou=nor(np.cross(t2,f0));fs=np.linspace(0,1,361);fin=np.stack([np.interp(fs,np.linspace(0,1,73),cC[:,k]) for k in range(3)],1);to=nor(np.gradient(fin,axis=0));oo=nor(np.cross(to,f0))
    for k in range(2): ph=2*np.pi*(26*fs+k/2);P2.tubo((fin+(oo*np.cos(ph)[:,None]+f0*np.sin(ph)[:,None])*.0042)[::3],.0048,5,1.-.12*k,0)
    k0=int(np.argmin(np.abs(an-.25)));fr=nor(oo[k0*5]*np.sign(oo[k0*5]@(cC[k0]-cC.mean(0))));
    for s in(() if d.get('bajo') is not None else (-1,1)): # cabos que cuelgan del nudo
        p=[cC[k0]+fr*.006]
        for q in range(9): p.append(p[-1]+np.array([s*.0035 if q<3 else 0,-.017,0])+fr*(.0015 if q<2 else 0))
        P2.tubo(np.array(p),.0055,5,.95,0)
    zP,zN,zU,zT,zTo=P2.malla();zW=arm[cKDTree(te).query(zP)[1]]
    # oclusión con todo puesto
    todo=np.concatenate([Kb,te]);bv=BVHTree.FromPolygons([Vector(v) for v in todo],[list(f) for f,_ in F]+(T+13380).tolist())
    a1=ao(A,n1,bv,64);aB=ao(B,nB,bv,64);aH=ao(hP[::4],nor(hP[::4]-pe.mundo(pe.cen)),bv,24);aH=aH[cKDTree(hP[::4]).query(hP)[1]];aZ=ao(zP[::5],zN[::5],bv,24)[cKDTree(zP[::5]).query(zP)[1]];aE=ao(eA,eN,bv,24)
    suav=lambda a:np.clip(a,0,1)
    cp=lin(PIEL[i%6])*[1.24,1.58,1.72]/.62;ch=lin(PELO[i%6]) if not d.get('canas') else lin('a39c92');
    zona=np.clip((pe.cuero(V1)+.004*esc)/(.012*esc),0,1)*(W1[:,jh]>.6)
    if d['pelo']=='rapado': zona*=.22
    if d['pelo']=='ralo': zona*=np.where((V1[:,1]>pe.ojo[1]+.05*esc)&(V1[:,2]>pe.cen[2]-.075*esc),.12,.8)
    c1=cp*(1-zona[:,None])+(ch*1.1)*zona[:,None]
    if d.get('barba'): # sombra de la barba
        y=(V1[:,1]-pe.ojo[1])/esc;x=np.abs(V1[:,0])/esc;zz=(V1[:,2]-pe.cen[2])/esc;lim=np.interp(x,[0,.018,.028,.045,.060,.072],[-.092,-.090,-.070,-.058,-.040,-.012]);k=np.clip((lim-y)/.008,0,1)*np.clip((y+.155)/.02,0,1)*np.clip((zz+.02)/.02,0,1)*(W1[:,jh]>.4)*.75;c1=c1*(1-k[:,None])+ch*k[:,None]
    # paño interior: cubre la cadera bajo cualquier prenda
    pan=np.clip((V1[:,1]-(J['thigh_l'][1]-.085*esc))/.006,0,1)*np.clip((float(D['cint'])+.0-V1[:,1])/.006,0,1)*(W1[:,[HUE.index(h) for h in('pelvis','spine_01','spine_02')]].sum(1)>.5);A=A+n1*(pan*.0045)[:,None];c1=c1*(1-pan[:,None])+lin('c9bb9d')/.8*pan[:,None]
    c1=c1*(suav(a1)**1.25)[:,None]*(1-(1-suav(a1))[:,None]*np.array([0,.10,.16]))
    ct=lin(TELA[d['tela']]);r2=np.random.default_rng(i);man=sum(np.sin(MB@(r2.normal(size=3)*f)+r2.random()*6)*g for f,g in((9,.05),(17,.045),(31,.03),(60,.02)));suc=np.clip(1-(MB[:,1]-MB[:,1].min())/.16,0,1);cB=ct*(1+man)[:,None]*(suav(aB)**1.3)[:,None];sk=.12 if d.get('limpio') else .5;cB=cB*(1-suc[:,None]*sk)+cB*np.array([.62,.50,.38])*suc[:,None]*sk;cB*=np.where(borde<.006,.72,1)[:,None]
    cH=ch*hTo[:,None]*(suav(aH)**.9)[:,None]*1.25;cZ=lin('cdbf9f')*zTo[:,None]*(suav(aZ)**1.3)[:,None];cE=np.repeat((np.clip(aE*1.5,.25,1)**1.1)[:,None],3,1)
    def esquinas(A,N,W,C,lv,uv,TT): # separa vértices con distinta UV
        key=np.round(np.concatenate([lv[:,None],uv*20000],1)).astype(np.int64);u,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();v=lv[ix];return A[v],N[v],W[v],C[v],uv[ix],inv[TT]
    p=esquinas(A,n1,W1,c1,lv,uv,TT);k=len(p[0]);We=np.eye(len(HUE))[[jh]*len(eA)];piel=[np.concatenate(z) for z in((p[0],eA),(p[1],eN),(p[2],We),(p[3],cE),(p[4],eU),(p[5],eT+k))]
    q=esquinas(B,nB,WB,cB,lvt,uvt,Tt);k=len(q[0]);tela=[np.concatenate(z) for z in((q[0],zP),(q[1],zN),(q[2],zW),(q[3],cZ),(q[4],zP[:,[0,1]]+zP[:,[2,2]]),(q[5],zT+k))]
    pel=[hP,hN,hW,cH,hU,hT];S={}
    for nm,z in(('piel',piel),('tela',tela),('pelo',pel)):
        for c,a in zip('pnwcut',z): S[nm+'_'+c]=a
    hp=np.array([X[h] for h in HUE]);hg=np.array([G[h] for h in HUE]);np.savez(f'mont_{n}.npz',J=np.array([J[a] for a in o]),hp=hp,hg=hg,**S);print('MONT',n,round(time.time()-t0),'s tri',len(piel[5]),len(tela[5]),len(pel[5]),flush=True)
