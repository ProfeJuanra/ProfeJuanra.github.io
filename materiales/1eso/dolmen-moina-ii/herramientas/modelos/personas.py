"""Las personas de la escena: cuerpo, postura (metros, local: Z al frente), ropa y pelo. Todo es hipótesis (escenografía)."""
import numpy as np
from humano import uni
def agarre(centro,barra,f,lado,**k):
    """Mano que rodea una barra: f = hacia dónde van los dedos; lado = signo de la palma respecto a barra × f."""
    d=uni(barra); f=uni(np.array(f)-d*np.dot(f,d)); n=np.cross(d,f)*lado
    return dict(p=np.array(centro)-f*.078-n*.024,dedos=f,palma=n,cierre=k.pop('cierre',.86),pulgar=k.pop('pulgar',1.),**k)
F=lambda x,z,y=.068,g=0.,**k:dict(p=(x,y,z),dir=(np.sin(np.radians(g)),k.pop('cae',0),np.cos(np.radians(g))),**k)
R=lambda x,z:dict(p=(x,.062,z),dir=(0,-.12,-1),arriba=(0,-1,.12),rodilla=(np.sign(x)*.12,-1,1.2),puntas=-10)
rasg=lambda **k:{a.replace('__','/').replace('_','-'):v for a,v in k.items()}
CARA=[rasg(nose__nose_hump_incr=.5,head__head_oval=.6,eyes__l_eye_scale_incr=.2,cheek__l_cheek_bones_incr=.4),
 rasg(head__head_round=.6,nose__nose_volume_incr=.3,mouth__mouth_scale_vert_incr=.2),
 rasg(head__head_rectangular=.6,chin__chin_width_incr=.4,nose__nose_hump_incr=.8,forehead__forehead_nubian_decr=.3),
 rasg(head__head_diamond=.5,cheek__l_cheek_bones_incr=.7,nose__nose_scale_horiz_incr=.3,chin__chin_prominent_incr=.3),
 rasg(head__head_square=.6,nose__nose_width1_incr=.3,eyebrows__eyebrows_trans_forward=.5,chin__chin_bones_incr=.4),
 rasg(head__head_triangular=.3,nose__nose_curve_concave=.4,mouth__mouth_lowerlip_volume_incr=.3)]
