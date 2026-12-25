# Guiones de los mapas de Grecia

Con estos guiones se pintaron las imágenes de `img/grecia/mapa/`. Solo hacen falta para cambiarlas:
los textos y los lugares se cambian en `grecia/etapas.js`.

Necesitan Python 3 con numpy, scipy y Pillow, los datos de Natural Earth (carpeta `ne/`) y una copia de
<https://github.com/AWMC/geodata> (la ruta está en `comun_mapa.py`).

1. `bajar.py` (usa `baja.py`): descarga las elevaciones de cada recuadro.
2. `pintar.py [base…]`: pinta el relieve (`egeo`, `creta`, `centro`, `mediterraneo`, `magna`, `oriente`).
   `comun_mapa.py` quita los embalses modernos y devuelve al mar los golfos antiguos.
3. `zonas.py [capa…]`: pinta los territorios (`zona-<capa>-<base>.webp`). En `G` están los polígonos de cada
   región y en `CAPAS` qué regiones lleva cada mapa y de qué color. Los colores se repiten en
   `COLORES_GRECIA` (`etapas.js`) para la leyenda.

Los recuadros de cada base están en `comun_mapa.py` y repetidos en `BASES` (`grecia/mapa.js`): tienen que coincidir.

## Fuentes y licencias

- Elevaciones: SRTM y GMTED2010 (USGS) y ETOPO1 (NOAA), a través de Terrain Tiles.
- Costa, ríos y lagos: Natural Earth, dominio público.
- Golfos antiguos y extensión del imperio de Alejandro: Ancient World Mapping Center (AWMC), «geodata»,
  licencia ODbL 1.0. Los datos derivados de ellos se ofrecen con la misma licencia.
- Coordenadas de los lugares: Pleiades (pleiades.stoa.org), CC BY 3.0.
- Los demás territorios son polígonos propios, muy aproximados, trazados a partir de las fuentes citadas en
  `etapas.js` (por ejemplo, los bandos de 431 a. C. siguen la lista de Tucídides 2.9).
