import sys; from baja import *; import json
V={'todo':(9,32.0,21.2,28.4,35.6,1160,1944),'delta':(10,31.75,29.95,29.6,32.75,1500,None),'menfis':(12,30.2,29.72,30.98,31.45,1200,None),'tebas':(13,25.775,25.665,32.555,32.705,1200,None)}
n=sys.argv[1]; z,a,b,c,d,W,H=V[n]; K=math.cos(math.radians(26.5)); H=H or round(W*(a-b)/((d-c)*K))
A,_,meta=mosaico(z,a+.02,b-.02,c-.02,d+.02)
ss=2 if n=='todo' else 1
la=a-(np.arange(H*ss)+.5)/(H*ss)*(a-b); lo=c+(np.arange(W*ss)+.5)/(W*ss)*(d-c); LO,LA=np.meshgrid(lo,la)
E=muestrea(A,meta,LA,LO); 
if ss>1: E=E.reshape(H,ss,W,ss).mean((1,3))
np.save(n+'.npy',E.astype('f4')); json.dump([a,b,c,d,W,H],open(n+'.json','w')); print(n,E.shape,E.min(),E.max())
e=np.clip(E,-60,None); g=np.gradient(e); s=(g[0]*-1+g[1]*-1); m=np.clip(128+s*{'todo':.8,'delta':4,'menfis':8,'tebas':8}[n],0,255); Image.fromarray(m.astype('u1')).save(n+'-s.png')