hacha_d=uni((.0,.86,-.42)); esp=dict
P={
'moledora':esp(sexo=0,edad=.52,musculo=.5,peso=.55,alto=1.56,cara=0,ropa='larga',tela=1,pelo='trenza',pose=dict(pelvis=(0,.335,-.06),giro=(38,0,0),columna=(22,0,0),cabeza=(-6,0,0),
   mano_l=dict(p=(.085,.262,.50),dedos=(-.25,-.35,1),palma=(-.15,-1,-.3),codo=(.8,.1,-.5),cierre=.35),mano_r=dict(p=(-.085,.262,.50),dedos=(.25,-.35,1),palma=(.15,-1,-.3),codo=(-.8,.1,-.5),cierre=.35),pie_l=R(.10,-.21),pie_r=R(-.10,-.21))),
'nino':esp(bajo=-0.13,sexo=.4,edad=.2,musculo=.45,peso=.5,alto=1.18,cara=1,ropa='corta',tela=0,pelo='corto',pose=dict(pelvis=(0,.115,0),giro=(-6,0,0),columna=(26,0,0),cabeza=(-4,-8,0),
   mano_l=dict(p=(.092,.235,.235),dedos=(-.35,-.25,.7),palma=(-.85,.45,-.1),codo=(1,-.5,.1),cierre=.3),mano_r=dict(p=(-.092,.235,.235),dedos=(.35,-.25,.7),palma=(.85,.45,-.1),codo=(-1,-.5,.1),cierre=.3),
   pie_l=dict(p=(-.07,.055,.23),dir=(-1,-.15,.35),arriba=(.1,.55,.9),rodilla=(1,.25,.55)),pie_r=dict(p=(.08,.06,.15),dir=(1,-.15,.35),arriba=(-.1,.55,.9),rodilla=(-1,.25,.55)))),
'tallador':esp(bajo=-0.2,sexo=1,edad=.58,musculo=.65,peso=.42,alto=1.65,cara=2,ropa='faldellin',tela=2,pelo='largo',barba=1,pose=dict(pelvis=(0,.375,0),giro=(4,0,0),columna=(30,0,0),cabeza=(12,6,0),
   mano_l=dict(p=(.13,.60,.32),dedos=(-.5,.05,.7),palma=(-.2,1,-.1),codo=(1,-.8,-.2),cierre=.4),mano_r=dict(p=(-.135,.83,.36),dedos=(.35,-.25,.8),palma=(.5,-.85,0),codo=(-1,-.2,-.2),cierre=.62,pulgar=.9),
   pie_l=F(.17,.42,g=10,rodilla=(.35,1,.6)),pie_r=F(-.17,.47,g=-12,rodilla=(-.35,1,.6)))),
'hachero':esp(sexo=1,edad=.5,musculo=.75,peso=.42,alto=1.68,cara=4,ropa='sinMangas',tela=3,pelo='corto',barba=1,pose=dict(pelvis=(0,.85,0),giro=(10,0,0),columna=(6,0,0),cabeza=(14,0,0),
   mano_l=agarre((.0,1.34,.43),hacha_d,(-.8,.1,.35),-1,codo=(1,-.7,.1)),mano_r=agarre(np.array((.0,1.34,.43))+hacha_d*.13,hacha_d,(.8,.1,.35),1,codo=(-1,-.7,.1)),
   pie_l=F(.18,.17,g=12),pie_r=F(-.19,-.15,g=-22))),
'tejedora':esp(sexo=0,edad=.62,musculo=.45,peso=.6,alto=1.57,cara=3,ropa='larga',tela=4,pelo='mono',pose=dict(pelvis=(0,.815,.02),columna=(6,0,0),cabeza=(8,0,0),
   mano_l=dict(p=(.17,1.27,.42),dedos=(-.25,.35,.9),palma=(-.3,-.9,.3),codo=(.8,-1,0),cierre=.35),mano_r=dict(p=(-.15,1.17,.40),dedos=(.3,.2,.9),palma=(.5,-.8,.2),codo=(-.8,-1,0),cierre=.5,pulgar=.8),pie_l=F(.11,.05,g=9),pie_r=F(-.11,-.04,g=-9))),
'sellador':esp(sexo=1,edad=.45,musculo=.55,peso=.4,alto=1.64,cara=5,ropa='faldellin',tela=0,pelo='corto',pose=dict(pelvis=(0,.37,-.02),giro=(42,0,0),columna=(20,0,0),cabeza=(-14,0,0),
   mano_l=dict(p=(.17,.225,.60),dedos=(-.15,-.15,1),palma=(-.1,-1,-.12),codo=(1,.3,-.3),cierre=.12),mano_r=dict(p=(-.15,.225,.55),dedos=(.2,-.15,1),palma=(.1,-1,-.12),codo=(-1,.3,-.3),cierre=.12),pie_l=R(.12,-.19),pie_r=R(-.12,-.19))),
'portadora':esp(sexo=0,edad=.42,musculo=.5,peso=.5,alto=1.6,cara=0,ropa='corta',tela=1,pelo='trenza',pose=dict(pelvis=(0,.80,0),giro=(2,6,0),columna=(-2,-6,0),cabeza=(-2,0,0),
   mano_l=dict(p=(.26,.83,-.08),dedos=(.05,-1,.05),palma=(-1,0,.1),codo=(.4,0,-1),cierre=.25),mano_r=dict(p=(-.175,1.655,.06),dedos=(.12,1,0),palma=(1,-.1,0),codo=(-1,-.1,.35),cierre=.15,pulgar=.1),
   hombro_r=(0,0,-14),pie_l=F(.08,.27,.075,arriba=(0,1,-.12)),pie_r=F(-.08,-.27,.125,cae=-.55,arriba=(0,1,.55),puntas=-28))),
'cavador':esp(bajo=-0.18,sexo=1,edad=.5,musculo=.6,peso=.4,alto=1.63,cara=1,ropa='faldellin',tela=3,pelo='largo',pose=dict(pelvis=(0,.40,-.08),giro=(28,0,0),columna=(34,0,0),cabeza=(-8,0,0),
   mano_l=dict(p=(.10,.21,.42),dedos=(-.25,-.6,.6),palma=(-.9,-.2,-.1),codo=(1,.1,-.2),cierre=.35),mano_r=dict(p=(-.10,.21,.42),dedos=(.25,-.6,.6),palma=(.9,-.2,-.1),codo=(-1,.1,-.2),cierre=.35),
   pie_l=F(.17,.05,g=18,rodilla=(.55,.4,1)),pie_r=F(-.17,-.02,g=-18,rodilla=(-.55,.4,1)))),
'anciano':esp(sexo=1,edad=.86,musculo=.4,peso=.4,alto=1.6,cara=2,ropa='larga',tela=5,pelo='ralo',barba=2,canas=1,pose=dict(pelvis=(0,.835,-.02),giro=(6,0,0),columna=(16,0,0),cabeza=(-6,-10,0),
   mano_l=dict(p=(.25,.80,.10),dedos=(.0,-1,.25),palma=(-1,0,.1),codo=(.5,0,-1),cierre=.35),mano_r=agarre((-.27,.98,.30),(0,1,.0),(.45,-.1,1),1,codo=(-.6,-1,-.2)),pie_l=F(.10,.08,g=12),pie_r=F(-.11,-.05,g=-14))),
'segador1':esp(sexo=1,edad=.5,musculo=.65,peso=.4,alto=1.64,cara=4,ropa='sinMangas',tela=0,pelo='corto',barba=1,pose=dict(pelvis=(0,.77,-.12),giro=(48,0,0),columna=(30,-8,0),cabeza=(-22,0,0),
   mano_l=agarre((.14,.50,.52),(0,1,.1),(-.4,-.2,.8),-1,codo=(1,0,-.3)),mano_r=agarre((-.17,.46,.38),(-.75,.15,-.2),(.15,-.35,.9),1,codo=(-1,.2,-.4)),pie_l=F(.15,.16,g=8),pie_r=F(-.16,-.12,g=-14))),
'segadora2':esp(sexo=0,edad=.5,musculo=.55,peso=.5,alto=1.58,cara=5,ropa='larga',tela=4,pelo='mono',pose=dict(pelvis=(0,.80,0),giro=(-2,0,0),columna=(4,0,0),cabeza=(16,8,0),
   mano_l=dict(p=(.13,1.06,.26),dedos=(-.9,.1,.3),palma=(-.3,.1,-1),codo=(1,-.8,-.2),cierre=.35),mano_r=dict(p=(-.13,.98,.24),dedos=(.9,-.05,.35),palma=(.3,.5,-.9),codo=(-1,-.8,-.2),cierre=.35),pie_l=F(.11,.09,g=14),pie_r=F(-.11,-.06,g=-10))),
'segador3':esp(sexo=1,edad=.68,musculo=.55,peso=.42,alto=1.66,cara=3,ropa='faldellin',tela=2,pelo='corto',barba=1,pose=dict(pelvis=(0,.74,-.14),giro=(54,0,0),columna=(26,10,0),cabeza=(-14,8,0),
   mano_l=agarre((.16,.46,.44),(0,1,.1),(-.4,-.2,.8),-1,codo=(1,0,-.3)),mano_r=agarre((-.19,.37,.33),(-.7,.1,-.3),(.15,-.35,.9),1,codo=(-1,.2,-.4)),pie_l=F(.18,.02,g=14,rodilla=(.25,0,1)),pie_r=F(-.18,.10,g=-8,rodilla=(-.25,0,1)))),
'pastor':esp(sexo=1,edad=.64,musculo=.5,peso=.42,alto=1.65,cara=0,ropa='larga',tela=3,pelo='largo',barba=2,capa=1,pose=dict(pelvis=(.03,.855,0),giro=(2,0,3),columna=(12,0,-3),cabeza=(-2,14,0),
   mano_l=agarre((.02,1.24,.34),(0,1,.06),(-.75,.05,.6),-1,codo=(1,-.7,0)),mano_r=agarre((.02,1.11,.335),(0,1,.06),(.75,.05,.6),1,codo=(-1,-.7,0)),pie_l=F(.10,-.03,g=16),pie_r=F(-.12,.16,g=-10))),
}
sg=uni((0,.52,-.85)); pal=uni((0,.55,-.80)); SOLO=['tirador1','tirador2','palanquero','oferente','portavaso','asistente','cavador','portadora','anciano','sellador']
P.update({
# obra: arrastrar con la cuerda al hombro, tirar de cara a la carga, hacer palanca
'tirador1':esp(sexo=1,edad=.48,musculo=.75,peso=.42,alto=1.67,cara=4,ropa='faldellin',tela=3,pelo='corto',barba=1,pose=dict(pelvis=(0,.76,.02),giro=(30,0,0),columna=(12,0,0),cabeza=(-24,0,0),
   mano_l=agarre((-.05,1.02,.50),uni((-.25,.75,-.6)),(-.8,-.1,.3),-1,codo=(1,-.7,.1)),mano_r=agarre((-.085,1.125,.415),uni((-.25,.75,-.6)),(.8,-.1,.3),1,codo=(-1,-.8,.1)),
   pie_l=F(.11,.40,g=6),pie_r=F(-.12,-.44,.13,g=-10,cae=-.6,arriba=(0,1,.6),puntas=-28))),
'tirador2':esp(sexo=1,edad=.6,musculo=.6,peso=.45,alto=1.64,cara=2,ropa='sinMangas',tela=2,pelo='largo',barba=2,pose=dict(pelvis=(0,.72,-.12),giro=(-12,0,0),columna=(16,0,0),cabeza=(12,0,0),
   mano_l=agarre((0,.95,.33),(0,.10,-1),(-.8,.1,0),-1,codo=(1,-.6,-.2)),mano_r=agarre((0,.967,.17),(0,.10,-1),(.8,.1,0),1,codo=(-1,-.6,-.3)),
   pie_l=F(.13,.38,g=10,rodilla=(.2,.3,1)),pie_r=F(-.14,.12,g=-14,rodilla=(-.2,.3,1)))),
'palanquero':esp(sexo=1,edad=.44,musculo=.7,peso=.42,alto=1.69,cara=5,ropa='faldellin',tela=0,pelo='corto',pose=dict(pelvis=(0,.80,-.06),giro=(24,0,0),columna=(16,0,0),cabeza=(-10,0,0),
   mano_l=agarre((0,1.00,.44),pal,(-.8,.1,.35),-1,codo=(1,-.4,.1)),mano_r=agarre(np.array((0,1.00,.44))+pal*.17,pal,(.8,.1,.35),1,codo=(-1,-.4,.1)),
   pie_l=F(.15,.22,g=10),pie_r=F(-.17,-.26,g=-18))),
# ceremonia: de rodillas con un cuenco, de pie con una vasija, de pie con las manos juntas
'oferente':esp(sexo=0,edad=.55,musculo=.45,peso=.5,alto=1.57,cara=3,ropa='larga',tela=4,pelo='mono',pose=dict(pelvis=(0,.30,-.10),giro=(14,0,0),columna=(18,0,0),cabeza=(10,0,0),
   mano_l=dict(p=(.105,.52,.40),dedos=(-.45,-.05,.85),palma=(-.75,.65,-.1),codo=(1,-.6,-.2),cierre=.38),mano_r=dict(p=(-.105,.52,.40),dedos=(.45,-.05,.85),palma=(.75,.65,-.1),codo=(-1,-.6,-.2),cierre=.38),pie_l=R(.10,-.24),pie_r=R(-.10,-.24))),
'portavaso':esp(sexo=0,edad=.4,musculo=.45,peso=.48,alto=1.6,cara=1,ropa='larga',tela=1,pelo='mono',pose=dict(pelvis=(0,.845,0),columna=(3,0,0),cabeza=(12,0,0),
   mano_l=dict(p=(.105,1.04,.30),dedos=(-.45,.0,.85),palma=(-.75,.65,-.1),codo=(1,-1,-.3),cierre=.38),mano_r=dict(p=(-.105,1.04,.30),dedos=(.45,.0,.85),palma=(.75,.65,-.1),codo=(-1,-1,-.3),cierre=.38),pie_l=F(.10,.06,g=10),pie_r=F(-.10,-.04,g=-10))),
'asistente':esp(sexo=1,edad=.56,musculo=.6,peso=.45,alto=1.68,cara=0,ropa='larga',tela=2,pelo='largo',barba=1,pose=dict(pelvis=(0,.89,0),columna=(5,0,0),cabeza=(12,0,0),
   mano_l=dict(p=(.055,.90,.235),dedos=(-.85,-.45,.12),palma=(-.1,.15,-1),codo=(1,-.4,-.3),cierre=.3),mano_r=dict(p=(-.045,.875,.205),dedos=(.85,-.45,.12),palma=(.1,.15,-1),codo=(-1,-.4,-.3),cierre=.3),pie_l=F(.12,.03,g=14),pie_r=F(-.12,-.02,g=-14))),
})
P={k:P[k] for k in SOLO}
