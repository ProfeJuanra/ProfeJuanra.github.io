# Créditos y fuentes · Esparta clásica en 3D

## Datos históricos
**Restos arqueológicos:** memorias de excavación de la British School at Athens, leídas en el *Annual of the British School at Athens*
(texto completo en Internet Archive, dominio público): vol. 12 (1905-1906: ciudad, gran altar junto al Eurotas, conclusiones topográficas
de G. Dickins), vol. 13 (1906-1907: murallas, de A. J. B. Wace; Atenea Calcieco, de G. Dickins; Ártemis Ortia), vol. 14 (Ortia),
vol. 15 (1908-1909: «The Menelaion», de Wace, Thompson y Droop), vol. 16 (1909-1910: «Artemis Orthia: The History of the Sanctuary»,
de R. M. Dawkins) y vol. 26 (1923-1925: el teatro, de A. M. Woodward). El texto procede de un reconocimiento automático (OCR), con erratas.

**Instituciones, sociedad e historia:** artículos de Wikipedia en inglés enumerados en `src/datos.js` (consultados el 28 de diciembre
de 2026; CC BY-SA 4.0, solo se usan datos redactados de nuevo). Recogen a Heródoto, Tucídides, Jenofonte, Aristóteles y Plutarco, que
no se han consultado directamente. Los artículos sobre el santuario de Ortia, la asamblea y el teatro no se pudieron descargar.

## Qué es real y qué es supuesto
- **Real:** el relieve; las medidas del Meneleo (16,60 × 23,80 m, al menos 5 m de alto) y del gran altar (23,60 × 6,60 × 1,90 m).
- **Aproximado:** el cauce del Eurotas (deducido del relieve), el lugar del santuario de Ortia (puesto junto al cauce), del gran altar,
  de Atenea Calcieco, del ágora y de las aldeas de Pitana y Limnas; el tamaño del templo de Ortia.
- **Supuesto:** todos los alzados y cubiertas, el edificio de lo alto del Meneleo, el de Atenea Calcieco, los campos y **todas las casas**.
- **No se dibuja porque no existía:** la muralla (siglo II a. C.) y el teatro en su forma conocida (época de Augusto).

## Relieve, texturas y programas
Terrain Tiles (Mapzen; datos abiertos en AWS). Texturas: las mismas de Atenas (Poly Haven, CC0). three.js r147 (MIT), copia local.

## Fotografías de las fichas
Seis imágenes de Wikimedia Commons con licencia libre (autor, licencia y enlace en `src/datos.js`, apartado `FOTOS`, y en cada ficha);
solo se han reducido. Archivos en `img/grecia/esparta/`. Sin foto libre localizada: ágora, gran altar, Amiclas, Pitana y acrópolis.

## Agua, hierba y muros
El agua del Eurotas (somera en las orillas, con reflejo del cielo), las playas de grava, los cañaverales y la hierba son procedimentales
(`terreno.js`, `vegetacion.js`). Los sillares del Meneleo siguen el tamaño que da la memoria (hasta 1,50 × 0,65 m). La vegetación es relleno.
