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

**Pnyx (memoria de excavación):** Kourouniotes, K. y Thompson, H. A. (1932), «The Pnyx in Athens», *Hesperia* 1; Rotroff, S. I. y
Camp, J. McK. (1996), «The Date of the Third Period of the Pnyx», *Hesperia* 65. De ahí salen los tres periodos, las superficies
(2400 y 2600 m²), el aforo de unos 5000 y que en 400 a. C. estaba en uso el segundo periodo, que es el que se modela.

**Acrópolis:** fichas de monumentos del Servicio de Restauración de los Monumentos de la Acrópolis (YSMA, ysma.gr): fechas,
arquitectos, descripción, muros (740 m, 29 000 m²). Estudios en *Hesperia*: Stevens (1936, patio de entrada, Brauronion), Raubitschek y
Stevens (1946, pedestal de la Prómacos, 5,26 m), Rhodes y Dobbins (1979, Brauronion: revisan a Stevens), La Follette (1986, la Calcoteca es
de los años 370 a. C. y por eso no se dibuja), Townsend (1986, escena del teatro), Harrison (1988, restos de color del Hefestión).
Discrepancias anotadas: el muro sur se fecha tras el Eurimedonte (466 a. C. según YSMA; Wikipedia daba 468); el Erecteion, 421-406 a. C.
según YSMA.

**Resto (instituciones) y medidas en planta del Partenón, Erecteion, Atenea Niké, Hefestión y Odeón:** artículos de **Wikipedia en inglés** que se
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
  los campos de alrededor, **todas las casas** y **los olivos fuera del caserío** (hipótesis).
- **Por analogía:** el friso pintado (triglifos azules, filetes rojos) de todos los edificios dóricos.
- **No se ha dibujado:** esculturas, casetones pintados, alas de la Estoa Real, muralla y puertas, edificio de los tribunales, Estrategeion, personas.

## Relieve
Terrain Tiles (Mapzen; datos abiertos en AWS), a partir de SRTM y otros modelos de elevaciones. Ver `herramientas/relieve.py`.

## Texturas y programas
Texturas de caliza y arena: las mismas de la Gran Pirámide (Poly Haven, CC0). Teja curva de barro (`clay_roof_tiles_02`), enlucido de
barro (`clay_plaster`) y grava de caliza (`stadium_limestone_gravel_floor`): Poly Haven, CC0. El mármol (veteado y pátina), el friso
pintado y la madera de puertas y vigas de las casas son procedimentales. Las casas llevan zócalo de piedra, enlucido, cubierta de teja y carpintería de madera: materiales documentados (Camp y Dinsmoor 1984), forma supuesta. Siguiendo esa fuente, las puertas llevan jambas de madera, los zócalos son de piedra menuda y las pocas ventanas a la calle son rendijas estrechas y altas, sin contraventanas. three.js r147 (licencia MIT), copia local en `src/vendor/`.

## Fotografías de las fichas
Una imagen por lugar («Así está hoy» o «Reconstrucción ideal»), de Wikimedia Commons, con licencia libre (CC0, CC BY, CC BY-SA o dominio
público). El autor, la licencia y el enlace al original están en `src/datos.js` (apartado `FOTOS`) y se muestran en cada ficha. Solo se han
reducido de tamaño, sin recortar. Archivos en `img/grecia/atenas/`. Sin foto libre localizada: Altar de los Doce Dioses y Dipilón.

## Vegetación y muros
- **Hierba y matorral bajo cercanos** (`src/escena/vegetacion.js`, solo en calidad alta): gramíneas agrupadas y matas de monte bajo mediterráneo (textura en `<canvas>`) en las laderas de la Acrópolis, en la Pnyx y fuera del caserío; son relleno.
- **Olivos fuera del caserío** (`src/escena/vegetacion.js`, solo en calidad alta): **hipótesis**. Aunque el olivo era un cultivo característico del Ática antigua, su ubicación exacta, número y densidad no corresponden a datos arqueológicos concretos; se colocan únicamente fuera del caserío para ambientar el paisaje agrícola. Su geometría y sus texturas (corteza y hojas en `<canvas>`) son procedimentales, sin imágenes externas.
- **Muros de sillería:** llevan más relieve, variación de color y chorreones de humedad (`chorreo` en `matSillar`).
