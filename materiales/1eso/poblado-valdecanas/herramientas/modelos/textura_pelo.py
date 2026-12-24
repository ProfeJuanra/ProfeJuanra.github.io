import numpy as np
from PIL import Image,ImageDraw,ImageFilter
r=np.random.default_rng(2);S=2;W,H=512*S,512*S;a=Image.new('L',(W,H),0);c=Image.new('L',(W,H),120);da,dc=ImageDraw.Draw(a),ImageDraw.Draw(c)
for col in range(4):
    x0=col*128*S;n=[95,75,58,40][col]
    for i in range(n):
        x=x0+(14+r.random()*100)*S; dx=(r.random()-.5)*26*S; cur=(r.random()-.5)*18*S; fin=H*(.62+.38*r.random()**.6); ini=0 if r.random()<.8 else H*r.random()*.15; p=[]
        for t in np.linspace(0,1,22): p.append((np.clip(x+dx*t*t+cur*np.sin(t*np.pi),x0+5*S,x0+123*S),ini+(fin-ini)*t))
        g=int(90+r.random()*150); w=int(r.choice([2,3,4,5]))*S//2+1
        da.line(p,fill=255,width=w); dc.line(p,fill=g,width=w)
        for q,z in zip(p[-6:],p[-5:]): pass
a=a.resize((512,512),Image.LANCZOS);c=c.filter(ImageFilter.GaussianBlur(1)).resize((512,512),Image.LANCZOS)
rgb=np.asarray(c);Image.merge('RGBA',(c,c,c,a)).save('pelo.png');Image.merge('RGB',(c,c,a)).save('pelo_v.jpg')
