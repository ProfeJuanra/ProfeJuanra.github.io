from PIL import Image;import numpy as np
o='../w/assets/texturas/'
Image.open('piel2k.png').resize((1024,1024),Image.LANCZOS).save(o+'piel.webp',quality=84);Image.open('pielN2k.png').resize((1024,1024),Image.LANCZOS).save(o+'piel-n.webp',quality=72)
d=np.asarray(Image.open('ph/rough_linen_d.jpg').convert('L').resize((512,512),Image.LANCZOS),float);n=np.asarray(Image.open('ph/rough_linen_n.jpg').resize((512,512),Image.LANCZOS),float)
d=np.clip(.5+(d-d.mean())/d.std()*.13,0,1)*255;xy=np.clip(128+(n[...,:2]-n[...,:2].mean((0,1)))*2.2,0,255);Image.fromarray(np.dstack([xy,d]).astype(np.uint8)).save(o+'tela.webp',quality=82)
p=Image.open('pelo.png').split();Image.merge('RGB',(p[0],p[3],p[3])).save(o+'pelo.webp',quality=82)
import numpy as np;print('OJO',np.load('piel_ojo.npy'))
