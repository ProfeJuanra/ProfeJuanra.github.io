# Guiones de los vecinos, el ganado y los objetos

No hacen falta para usar el paseo: sirven para volver a generar `modelos/*.bin`. Son los mismos guiones del poblado
de Valdecañas, adaptados a la ropa de 1850. Necesitan Python 3 con numpy, scipy, scikit-image y fast-simplification,
Blender 4 y los datos libres (CC0) de MakeHuman / MPFB2, que no se incluyen aquí (la ruta está al principio de
`humano.py` y de `tela.py`).

| Paso | Orden |
|---|---|
| Una persona entera: cuerpo, postura, ropa simulada, calzado y malla final | `./una.sh nombre` |
| Movimientos y útiles que llevan en la mano | `python3 animar.py` |
| Archivo de personas | `python3 juntar.py` |
| Animales | `python3 animales.py [nombre]`, luego `blender -b -P ao.py -- animales.npz` y empaquetar |
| Objetos | `python3 objetos.py`, luego `blender -b -P ao.py -- objetos_nv.npz .3` y empaquetar |

- `personas.py` describe a cada vecino: edad, cuerpo, cara, peinado, postura y **ropa** (`mujer(...)`: jubón, saya,
  mandil y pañuelo; `hombre(...)`: camisa, chaleco, faja, calzón y sombrero). Los colores están al principio.
- `patron.py` corta la prenda (tipos `saya` y `hombre`), `tela.py` la deja caer sobre el cuerpo y `montar.py` la pinta
  por zonas y añade las capas sueltas (mandil, pañuelo, chaleco, faja), el sombrero y el calzado de `zapatos.py`.
- `animales.py` modela caballo, asno, buey, vaca, oveja, cabra, cerdo, perro y gallina; `objetos.py`, el cántaro,
  los cestos, las varas, la escoba, el serón, la carga de leña, el yugo, el poyo, la losa y la ropa.
- Dónde va cada figura y qué hace está en `../vida.js` (apartado «ESCENAS»), no aquí.

Todo es hipótesis: ver `../CREDITOS.md`.
