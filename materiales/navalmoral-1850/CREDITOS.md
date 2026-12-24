# Navalmoral de la Mata hacia 1850 · créditos y procedencia

## Qué es fuente y qué es hipótesis
- **Fuentes**: plano de Francisco Coello, *Diccionario* de Pascual Madoz, trazado actual del casco antiguo (OpenStreetMap) y relieve del Instituto Geográfico Nacional (MDT05 y MDT25, CC BY 4.0: «Contiene información derivada de © Instituto Geográfico Nacional»). Cada ficha del paseo cita la suya.
- **Hipótesis**: alturas, fachadas, color y desgaste de los materiales, desconchones, humedades, líquenes, hierba, guijarros, reparto de tejas, rejas de las ventanas, y la carrera y los canecillos de madera del balcón del ayuntamiento. Son soluciones habituales de la arquitectura popular, contrastadas a la vista con las fotografías antiguas de la galería, que son del siglo XX: no prueban cómo estaba cada casa en 1850.
- **Sierra de Gredos**: el perfil es un dibujo, no el real. Su altura aparente (3-4 grados sobre el horizonte) es un cálculo aproximado.

## Software
- [Three.js](https://threejs.org/) 0.160, licencia MIT, desde jsDelivr.

## Texturas fotográficas (`texturas/`)
Proceden de [Poly Haven](https://polyhaven.com/), licencia **CC0 1.0** (dominio público). Son materiales actuales usados por su aspecto, no fotografías de Navalmoral. Están recortadas, reducidas y retocadas de color para este proyecto; los archivos `-r` guardan el relieve y la rugosidad, y los `-p` son la versión pequeña para la calidad básica.

| Archivo | Original en Poly Haven | Autoría |
|---|---|---|
| `teja` | `clay_roof_tiles_02` | Amal Kumar |
| `piedra` | `old_stone_wall` | Charlotte Baglioni |
| `mamposteria` | `plaster_stone_wall_02` | Charlotte Baglioni |
| `sillar` | `medieval_blocks_03` | Rob Tuytel |
| `cal` | `medieval_wall_01` | Rob Tuytel |
| `calvieja` | `white_rough_plaster` y `brown_mud_dry` | Rob Tuytel |
| `empedrado` | `cobblestone_large_01` | Rob Tuytel |
| `tierra` | `brown_mud_dry` | Rob Tuytel |
| `pasto` | `withered_grass` | Charlotte Baglioni |
| `madera` | `weathered_brown_planks` | Dimitrios Savva y Rico Cilliers |
| `carpinteria` | `old_planks_02` y `medieval_wood`; puertas, portón, ventanas y herrajes dibujados para el proyecto | Rob Tuytel |

`ruido` es de creación propia (generada por programa). Si alguna textura no carga, el paseo usa las texturas dibujadas por código.
