import numpy as np,sys
from empaquetar import paquete
o,*L=sys.argv[1:];M={}
for f in L:
    d=np.load(f)
    for k in d:
        n,a=k.split('|');M.setdefault(n,{})[a]=d[k]
if 'animales' in o: M={n+('.lana' if n.startswith('oveja') else '.pelaje'):m for n,m in M.items()}
b=paquete(M);open(o,'wb').write(b);print(o,len(b)//1024,'KB tri',sum(len(m['t']) for m in M.values()))
