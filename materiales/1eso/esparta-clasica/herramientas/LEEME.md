# Herramientas

- `relieve.py` (usa `baja.py`): descarga las teselas de elevación y escribe `assets/relieve.bin` (rejilla de 20 m en el valle y de 200 m
  hasta 14 km, para que se vea el Taigeto). Origen: la acrópolis de Esparta (37,0819 N, 22,4236 E).
- El cauce del Eurotas (`RIO` en `src/escena/terreno.js`) se dedujo del relieve: el punto más bajo de cada franja, suavizado.
