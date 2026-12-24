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
esp=dict; sg=uni((0,.52,-.85)); pal=uni((0,.55,-.80))
P={
# Egipto, Reino Antiguo: faldellin de lino, pelo corto o cabeza rapada, vestido de tirantes. Postura y reparto: hipotesis
'tiraA':esp(sexo=1,edad=.46,musculo=.72,peso=.42,alto=1.66,cara=4,ropa='faldellin',tela=1,pelo='corto',mov='tirador1',pose=dict(pelvis=(0,.76,.02),giro=(30,0,0),columna=(12,0,0),cabeza=(-24,0,0),
   mano_l=agarre((-.05,1.02,.50),uni((-.25,.75,-.6)),(-.8,-.1,.3),-1,codo=(1,-.7,.1)),mano_r=agarre((-.085,1.125,.415),uni((-.25,.75,-.6)),(.8,-.1,.3),1,codo=(-1,-.8,.1)),
   pie_l=F(.11,.40,g=6),pie_r=F(-.12,-.44,.13,g=-10,cae=-.6,arriba=(0,1,.6),puntas=-28))),
'tiraB':esp(sexo=1,edad=.56,musculo=.64,peso=.44,alto=1.63,cara=2,ropa='faldellin',tela=3,pelo='corto',mov='tirador1',pose=dict(pelvis=(0,.755,.02),giro=(26,0,0),columna=(16,0,0),cabeza=(-14,10,0),
   mano_l=agarre((-.05,.99,.49),uni((-.25,.75,-.6)),(-.8,-.1,.3),-1,codo=(1,-.7,.1)),mano_r=agarre((-.085,1.095,.405),uni((-.25,.75,-.6)),(.8,-.1,.3),1,codo=(-1,-.8,.1)),
   pie_l=F(.12,-.42,.13,g=10,cae=-.6,arriba=(0,1,.6),puntas=-28),pie_r=F(-.11,.38,g=-6))),
'palanca':esp(sexo=1,edad=.42,musculo=.7,peso=.42,alto=1.68,cara=5,ropa='faldellin',tela=0,pelo='corto',mov='palanquero',pose=dict(pelvis=(0,.80,-.06),giro=(24,0,0),columna=(16,0,0),cabeza=(-10,0,0),
   mano_l=agarre((0,1.00,.44),pal,(-.8,.1,.35),-1,codo=(1,-.4,.1)),mano_r=agarre(np.array((0,1.00,.44))+pal*.17,pal,(.8,.1,.35),1,codo=(-1,-.4,.1)),
   pie_l=F(.15,.22,g=10),pie_r=F(-.17,-.26,g=-18))),
'aguador':esp(sexo=1,edad=.38,musculo=.55,peso=.4,alto=1.62,cara=1,ropa='faldellin',tela=4,pelo='corto',mov='aguador',pose=dict(pelvis=(0,.79,-.08),giro=(20,0,0),columna=(20,0,0),cabeza=(2,0,0),
   mano_l=dict(p=(.115,.80,.40),dedos=(-.45,-.1,.85),palma=(-.85,.45,-.1),codo=(1,-.5,-.3),cierre=.38),mano_r=dict(p=(-.115,.80,.40),dedos=(.45,-.1,.85),palma=(.85,.45,-.1),codo=(-1,-.5,-.3),cierre=.38),pie_l=F(.14,.16,g=10),pie_r=F(-.15,-.16,g=-14))),
'capataz':esp(sexo=1,edad=.62,musculo=.5,peso=.58,alto=1.69,cara=0,ropa='faldellin',bajo=-.10,tela=2,pelo='corto',limpio=1,mov='',pose=dict(pelvis=(0,.89,0),giro=(0,0,0),columna=(3,-6,0),cabeza=(2,-10,0),
   mano_l=agarre((.30,1.05,.30),(0,1,.0),(-.45,-.1,1),-1,codo=(.7,-1,-.2)),mano_r=dict(p=(-.36,1.34,.46),dedos=(-.35,.05,.95),palma=(.35,-.9,.1),codo=(-1,-.5,-.1),cierre=.18,pulgar=.3),pie_l=F(.12,.06,g=14),pie_r=F(-.12,-.04,g=-16))),
'escriba':esp(sexo=1,edad=.5,musculo=.45,peso=.52,alto=1.65,cara=3,ropa='faldellin',tela=5,pelo='corto',limpio=1,mov='escriba',pose=dict(pelvis=(0,.135,0),giro=(-4,0,0),columna=(22,0,0),cabeza=(14,-6,0),
   mano_l=dict(p=(.13,.36,.30),dedos=(-.75,-.1,.5),palma=(-.2,.95,-.1),codo=(1,-.5,-.1),cierre=.3),mano_r=dict(p=(-.07,.43,.33),dedos=(.3,-.45,.8),palma=(.6,-.7,-.1),codo=(-1,-.4,0),cierre=.6,pulgar=.9),
   pie_l=dict(p=(-.11,.066,.33),dir=(-1,-.15,.35),arriba=(.1,.55,.9),rodilla=(1,.25,.55)),pie_r=dict(p=(.12,.07,.21),dir=(1,-.15,.35),arriba=(-.1,.55,.9),rodilla=(-1,.25,.55)))),
'sacerdote':esp(sexo=1,edad=.66,musculo=.4,peso=.46,alto=1.66,cara=2,ropa='faldellin',bajo=-.16,tela=5,pelo='rapado',limpio=1,mov='',pose=dict(pelvis=(0,.89,0),columna=(3,0,0),cabeza=(10,0,0),
   mano_l=dict(p=(.105,1.07,.31),dedos=(-.45,.0,.85),palma=(-.75,.65,-.1),codo=(1,-1,-.3),cierre=.38),mano_r=dict(p=(-.105,1.07,.31),dedos=(.45,.0,.85),palma=(.75,.65,-.1),codo=(-1,-1,-.3),cierre=.38),pie_l=F(.10,.07,g=8),pie_r=F(-.10,-.05,g=-8))),
'portadora':esp(sexo=0,edad=.4,musculo=.48,peso=.48,alto=1.57,cara=0,ropa='sinMangas',bajo=-.16,tela=5,pelo='largo',limpio=1,mov='',pose=dict(pelvis=(0,.80,0),giro=(2,6,0),columna=(-2,-6,0),cabeza=(-2,0,0),
   mano_l=dict(p=(.26,.83,-.08),dedos=(.05,-1,.05),palma=(-1,0,.1),codo=(.4,0,-1),cierre=.25),mano_r=dict(p=(-.175,1.625,.06),dedos=(.12,1,0),palma=(1,-.1,0),codo=(-1,-.1,.35),cierre=.15,pulgar=.1),
   hombro_r=(0,0,-14),pie_l=F(.08,.20,.07,arriba=(0,1,-.12)),pie_r=F(-.08,-.18,.115,cae=-.5,arriba=(0,1,.5),puntas=-24))),
'pulidor':esp(sexo=1,edad=.5,musculo=.6,peso=.42,alto=1.64,cara=1,ropa='faldellin',tela=0,pelo='rapado',mov='pulidor',pose=dict(pelvis=(0,.42,-.06),giro=(20,0,0),columna=(18,0,0),cabeza=(-4,0,0),
   mano_l=dict(p=(.13,.55,.48),dedos=(-.2,.35,.9),palma=(-.1,-.8,.6),codo=(1,-.2,-.3),cierre=.2),mano_r=dict(p=(-.11,.62,.50),dedos=(.2,.35,.9),palma=(.1,-.8,.6),codo=(-1,-.2,-.3),cierre=.2),pie_l=R(.12,-.22),pie_r=R(-.12,-.22))),
}
