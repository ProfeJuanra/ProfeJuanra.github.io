# Créditos y fuentes · Atenas clásica en 3D

## Datos históricos
**Ágora (contrastado con la excavación, American School of Classical Studies at Athens):**
- Camp, J. McK. (2003). *The Athenian Agora: A Short Guide to the Excavations*. Agora Picture Book 16.
- Camp, J. McK. y Dinsmoor, W. B. Jr. (1984). *Ancient Athenian Building Methods*. Agora Picture Book 21
  (materiales de las casas, cubiertas y pintura de los edificios).
- Agathe (agathe.gr), base de datos de la excavación: fichas de monumentos (función, materiales y cronología).
De ahí salen las fechas y funciones de los edificios del Ágora, el color del friso dórico (acuarela de restauración de la
Estoa Media, fig. 39 de la guía, descrita y no copiada) y que el Estrategeion es de función incierta. Discrepancia
anotada: la guía da dieciséis salas a la Estoa Sur I y Wikipedia quince.

**Resto (Acrópolis, ladera sur, Pnyx, instituciones) y medidas en planta:** artículos de **Wikipedia en inglés** que se
enumeran en `src/datos.js` (apartado `FUENTES`), consultados el 28 de diciembre de 2026 (texto con licencia CC BY-SA 4.0;
aquí solo se usan datos, redactados de nuevo). Esos artículos recogen, entre otras, las publicaciones de la excavación
del Ágora (T. L. Shear Jr., *Hesperia* 53, 1984, para la Estoa Pecile), U. Knigge (1988) para el Cerámico,
M. H. Hansen para el aforo de la Pnyx, y a los autores antiguos (Aristóteles, *Constitución de los atenienses*;
Plutarco; Pausanias). **Esas obras no se han consultado directamente.**

## Qué es real y qué es supuesto
- **Real:** el relieve general, la posición de los edificios (±10 m o más) y las medidas en planta que se dan como «Medido».
- **Aproximado:** el contorno de la meseta de la Acrópolis, su muro, el recorrido de la Vía Panatenaica, las medidas
  del Erecteion y de los Propíleos, y la posición del Buleuterio Nuevo y de la Tholos.
- **Supuesto:** alzados y cubiertas de estoas y salas, el teatro de madera, la altura del Odeón, la tribuna de la Pnyx,
  los campos de alrededor y **todas las casas**.
- **Por analogía:** el friso pintado (triglifos azules, filetes rojos) de todos los edificios dóricos.
- **No se ha dibujado:** esculturas, casetones pintados, alas de la Estoa Real, muralla y puertas, edificio de los tribunales, Estrategeion, personas.

## Relieve
Terrain Tiles (Mapzen; datos abiertos en AWS), a partir de SRTM y otros modelos de elevaciones. Ver `herramientas/relieve.py`.

## Texturas y programas
Texturas de caliza y arena: las mismas de la Gran Pirámide (Poly Haven, CC0). three.js r147 (licencia MIT), copia local en `src/vendor/`.
