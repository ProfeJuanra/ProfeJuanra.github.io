"""Vecinos de Navalmoral hacia 1850: cuerpo, postura (metros, local: Z al frente), ropa y pelo. Todo es hipótesis (escenografía).
Ropa según los grabados y descripciones que recoge J. M. Valadés Sierra (2013): labrador con sombrero de ala ancha, camisa,
chaleco, faja y calzón abrochado bajo la rodilla; labradora con jubón, pañuelo, saya larga y delantal."""
import numpy as np
from humano import uni
def agarre(centro,barra,f,lado,**k):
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
esp=dict
# colores (sRGB): paños de lana y lienzo teñidos con tintes corrientes
NEGRO,PARDO,PARDO2,CRUDO,BLANCO,ROJO,AMAR,VERDE,AZUL,GRIS='2b2826','5b4636','7a6248','c8bea3','d6d0c1','85302a','a5813f','4a5a38','35455e','6a665f'
def mujer(saya,jubon=NEGRO,mandil=GRIS,panuelo=BLANCO,**k): return dict(ropa='saya',col=dict(jubon=jubon,saya=saya,mandil=mandil,panuelo=panuelo),**k)
def hombre(calzon=PARDO,chaleco=NEGRO,faja=ROJO,camisa=CRUDO,sombrero=NEGRO,**k): return dict(ropa='hombre',col=dict(calzon=calzon,chaleco=chaleco,faja=faja,camisa=camisa,sombrero=sombrero),**k)

def esc(P,k):
    """Postura pensada para otra estatura: escala las posiciones."""
    o={}
    for a,v in P.items():
        if a=='pelvis': o[a]=tuple(np.array(v)*k)
        elif isinstance(v,dict): o[a]={**v,'p':np.array(v['p'])*k}
        else: o[a]=v
    return o
