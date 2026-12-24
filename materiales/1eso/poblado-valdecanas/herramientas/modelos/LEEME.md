# Guiones de las personas, los animales y los objetos

No hacen falta para usar la reconstrucción: sirven para volver a generar `assets/modelos/*.bin` y algunas texturas.
Necesitan Python 3 con numpy, scipy y Pillow, Blender 4 y los datos libres (CC0) de MakeHuman / MPFB2 y Poly Haven,
que no se incluyen aquí. Las rutas de esos datos están al principio de `humano.py`, `piel.py` y `texturas.py`.

| Paso | Orden |
|---|---|
| Cuerpo, postura, ropa simulada y pelo de cada persona | `./todo.sh nombre…` |
| Malla final y pesos | `blender -b -noaudio -t 1 -P montar.py -- nombre…` |
| Movimientos | `python3 animar.py` |
| Archivo de personas | `python3 juntar.py` |
| Animales | `python3 animales.py`, `ao.py` (Blender) y `juntar2.py` |
| Objetos | `python3 objetos.py`, `ao.py` (Blender) y `juntar2.py` |
| Texturas de campo y hojas | `node tex_campo.js && python3 tex_campo.py` |
| Otras texturas | `texturas.py`, `textura_pelo.py`, `piel.py`, `tex_pelaje.py`, `tex_grano.py` |

`personas.py` describe a cada persona (edad, cuerpo, cara, peinado, ropa, tarea y postura).
