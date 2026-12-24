import bpy,numpy as np,sys,json,time
NF=56
import gzip
W=json.load(open('/home/user/makehumancommunity/mpfb2/src/mpfb/data/rigs/standard/weights.game_engine.json'))['weights'];fuera=set()
for k,v in W.items():
    if k.startswith(('head','thumb','index','middle','ring','pinky','ball')): fuera|={i for i,w in v if w>.5}
F=[f for f in json.load(open('caras.json')) if max(f)<13380 and not fuera&set(f)]
for n in sys.argv[sys.argv.index('--')+1:]:
    t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.frame_start=0;sc.frame_end=NF-1;sc.render.fps=30;sc.gravity=(0,-9.81,0);d=np.load(f'out_{n}.npz')
    def ob(nom,V,f,pc):
        me=bpy.data.meshes.new(nom);me.from_pydata(V.tolist(),[],f);o=bpy.data.objects.new(nom,me);sc.collection.objects.link(o)
        if pc: m=o.modifiers.new('mc','MESH_CACHE');m.cache_format='PC2';m.filepath=f'{sys.path[0] or "."}/../{pc}' if 0 else bpy.path.abspath(pc);m.frame_start=0;m.interpolation='LINEAR'
        return o
    import os;c=os.getcwd()
    cu=ob('cuerpo',d['V'][:13380],F,f'{c}/c_{n}.pc2');m=cu.modifiers.new('col','COLLISION');cu.collision.thickness_outer=.006;cu.collision.thickness_inner=.03;cu.collision.cloth_friction=12;cu.collision.use_culling=False
    su=ob('suelo',np.array([[-3,0,-3],[-3,0,3],[3,0,3],[3,0,-3.]]),[[0,1,2,3]],None);su.modifiers.new('col','COLLISION');su.collision.thickness_outer=.008;su.collision.cloth_friction=20
    te=ob('tela',d['M'],d['T'].tolist(),f'{c}/t_{n}.pc2');vg=te.vertex_groups.new(name='pin')
    for i,w in enumerate(d['ban']):
        if w>.02: vg.add([i],float(w),'REPLACE')
    k=te.modifiers.new('cloth','CLOTH');s=k.settings;s.quality=6;s.mass=.35;s.air_damping=1.5;s.tension_stiffness=s.compression_stiffness=18;s.shear_stiffness=6;s.bending_stiffness=.25;s.tension_damping=s.compression_damping=8;s.shear_damping=5;s.vertex_group_mass='pin';s.pin_stiffness=.6;s.bending_damping=.6
    q=k.collision_settings;q.collision_quality=3;q.distance_min=.005;q.use_self_collision=True;q.self_distance_min=.004;k.point_cache.frame_start=0;k.point_cache.frame_end=NF-1
    for f in range(NF): sc.frame_set(f)
    e=te.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();V=np.empty(len(e.vertices)*3,np.float32);e.vertices.foreach_get('co',V);V=V.reshape(-1,3);np.savez(f'tela_{n}.npz',V=V,F=d['T']);print('TELA',n,round(time.time()-t0,1),'s',V.min(0).round(2),V.max(0).round(2),flush=True)
