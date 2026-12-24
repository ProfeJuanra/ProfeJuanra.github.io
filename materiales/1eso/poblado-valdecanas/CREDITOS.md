# Créditos y procedencia

## Investigación y datos arqueológicos
- Excavación de la Isla de Valdecañas (2008): dirección de Daniel Arsenio Lara Montero, con José Antonio Valiente De Santis y Juan Ramón Marcos Barbado. Planimetría y fotografías: equipo de excavación. Diseño de láminas: f9 Arqueología Constructiva.
- Las fuentes de cada punto de interés aparecen en su ficha.

## Software
- [Three.js](https://threejs.org/) r147, licencia MIT (`src/vendor/LICENSE-three.txt`).
- [fflate](https://github.com/101arrowz/fflate), de Arjun Barrett, licencia MIT (`src/vendor/LICENSE-fflate.txt`). Solo se carga en navegadores antiguos, para descomprimir los modelos.

## Relieve
- El relieve del entorno se ha deducido de la cartografía del **Instituto Geográfico Nacional** (MDT25, MDT05 y primera edición del MTN50), con licencia **CC BY 4.0**: «Contiene información derivada de © Instituto Geográfico Nacional». Procesado propio: suavizado de las obras modernas y reconstrucción del valle anterior al embalse.

## Personas
- Las figuras parten del **cuerpo base de MakeHuman**, con su esqueleto, sus pesos de deformación, sus variaciones de forma y las máscaras y la textura del ojo con las que se pinta la piel, publicados con licencia **CC0 1.0** por el MakeHuman Team (github.com/makehumancommunity). La piel, las caras, la ropa (cosida y simulada sobre cada cuerpo), el pelo, las posturas y los movimientos son de creación propia.
- Los rostros, el pelo, el tono de piel, los gestos, el corte de la ropa y los pies descalzos son **hipótesis**: ninguna figura representa a una persona concreta.

## Fotografías de la excavación
- Las fotos de los silos y de los materiales que aparecen en las fichas son de **F9 Arqueología Constructiva** (excavación de 2008), publicadas con permiso. Se han reducido de tamaño y se les han quitado los metadatos (`assets/fotos/`).

## Texturas fotográficas
- Las texturas de la cubierta de carrizo, el barro de las paredes, la corteza de los postes la tierra, el pasto y la trama de la tela proceden de **Poly Haven** (polyhaven.com), con licencia **CC0 1.0** (dominio público): `reed_roof_04`, `clay_plaster`, `brown_mud_dry`, `bark_brown_02`, `withered_grass` y `rough_linen`. Se han recortado, reducido y retocado para este proyecto (`assets/texturas/`). Son materiales actuales usados como aspecto, no restos arqueológicos.

## Modelos hechos por programa
- La cabaña (`assets/modelos/cabana.glb`) se genera con Blender 4.0 desde `herramientas/cabana_blender.py`.
- Las personas, los animales y los objetos (`assets/modelos/*.bin`), con los guiones de `herramientas/modelos/` (ver allí `LEEME.md`).
- Los árboles, el matorral, los cultivos, la hierba, las llamas y el cielo los dibuja el propio programa (`src/escena/`).
- Todo es de creación propia, con las mismas medidas e hipótesis que el resto de la reconstrucción.

## Modelos, texturas y sonidos
- Salvo el cuerpo humano base y las texturas fotográficas (ver arriba), todos los modelos 3D, texturas y gráficos SVG son de creación propia: los generan el código y los guiones del proyecto.
- No hay modelos 3D de terceros ni imágenes generadas por IA.
- No hay sonidos.
- Para la ropa, los peinados y las posturas de las figuras se usó como **referencia visual** una ilustración de un poblado calcolítico aportada por J. R. Marcos [COMPLETAR: autoría]. No se ha copiado: las figuras son de creación propia.
