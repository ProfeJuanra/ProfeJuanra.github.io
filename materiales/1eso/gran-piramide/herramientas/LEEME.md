# Guiones de la Gran Pirámide

No hacen falta para usar la reconstrucción: sirven para volver a generar lo que hay en `assets/`. Los nombres de carpeta
que aparecen dentro de los guiones son los de la mesa de trabajo; hay que adaptarlos.

- `baja.py`: descarga elevaciones (Terrain Tiles) y las lleva a una rejilla.
- `relieve.py`: quita las pirámides y lo moderno, rehace la orilla del río y escribe `assets/relieve.bin`.
- `texturas.py`: arena y caliza a partir de `gravelly_sand` y `rock_08` de Poly Haven (CC0).
- `modelos/`: personas y objetos. Aquí solo están los guiones que cambian respecto al poblado de Valdecañas: copia
  `poblado-valdecanas/herramientas/modelos/` y pon encima estos. Por cada persona se ejecuta `montar.py` con Blender;
  luego `juntar.py` (personas), `objetos.py`, `ao.py` (sombra propia, con Blender) y `juntar2.py` (objetos).

## Imágenes «La pirámide hoy / Reconstrucción» de `egipto.html`
Se dibujan en calidad alta a 1600 × 1200, vista «Recién terminada», con esta cámara (giro en orden YXZ, en radianes):

| Imagen | Posición (x, y, z) | Campo | Giro y | Giro x | Giro z | Hora |
|---|---|---|---|---|---|---|
| `piramide-esquina-reco` | -197.44, 11.53, 197.66 | 51.04 | -0.7847 | 0.1364 | -0.0444 | 10,6 |
| `piramide-lejos-reco` | -233.19, 15.12, 329.00 | 52.43 | -0.7346 | 0.0964 | -0.0432 | 10,6 |

Se calculó ajustando las aristas del modelo «Hoy» a las de cada foto.

## La Esfinge
`modelos/esfinge.py` esculpe la silueta (necesita los mismos módulos que los animales de Valdecañas), `ao.py` le da la sombra propia y `juntar2.py` escribe `assets/modelos/esfinge.bin`.