def cuelga(s,y=.80,**k): return dict(p=(s*.235,y,.035),dedos=(s*.05,-1,.14),palma=(-s,0,.1),codo=(s*.4,0,-1),cierre=k.pop('cierre',.3),**k)
PIE=dict(pie_l=F(.10,.07,g=14),pie_r=F(-.11,-.05,g=-10)); ANDA=dict(pie_l=F(.08,.27,.075,arriba=(0,1,-.12)),pie_r=F(-.08,-.27,.125,cae=-.55,arriba=(0,1,.55),puntas=-28))
RODILLAS=dict(pie_l=R(.10,-.21),pie_r=R(-.10,-.21)); SENT=dict(pie_l=F(.17,.42,g=10,rodilla=(.35,1,.6)),pie_r=F(-.17,.47,g=-12,rodilla=(-.35,1,.6)))
baston=lambda:agarre((-.27,.98,.30),(0,1,.0),(.45,-.1,1),1,codo=(-.6,-1,-.2))
P={
# --- hombres
'labrador':esp(sexo=1,edad=.58,musculo=.6,peso=.45,alto=1.64,cara=4,tela=0,pelo='corto',barba=0,**hombre(),pose=dict(pelvis=(.03,.855,0),giro=(2,0,3),columna=(8,0,-3),cabeza=(-2,14,0),
   mano_l=agarre((.02,1.24,.34),(0,1,.06),(-.75,.05,.6),-1,codo=(1,-.7,0)),mano_r=agarre((.02,1.11,.335),(0,1,.06),(.75,.05,.6),1,codo=(-1,-.7,0)),pie_l=F(.10,-.03,g=16),pie_r=F(-.12,.16,g=-10))),
'anciano':esp(sexo=1,edad=.88,musculo=.4,peso=.42,alto=1.60,cara=2,tela=5,pelo='ralo',barba=0,canas=1,**hombre(NEGRO,PARDO,NEGRO),pose=dict(pelvis=(0,.835,-.02),giro=(6,0,0),columna=(16,0,0),cabeza=(-6,-10,0),
   mano_l=cuelga(1,.80),mano_r=baston(),pie_l=F(.10,.08,g=12),pie_r=F(-.11,-.05,g=-14))),
'vecino':esp(sexo=1,edad=.5,musculo=.55,peso=.55,alto=1.66,cara=0,tela=1,pelo='corto',barba=1,**hombre(PARDO2,PARDO,NEGRO),pose=esc(dict(pelvis=(0,.84,0),giro=(0,-6,0),columna=(2,0,0),cabeza=(2,-10,0),
   mano_l=dict(p=(.205,.99,.07),dedos=(-.2,-.5,.8),palma=(-1,.1,-.2),codo=(1,-.2,-.7),cierre=.45),mano_r=dict(p=(-.24,1.13,.33),dedos=(.25,.35,1),palma=(.7,-.6,.2),codo=(-1,-.8,-.2),cierre=.2,pulgar=.2),**PIE),1.66/1.6)),
'mozo':esp(sexo=1,edad=.42,musculo=.6,peso=.42,alto=1.62,cara=5,tela=2,pelo='corto',barba=0,sombrero=2,**hombre(NEGRO,ROJO,NEGRO),pose=esc(dict(pelvis=(0,.84,0),giro=(0,8,0),columna=(3,4,0),cabeza=(-4,10,0),
   mano_l=cuelga(1,.78),mano_r=dict(p=(-.19,1.27,.40),dedos=(.1,.25,1),palma=(1,0,0),codo=(-.6,-1,-.1),cierre=.85,pulgar=1),**PIE),1.62/1.6)),
'boyero':esp(sexo=1,edad=.6,musculo=.6,peso=.48,alto=1.63,cara=1,tela=3,pelo='corto',barba=1,**hombre(PARDO,PARDO2,NEGRO),pose=esc(dict(pelvis=(0,.80,0),giro=(4,0,0),columna=(6,0,0),cabeza=(-2,6,0),
   mano_l=cuelga(1,.78),mano_r=baston(),**ANDA),1.63/1.6)),
'curtidor':esp(sexo=1,edad=.5,musculo=.7,peso=.45,alto=1.64,cara=3,tela=0,pelo='corto',barba=1,sombrero=0,manga=1.02,ropa='hombre',col=dict(calzon=PARDO,faja=NEGRO,camisa=CRUDO),pose=dict(pelvis=(0,.77,-.12),giro=(48,0,0),columna=(30,-8,0),cabeza=(-22,0,0),
   mano_l=dict(p=(.14,.50,.52),dedos=(-.2,-.5,.8),palma=(-.3,-.9,-.2),codo=(1,0,-.3),cierre=.5),mano_r=dict(p=(-.17,.46,.40),dedos=(.2,-.5,.8),palma=(.3,-.9,-.2),codo=(-1,.2,-.4),cierre=.5),pie_l=F(.15,.16,g=8),pie_r=F(-.16,-.12,g=-14))),
'sentado':esp(bajo=None,sexo=1,edad=.7,musculo=.5,peso=.5,alto=1.62,cara=4,tela=4,pelo='ralo',barba=0,canas=1,**hombre(PARDO2,NEGRO,NEGRO),pose=dict(pelvis=(0,.375,0),giro=(4,0,0),columna=(18,0,0),cabeza=(-4,12,0),
   mano_l=dict(p=(.17,.50,.30),dedos=(-.2,-.2,1),palma=(0,-1,-.1),codo=(1,-.4,-.4),cierre=.3),mano_r=dict(p=(-.17,.50,.32),dedos=(.2,-.2,1),palma=(0,-1,-.1),codo=(-1,-.4,-.4),cierre=.3),**SENT)),
# --- mujeres
'vecina':esp(sexo=0,edad=.5,musculo=.5,peso=.55,alto=1.55,cara=5,tela=4,pelo='mono',**mujer(ROJO),pose=dict(pelvis=(0,.78,0),giro=(-2,0,0),columna=(4,0,0),cabeza=(10,8,0),
   mano_l=dict(p=(.13,1.03,.25),dedos=(-.9,.1,.3),palma=(-.3,.1,-1),codo=(1,-.8,-.2),cierre=.35),mano_r=dict(p=(-.13,.96,.23),dedos=(.9,-.05,.35),palma=(.3,.5,-.9),codo=(-1,-.8,-.2),cierre=.35),pie_l=F(.11,.09,g=14),pie_r=F(-.11,-.06,g=-10))),
'lavandera1':esp(sexo=0,edad=.45,musculo=.5,peso=.5,alto=1.56,cara=0,tela=1,pelo='mono',manga=1.05,**mujer(AZUL,PARDO,CRUDO),pose=dict(pelvis=(0,.335,-.06),giro=(38,0,0),columna=(22,0,0),cabeza=(-6,0,0),
   mano_l=dict(p=(.085,.262,.50),dedos=(-.25,-.35,1),palma=(-.15,-1,-.3),codo=(.8,.1,-.5),cierre=.35),mano_r=dict(p=(-.085,.262,.50),dedos=(.25,-.35,1),palma=(.15,-1,-.3),codo=(-.8,.1,-.5),cierre=.35),**RODILLAS)),
'lavandera2':esp(sexo=0,edad=.72,musculo=.45,peso=.6,alto=1.52,cara=3,tela=2,pelo='mono',canas=1,manga=1.05,**mujer(PARDO2,NEGRO,GRIS,CRUDO),pose=esc(dict(pelvis=(0,.335,-.06),giro=(34,0,0),columna=(18,6,0),cabeza=(-2,-14,0),
   mano_l=dict(p=(.10,.262,.46),dedos=(-.25,-.35,1),palma=(-.15,-1,-.3),codo=(.8,.1,-.5),cierre=.35),mano_r=dict(p=(-.07,.262,.52),dedos=(.25,-.35,1),palma=(.15,-1,-.3),codo=(-.8,.1,-.5),cierre=.35),**RODILLAS),1.52/1.56)),
'aguadora':esp(sexo=0,edad=.4,musculo=.5,peso=.5,alto=1.57,cara=1,tela=3,pelo='mono',**mujer(AMAR,NEGRO,NEGRO),pose=esc(dict(pelvis=(.02,.80,0),giro=(0,0,-4),columna=(2,0,5),cabeza=(2,-12,0),
   mano_l=dict(p=(.225,.97,.10),dedos=(-.3,-.3,.9),palma=(-1,.2,-.1),codo=(1,-.1,-.7),cierre=.4),mano_r=cuelga(-1,.78),**PIE),1.57/1.6)),
'portadora':esp(sexo=0,edad=.42,musculo=.5,peso=.5,alto=1.58,cara=0,tela=1,pelo='mono',**mujer(VERDE,PARDO,GRIS),pose=esc(dict(pelvis=(0,.80,0),giro=(2,6,0),columna=(-2,-6,0),cabeza=(-2,0,0),
   mano_l=cuelga(1,.78),mano_r=dict(p=(-.175,1.655,.06),dedos=(.12,1,0),palma=(1,-.1,0),codo=(-1,-.1,.35),cierre=.15,pulgar=.1),hombro_r=(0,0,-14),**ANDA),1.58/1.6)),
'barrendera':esp(sexo=0,edad=.6,musculo=.5,peso=.62,alto=1.54,cara=2,tela=5,pelo='mono',**mujer(PARDO,NEGRO,AZUL,CRUDO),pose=esc(dict(pelvis=(.03,.855,0),giro=(6,10,3),columna=(14,0,-3),cabeza=(8,6,0),
   mano_l=agarre((.06,1.12,.36),(.18,1,.12),(-.75,.05,.6),-1,codo=(1,-.7,0)),mano_r=agarre((.02,.95,.34),(.18,1,.12),(.75,.05,.6),1,codo=(-1,-.7,0)),pie_l=F(.10,-.03,g=16),pie_r=F(-.12,.16,g=-10)),1.54/1.64)),
'sentada':esp(sexo=0,edad=.85,musculo=.4,peso=.55,alto=1.50,cara=3,tela=2,pelo='mono',canas=1,**mujer(NEGRO,NEGRO,NEGRO,NEGRO),pose=esc(dict(pelvis=(0,.375,0),giro=(4,0,0),columna=(22,0,0),cabeza=(14,0,0),
   mano_l=dict(p=(.09,.52,.30),dedos=(-.5,.05,.7),palma=(-.2,1,-.1),codo=(1,-.8,-.2),cierre=.4),mano_r=dict(p=(-.08,.56,.30),dedos=(.35,-.25,.8),palma=(.5,-.85,0),codo=(-1,-.2,-.2),cierre=.62,pulgar=.9),**SENT),1.50/1.65)),
# --- niños
'nino':esp(sexo=.9,edad=.2,musculo=.45,peso=.5,alto=1.18,cara=1,tela=0,pelo='corto',sombrero=0,manga=1.02,ropa='hombre',col=dict(calzon=PARDO2,faja=NEGRO,camisa=CRUDO),pose=dict(pelvis=(0,.115,0),giro=(-6,0,0),columna=(26,0,0),cabeza=(-4,-8,0),
   mano_l=dict(p=(.092,.235,.235),dedos=(-.35,-.25,.7),palma=(-.85,.45,-.1),codo=(1,-.5,.1),cierre=.3),mano_r=dict(p=(-.092,.235,.235),dedos=(.35,-.25,.7),palma=(.85,.45,-.1),codo=(-1,-.5,.1),cierre=.3),
   pie_l=dict(p=(-.07,.055,.23),dir=(-1,-.15,.35),arriba=(.1,.55,.9),rodilla=(1,.25,.55)),pie_r=dict(p=(.08,.06,.15),dir=(1,-.15,.35),arriba=(-.1,.55,.9),rodilla=(-1,.25,.55)))),
'nina':esp(sexo=.1,edad=.22,musculo=.45,peso=.5,alto=1.22,cara=5,tela=4,pelo='trenza',**mujer(AZUL,PARDO,CRUDO,BLANCO),pose=esc(dict(pelvis=(0,.80,0),giro=(0,0,0),columna=(2,0,0),cabeza=(6,-16,0),
   mano_l=cuelga(1,.78),mano_r=dict(p=(-.20,1.02,.26),dedos=(.2,.2,1),palma=(.5,-.8,.1),codo=(-1,-.8,-.2),cierre=.3),**PIE),1.22/1.6)),
'zagal':esp(sexo=1,edad=.3,musculo=.5,peso=.45,alto=1.45,cara=2,tela=3,pelo='corto',manga=1.02,**hombre(PARDO,PARDO2,NEGRO),col2=0,pose=esc(dict(pelvis=(.03,.855,0),giro=(2,0,3),columna=(8,0,-3),cabeza=(-2,-14,0),
   mano_l=agarre((.02,1.24,.34),(0,1,.06),(-.75,.05,.6),-1,codo=(1,-.7,0)),mano_r=agarre((.02,1.11,.335),(0,1,.06),(.75,.05,.6),1,codo=(-1,-.7,0)),pie_l=F(.10,-.03,g=16),pie_r=F(-.12,.16,g=-10)),1.45/1.64)),
}
for _d in P.values(): _d.pop('col2',None)
