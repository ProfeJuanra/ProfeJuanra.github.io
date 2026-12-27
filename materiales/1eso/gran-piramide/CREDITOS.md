# Créditos y procedencia

## Investigación y datos
Cada punto de interés y cada dato lleva su fuente en la propia web (`egipto/piramide-datos.js`). Lo que se añadió al rehacer la escena en diciembre de 2026 se apoya en:
- **Medidas de la pirámide:** Petrie (1883) y mediciones posteriores citadas en la ficha.
- **Planta del conjunto, calzada, puerto y brazo del Nilo:** M. Lehner (2020), en *Ancient Egypt, New Technology* ([10.1558/equinox.29191](https://doi.org/10.1558/equinox.29191)). No se reproduce ninguna figura: solo se han usado posiciones y medidas.
- **Agua junto a Giza y vegetación:** Sheisha y otros (2022), *PNAS* 119 (37) ([10.1073/pnas.2202530119](https://doi.org/10.1073/pnas.2202530119)).
- **Rampas y arrastre:** rampa de Hatnub ([Archaeology, 2018](https://archaeology.org/news/2018/10/31/181031-egypt-quarry-ramp/)) y experimento de la arena mojada ([Universidad de Ámsterdam, 2014](https://iop.uva.nl/content/news/2014/00/prl-egyptian-pyramids.html)).

## Qué es seguro y qué no
- **Medido o documentado:** forma, tamaño y orientación de la pirámide, cámaras y pasillos, posición de los templos, la calzada y las fosas de las barcas, existencia de un muro alrededor, y el aspecto actual del núcleo.
- **Aproximado (unos 10 m):** la posición de las pirámides de las reinas. Los planos y las coordenadas publicadas no dan exactamente el mismo sitio; se ha elegido el que mejor encaja también con dos fotografías del profesor.
- **Deducido:** puerto, orillas y anchura del brazo del Nilo (modelo de Lehner y estudio de pólenes), y el relieve del terreno, que es el actual suavizado.
- **Hipótesis:** alzado de los templos, la calzada y el muro; la rampa de la vista «En obras» y la altura a la que iba el edificio; las casas; las barcas; las palmeras y papiros uno a uno; y **todas las personas**: su número, sus rostros, su pelo, su ropa y sus gestos. Ninguna figura representa a una persona concreta.

## Software
- [Three.js](https://threejs.org/) r147, licencia MIT (`src/vendor/LICENSE-three.txt`).
- [fflate](https://github.com/101arrowz/fflate), de Arjun Barrett, licencia MIT (`src/vendor/LICENSE-fflate.txt`). Solo se carga en navegadores antiguos.

## Relieve
- `assets/relieve.bin` parte de elevaciones reales: SRTM y GMTED2010, por cortesía del U.S. Geological Survey, a través de [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, alojado en AWS). Se han quitado las pirámides y las construcciones modernas y se ha rehecho la orilla del río.

## Personas
- Las figuras parten del **cuerpo base de MakeHuman**, publicado con licencia **CC0 1.0** por el MakeHuman Team (github.com/makehumancommunity). La piel, las caras, la ropa, el pelo, las posturas y los movimientos son de creación propia.

## Texturas fotográficas
- **Poly Haven** (polyhaven.com), licencia **CC0 1.0**: `gravelly_sand` (Dario Barresi) para la arena y `rock_08` (Rob Tuytel) para la caliza, y `rough_linen` para la tela. Recortadas, mezcladas y retocadas. Son materiales actuales usados como aspecto, no fotografías de la pirámide.

## Fotografías
- Las de los paneles son de Juan Adrada (Egipto Profundo), CC BY-NC-ND 4.0, sin modificar.

## Modelos hechos por programa
- La pirámide, el conjunto, el agua, el cielo y el interior los dibuja el propio programa (`src/escena/`).
- Las personas y los objetos (`assets/modelos/*.bin`) se generan con los guiones de `herramientas/`.
- No hay modelos 3D de terceros ni imágenes generadas por IA.

## Añadidos de diciembre de 2026
- **Capillas de las mastabas** (hipótesis): las casetas de adobe adosadas a la cara este siguen lo que dice el artículo «Mastaba of Kaninisut» de Wikipedia en inglés (antes de finales del reinado de Keops las salas de culto se añadían a la fachada este; a veces con un pórtico de adobe). Su tamaño, su número y el punto exacto de la fachada son inventados; convendría contrastarlo con Reisner, *A History of the Giza Necropolis*.
- **El Cairo en «Hoy»**: los cuerpos añadidos sobre algunos edificios solo rompen la repetición; el trazado sigue siendo inventado.
- **Gran Esfinge** (en «Hoy»; en «Recién terminada» se muestra como duda, con ficha de nivel «Hipótesis», porque no se sabe si es de Keops o de Kefrén): medidas de conjunto (73 m de largo, 20 m de alto, 19 m de ancho en las ancas), orientación al este, talla en la roca de la meseta y dudas sobre su autoría (Keops o Kefrén, sin consenso), según Wikipedia en inglés, «Great Sphinx of Giza». Su posición se calcula con las coordenadas que dan ese artículo y «Great Pyramid of Giza». La figura es una **silueta simplificada** hecha por programa (`herramientas/modelos/esfinge.py`): solo esas tres medidas son reales; el resto de proporciones es aproximado, no tiene rasgos en la cara y no se han modelado el foso en que está tallada ni los templos vecinos.
