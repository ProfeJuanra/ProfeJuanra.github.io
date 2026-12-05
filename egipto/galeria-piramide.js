/*
  GALERÍA «POR DENTRO Y POR FUERA DE LA PIRÁMIDE»
  ===============================================
  Fotos de Juan Adrada (Egipto Profundo), con licencia CC BY-NC-ND 4.0:
  se pueden usar sin fines comerciales citando al autor y SIN MODIFICARLAS
  (no recortar, no retocar, no poner logos encima). Solo se ha hecho una copia
  pequeña (-mini) para la cuadrícula.
  Carpeta: img/egipto/adrada/  ·  Cada foto: keops-NN.jpg y keops-NN-mini.jpg

  Cada elemento tiene:
  · foto: nombre del archivo sin extensión
  · zona: "fuera" o "dentro"
  · alt: lo que se ve (para quien no puede ver la imagen)
  · pie: explicación para el alumnado. Si la identificación del lugar no es
    segura, se dice («probablemente»).
  Para añadir una foto: cópiala en la carpeta, haz su versión -mini y copia una línea.
*/
window.GALERIA_PIRAMIDE = {
  credito: 'Fotos: Juan Adrada / Egipto Profundo',
  creditoUrl: 'https://egiptoprofundo.org/lugaresarqueologicos/guiza/la-gran-piramide-de-keops/',
  licencia: 'CC BY-NC-ND 4.0',
  licenciaUrl: 'https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es',
  carpeta: 'img/egipto/adrada/',
  fotos: [
    // ---------- Por fuera ----------
    { foto: 'keops-25', zona: 'fuera',
      alt: 'Cartel metálico con el plano del complejo de Keops: un corte de la pirámide con sus pasillos y cámaras numerados y, debajo, las pirámides pequeñas, el templo y la calzada. Leyenda en inglés y árabe.',
      pie: 'Cartel del complejo de Keops junto a la pirámide. Busca en el plano la entrada (1), los pasillos, las cámaras, los canales («air shafts», 7), el templo funerario (13), las pirámides de las reinas (14), la pirámide de culto (15) y las fosas de barcas (12). Sus fechas (2551-2528 a. C.) siguen otra cronología: ya sabes que no hay fechas exactas.' },
    { foto: 'keops-01', zona: 'fuera',
      alt: 'La Gran Pirámide entera bajo un cielo azul, con arena en primer plano. Sus caras son escalonadas y de color ocre.',
      pie: 'La pirámide hoy. Ha perdido el revestimiento blanco y por eso se ven las hiladas del núcleo, como una escalera gigante.' },
    { foto: 'keops-27', zona: 'fuera',
      alt: 'Detalle de la cara norte: entre las hiladas escalonadas, cuatro enormes bloques lisos apoyados unos contra otros formando un tejado en forma de V invertida.',
      pie: 'La entrada original, en la cara norte. Encima tiene grandes bloques colocados en forma de V. Detrás de ellos se descubrió en 2023 un corredor oculto.' },
    { foto: 'keops-24', zona: 'fuera',
      alt: 'Base de la pirámide: una fila de grandes bloques de piedra blanquecina con la cara frontal inclinada y lisa, bajo los bloques escalonados del núcleo.',
      pie: 'Bloques del revestimiento original que se conservan en la base. Así eran todas las caras: lisas e inclinadas. Sobre estas piedras se ha medido el ángulo de la pirámide.' },
    { foto: 'keops-02', zona: 'fuera',
      alt: 'La pirámide al fondo; delante, restos de muros bajos de piedra y bloques sueltos sobre la arena.',
      pie: 'Alrededor de la pirámide quedan restos de muros y tumbas de la necrópolis que la rodeaba.' },
    { foto: 'keops-08', zona: 'fuera',
      alt: 'Esquina de la pirámide vista desde abajo: enormes bloques de piedra en las primeras hiladas, que se hacen más pequeños hacia la cima.',
      pie: 'Los bloques de las hiladas de abajo son enormes. Compáralos con las personas que se ven en otras fotos.' },
    { foto: 'keops-26', zona: 'fuera',
      alt: 'Primeras hiladas de la pirámide vistas de cerca: bloques enormes y desgastados y, abajo, una fila de losas sobre el suelo.',
      pie: 'Las primeras hiladas, de cerca. Muchos bloques miden más de un metro de alto.' },
    { foto: 'keops-03', zona: 'fuera',
      alt: 'Junto a la base de la pirámide, unos bloques de piedra blanca con la cara superior inclinada colocados sobre un pequeño pedestal.',
      pie: 'Bloques de caliza blanca tallados en ángulo, junto a la base de la pirámide.' },
    { foto: 'keops-04', zona: 'fuera',
      alt: 'Una fosa rectangular excavada en la roca, rodeada por una valla metálica, al pie de la pirámide.',
      pie: 'Fosa excavada en la roca en el lado este de la pirámide. Por su posición, probablemente es una de las fosas de barcas.' },
    { foto: 'keops-07', zona: 'fuera',
      alt: 'Fosa vallada en primer plano; al fondo, los restos de tres pirámides pequeñas muy deterioradas.',
      pie: 'Otra fosa vallada. Al fondo se ven las tres pirámides de las reinas, muy deterioradas.' },
    { foto: 'keops-05', zona: 'fuera',
      alt: 'Vista desde arriba del interior de una fosa: paredes de roca tallada y un escalón en el fondo.',
      pie: 'Interior de una de las fosas, excavada directamente en la roca.' },
    { foto: 'keops-06', zona: 'fuera',
      alt: 'Otra vista desde arriba del interior de la misma fosa, con la sombra de la valla sobre la roca.',
      pie: 'La misma fosa desde otro ángulo. Se ven las marcas del trabajo de los canteros.' },

    // ---------- Por dentro ----------
    { foto: 'keops-23', zona: 'dentro',
      alt: 'Túnel de paredes de roca muy irregulares, excavado toscamente, con luz al fondo.',
      pie: 'Túnel excavado a golpes en la roca: probablemente el túnel de al-Mamún, por el que entran hoy los visitantes.' },
    { foto: 'keops-21', zona: 'dentro',
      alt: 'Pasillo muy bajo y estrecho, en cuesta, con una pasarela de madera con travesaños y barandillas a los lados.',
      pie: 'Uno de los pasillos inclinados del interior. Mide poco más de 1 m de alto: hay que subir agachado por una pasarela de madera moderna.' },
    { foto: 'keops-22', zona: 'dentro',
      alt: 'Otro pasillo bajo en cuesta, de paredes blancas, con una luz al fondo.',
      pie: 'Otro tramo de pasillo en cuesta, con paredes de caliza.' },
    { foto: 'keops-11', zona: 'dentro',
      alt: 'Sala de paredes de granito oscuro, con un gran sarcófago de piedra rojiza al fondo.',
      pie: 'La Cámara del Rey: paredes, suelo y techo de granito rojo de Asuán. Al fondo, el sarcófago.' },
    { foto: 'keops-12', zona: 'dentro',
      alt: 'La Cámara del Rey vista desde una esquina: paredes de grandes bloques de granito y el techo plano.',
      pie: 'Otra vista de la Cámara del Rey. El techo está hecho con enormes vigas de granito.' },
    { foto: 'keops-10', zona: 'dentro',
      alt: 'Primer plano del sarcófago: una caja de granito sin tapa, con una esquina rota.',
      pie: 'El sarcófago de granito apareció vacío y sin tapa. Tiene una esquina rota.' },
    { foto: 'keops-09', zona: 'dentro',
      alt: 'Pared de granito con un pequeño agujero rectangular y oscuro, cerca del suelo.',
      pie: 'Boca de uno de los canales («de ventilación») en la pared de granito de la Cámara del Rey. Mide unos 20 cm.' },
    { foto: 'keops-16', zona: 'dentro',
      alt: 'Sala de piedra caliza con el techo a dos aguas y, en la pared del fondo, un gran nicho en forma de escalera.',
      pie: 'La Cámara de la Reina, con su techo a dos aguas y un nicho escalonado en la pared. No era la tumba de una reina.' },
    { foto: 'keops-15', zona: 'dentro',
      alt: 'La misma sala desde un ángulo parecido, con el nicho escalonado iluminado.',
      pie: 'El nicho de la Cámara de la Reina. No se sabe qué se colocaba en él.' },
    { foto: 'keops-14', zona: 'dentro',
      alt: 'Pared de caliza con un pequeño agujero rectangular de bordes irregulares.',
      pie: 'Boca de uno de los canales de la Cámara de la Reina. Estos canales no llegan al exterior.' },
    { foto: 'keops-13', zona: 'dentro',
      alt: 'Pasillo muy estrecho y bajo, de paredes de piedra blanquecina, que se pierde en la oscuridad.',
      pie: 'Uno de los pasillos estrechos del interior: hay que avanzar agachado.' },
    { foto: 'keops-17', zona: 'dentro',
      alt: 'Pasillo de paredes de roca rugosa de color beige, con el fondo oscuro.',
      pie: 'Pasillo excavado en la roca, bajo la pirámide (probablemente el que lleva a la cámara subterránea).' },
    { foto: 'keops-18', zona: 'dentro',
      alt: 'Sala de paredes de roca sin pulir, con una pequeña reja metálica cerrada con candado en la pared.',
      pie: 'La cámara subterránea, excavada en la roca y sin terminar. La reja cierra un pasillo sin salida.' },
    { foto: 'keops-20', zona: 'dentro',
      alt: 'Un gran agujero en el suelo de una sala de roca, rodeado por una valla.',
      pie: 'Pozo excavado en el suelo de la cámara subterránea.' },
    { foto: 'keops-19', zona: 'dentro',
      alt: 'Roca irregular iluminada con una linterna, con bloques sueltos y huecos.',
      pie: 'Roca sin terminar de tallar en la cámara subterránea (identificación probable).' },
  ],
};
