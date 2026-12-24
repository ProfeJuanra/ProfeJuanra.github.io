# Cómo se hicieron las bases del mapa

No hacen falta para usar la web: sirven para volver a generar `img/egipto/mapa/*.webp`.

1. `python3 bajar.py todo` (y `delta`, `menfis`, `tebas`): descarga las elevaciones de Terrain Tiles.
2. En una carpeta `ne/`, los archivos `ne_10m_land.geojson` y `ne_10m_rivers_lake_centerlines.geojson` de Natural Earth.
3. `python3 pintar.py todo` (y las demás): escribe la imagen en `salida/`.

Los encuadres son los mismos que en `egipto/mapa-geo.js`; si se cambian allí, hay que cambiarlos también en `bajar.py`.

- **Real (actual):** relieve, costa y cauce del río.
- **Calculado:** la franja fértil (terreno a poca altura sobre el río y cerca de él) y el valle bajo el lago Nasser, que se ha quitado.
- **Aproximado:** el contorno del delta, los oasis, el lago de El Fayum y los brazos desaparecidos (estos, en `mapa-geo.js`).

Fuentes: SRTM y GMTED2010 (U.S. Geological Survey), ETOPO1 (NOAA), Terrain Tiles (Mapzen, en AWS) y Natural Earth (dominio público).
