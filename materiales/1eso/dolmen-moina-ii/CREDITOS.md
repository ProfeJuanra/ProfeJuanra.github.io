# Créditos y procedencia

## Investigación y datos arqueológicos
- Reconstrucción basada en el informe de la excavación de 2012, realizada por la empresa **Tera S.L.** No se reproducen fotografías ni dibujos del informe. La fuente de cada punto de interés aparece en su ficha.
- La ubicación exacta del dolmen no se indica, para protegerlo.

## Qué es seguro y qué no
La capa «Evidencia» lo muestra pieza a pieza. En resumen:
- **Documentado:** medidas y forma del túmulo, los 13 ortostatos de la cámara, corredor, vestíbulo, calzos, suelo anaranjado, grabados (motivos), molinos reutilizados, ajuar, losa ovalada de cierre y gran hoguera.
- **Deducido:** relleno de piedra en talud a los lados del vestíbulo y tras las losas, cierre de madera del corredor y vegetación de la época.
- **Hipótesis:** falsa cúpula de lajas (propuesta del equipo de excavación), posición de los anillos de piedra, trineo, rodillos, palancas y cuerdas, aspecto del fuego y **todas las personas**: su número, sus rostros, su pelo, su ropa, sus gestos y la escena de la ofrenda. Ninguna figura representa a una persona concreta.
- El perfil de la sierra de Gredos es aproximado. El color y la forma de cada piedra del túmulo son orientativos; se respeta la proporción de granito, cuarcita rojiza y cuarzo blanco.

## Software
- [Three.js](https://threejs.org/) r147, licencia MIT (`src/vendor/LICENSE-three.txt`).
- [fflate](https://github.com/101arrowz/fflate), de Arjun Barrett, licencia MIT (`src/vendor/LICENSE-fflate.txt`). Solo se carga en navegadores antiguos, para descomprimir los modelos.

## Personas
- Las figuras parten del **cuerpo base de MakeHuman**, con su esqueleto, sus pesos de deformación, sus variaciones de forma y las máscaras y la textura del ojo con las que se pinta la piel, publicados con licencia **CC0 1.0** por el MakeHuman Team (github.com/makehumancommunity). La piel, las caras, la ropa (cosida y simulada sobre cada cuerpo), el pelo, las posturas y los movimientos son de creación propia.

## Texturas fotográficas
- Proceden de **Poly Haven** (polyhaven.com), con licencia **CC0 1.0** (dominio público): `rock_3` (granito), `gray_rocks` (cascajo del túmulo), `brown_mud_dry` (tierra), `withered_grass` (pasto) y `rough_linen` (tela). Se han recortado, mezclado, reducido y retocado (`assets/texturas/`). Son materiales actuales usados como aspecto, no fotografías del dolmen.

## Modelos hechos por programa
- Las losas, el túmulo, la cúpula, los árboles, la hierba, el fuego y el cielo los dibuja el propio programa (`src/escena/`).
- Las personas, los objetos y las piedras sueltas (`assets/modelos/*.bin`) se generan con los guiones de `herramientas/modelos/` (ver allí `LEEME.md`).
- No hay modelos 3D de terceros, imágenes generadas por IA ni sonidos.
