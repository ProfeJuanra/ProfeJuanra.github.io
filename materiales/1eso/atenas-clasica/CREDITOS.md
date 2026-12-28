# Créditos y fuentes · Atenas clásica en 3D

## Datos históricos
Medidas, fechas, funciones y coordenadas proceden de los artículos de **Wikipedia en inglés** que se enumeran en
`src/datos.js` (apartado `FUENTES`), consultados el 28 de diciembre de 2026 (texto con licencia CC BY-SA 4.0; aquí
solo se usan datos, redactados de nuevo). Esos artículos recogen, entre otras, las publicaciones de la excavación
del Ágora (T. L. Shear Jr., *Hesperia* 53, 1984, para la Estoa Pecile), U. Knigge (1988) para el Cerámico,
M. H. Hansen para el aforo de la Pnyx, y a los autores antiguos (Aristóteles, *Constitución de los atenienses*;
Plutarco; Pausanias). **Esas obras no se han consultado directamente.**

## Qué es real y qué es supuesto
- **Real:** el relieve general, la posición de los edificios (±10 m o más) y las medidas en planta que se dan como «Medido».
- **Aproximado:** el contorno de la meseta de la Acrópolis, su muro, el recorrido de la Vía Panatenaica, las medidas
  del Erecteion y de los Propíleos, y la posición del Buleuterio Nuevo y de la Tholos.
- **Supuesto:** alzados y cubiertas de estoas y salas, el teatro de madera, la altura del Odeón, la tribuna de la Pnyx,
  los campos de alrededor y **todas las casas**.
- **No se ha dibujado:** esculturas, pintura de los templos, muralla y puertas, edificio de los tribunales, Estrategeion, personas.

## Relieve
Terrain Tiles (Mapzen; datos abiertos en AWS), a partir de SRTM y otros modelos de elevaciones. Ver `herramientas/relieve.py`.

## Texturas y programas
Texturas de caliza y arena: las mismas de la Gran Pirámide (Poly Haven, CC0). three.js r147 (licencia MIT), copia local en `src/vendor/`.
