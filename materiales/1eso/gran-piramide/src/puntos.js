/*
  PUNTOS DE INFORMACIÓN DE LA RECONSTRUCCIÓN 3D
  =============================================
  Coordenadas en metros. Origen: centro de la base. x = este, y = altura,
  z = sur (el norte es z negativo).
  · modo: "fuera" (vista exterior), "dentro" (vista interior) o "ambos"
  · estado: "obras", "completa", "hoy", "ambos" (recién terminada y hoy) o "antes" (en obras y recién terminada)
  · nivel: "Medido", "Estimación", "Documentado" o "Hipótesis"
  · dato (opcional): id del dato de egipto/piramide-datos.js que se enseña debajo
  · lejos (opcional): a cuántos metros se coloca la cámara al elegirlo en la lista
  · foto (opcional): foto real de egipto/galeria-piramide.js (sin extensión)
*/
const A_P = 230.33 / 2;   // mitad del lado de la base de Keops
window.PUNTOS = [
  { n: 1, id: 'piramidion', lejos: 200, titulo: 'El piramidión', pos: [0, 148, 0], modo: 'fuera', estado: 'completa', nivel: 'Hipótesis',
    texto: 'La punta de la pirámide era una piedra en forma de pequeña pirámide. El de Keops no se ha conservado, así que no sabemos de qué material era ni cómo era. Que estuviera recubierto de oro es solo una hipótesis. Los pocos que se conocen de su dinastía son de caliza blanca, sin restos de oro. Por eso aquí se ha dibujado de caliza, como el revestimiento.',
    facil: 'La punta era una pequeña pirámide de piedra. Se ha perdido. No sabemos cómo era.' },

  { n: 2, id: 'revestimiento', titulo: 'Revestimiento de caliza blanca', pos: [64, 66, 18], modo: 'fuera', estado: 'completa', nivel: 'Documentado', dato: 'materiales',
    texto: 'Al terminarse, toda la pirámide estaba cubierta por bloques de caliza fina de Tura, cortados con el ángulo exacto de las caras y pulidos. Las caras eran lisas y brillaban al sol. Casi todo este revestimiento se arrancó siglos después para aprovechar la piedra.',
    facil: 'Por fuera tenía piedras blancas y lisas. Brillaba al sol. Después se llevaron casi todas esas piedras.' },

  { n: 3, id: 'nucleo', foto: 'keops-08', titulo: 'El núcleo escalonado', pos: [62, 66, 18], modo: 'fuera', estado: 'hoy', nivel: 'Medido', dato: 'bloques',
    texto: 'Sin el revestimiento se ve el núcleo: más de 200 hiladas de bloques de caliza local, por eso hoy parece una escalera gigante. La pirámide ha perdido además la punta: mide unos 8 m menos que al terminarse.',
    facil: 'Hoy se ven los bloques de dentro, como una escalera gigante. Ha perdido la punta.' },

  { n: 4, id: 'restos', lejos: 34, foto: 'keops-24', titulo: 'Restos del revestimiento', pos: [0, 3, -118], modo: 'fuera', estado: 'hoy', nivel: 'Medido', dato: 'angulo',
    texto: 'En la base de la cara norte quedan algunos bloques del revestimiento original. Sobre ellos se ha medido el ángulo de las caras y se comprueba lo bien ajustados que estaban.',
    facil: 'Abajo, en la cara norte, quedan algunas piedras blancas del revestimiento.' },

  { n: 5, id: 'base', titulo: 'La base', pos: [117, 2, 62], modo: 'ambos', estado: 'ambos', nivel: 'Medido', dato: 'base',
    texto: 'La base es casi un cuadrado perfecto, de unos 230 m de lado, sobre una plataforma nivelada en la roca. Para trazarla así hacían falta medidas muy precisas y mucha organización.',
    facil: 'La base es un cuadrado casi perfecto de 230 metros de lado.' },

  { n: 6, id: 'orientacion', titulo: 'Orientada al norte', pos: [-152, 2, -152], modo: 'fuera', estado: 'ambos', nivel: 'Medido', dato: 'orientacion',
    texto: 'La flecha del suelo marca el norte. Cada cara mira casi exactamente a un punto cardinal: la entrada está en la cara norte.',
    facil: 'La flecha marca el norte. Cada cara mira a un punto cardinal.' },

  { n: 7, id: 'entrada', lejos: 70, foto: 'keops-27', titulo: 'Entrada original', pos: [7.3, 19, -103], modo: 'ambos', estado: 'ambos', nivel: 'Medido',
    texto: 'La entrada original está en la cara norte, a unos 17 m de altura y un poco desplazada hacia el este. Encima tiene grandes bloques colocados en forma de V. Hoy los visitantes entran por un túnel más bajo, que según la tradición mandó abrir el califa al-Mamún en el siglo IX buscando tesoros. En «Recién terminada» no se ve: se ha dibujado cubierta por el revestimiento.',
    fuentes: ['egiptoprofundo', 'egiptologia'],
    facil: 'La puerta está en la cara norte, a unos 17 metros de altura. Hoy se entra por un túnel que abrieron buscando tesoros, hace unos 1200 años.' },

  { n: 8, id: 'persona', lejos: 16, titulo: 'Una persona a escala', pos: [113, 2.6, -118.6], modo: 'ambos', estado: 'ambos', nivel: 'Medido', dato: 'altura',
    texto: 'Junto a la esquina noreste hay una persona de 1,65 m, vestida como un capataz de la época. Pulsa «Escala humana» para acercarte: la pirámide medía casi 90 veces su altura.',
    facil: 'Aquí hay una persona. La pirámide es casi 90 veces más alta que ella.' },

  { n: 0, id: 'caras', titulo: '¿Ocho caras?', pos: [-60, 40, -A_P + 30], modo: 'fuera', estado: 'completa', nivel: 'Medido', dato: 'caras',
    texto: 'Cada cara está un poco hundida en su centro (unos 95 cm en la base), así que en realidad la pirámide tiene ocho caras. En el modelo está dibujado, pero a esta escala casi no se nota, igual que en la realidad.',
    facil: 'Cada cara está un poco hundida en el centro. Por eso se dice que tiene ocho caras.' },

  // --------- Contexto de Giza ---------
  { n: 17, id: 'reinas', lejos: 150, titulo: 'Pirámides de las reinas', pos: [190, 33, 101], modo: 'fuera', estado: 'ambos', nivel: 'Medido', fuentes: ['lehner1997'],
    texto: 'Al este hay tres pirámides pequeñas, de unos 46-50 m de lado y unos 30 m de altura, para reinas de la familia de Keops. La del sur es la que mejor se conserva.',
    facil: 'Estas tres pirámides pequeñas eran para reinas de la familia de Keops.' },

  { n: 0, id: 'esfinge', lejos: 150, titulo: 'La Gran Esfinge', pos: [329, -28, 433], modo: 'fuera', estado: 'hoy', nivel: 'Documentado',
    texto: 'Un león tumbado con cabeza humana, tallado en la propia roca de la meseta y mirando al este. Mide 73 m de las garras a la cola, 20 m de alto y 19 m de ancho. No hay acuerdo sobre quién la mandó hacer: se atribuye a Kefrén o a Keops, y ninguna inscripción de la época lo aclara; por eso en «Recién terminada» aparece solo como duda. Le falta la nariz, arrancada a propósito en fecha desconocida. La figura es una silueta simplificada, sin los rasgos de la cara; su posición sale de las coordenadas publicadas. Fuente: Wikipedia en inglés, «Great Sphinx of Giza».',
    facil: 'Es un león con cabeza de persona, tallado en la roca. Mide 73 metros de largo. No se sabe seguro qué faraón la mandó hacer.' },
  { n: 0, id: 'esfinge-duda', lejos: 150, titulo: '¿Estaba ya la Esfinge?', pos: [329, -33, 433], modo: 'fuera', estado: 'completa', nivel: 'Hipótesis',
    texto: 'No se sabe. Si la mandó tallar Keops, ya estaría aquí al terminarse la pirámide; si fue su hijo Kefrén, todavía no existía. Los especialistas no se ponen de acuerdo y ninguna inscripción de la época lo aclara. Se muestra para que conozcas la duda, no porque esté demostrado. Además, se dibuja gastada, como está hoy: no hay datos para saber cómo era recién tallada. Fuente: Wikipedia en inglés, «Great Sphinx of Giza».',
    facil: 'No se sabe si la Esfinge ya estaba cuando se terminó la pirámide. Quizá la hizo Keops, o quizá su hijo Kefrén, después.' },
  { n: 18, id: 'posteriores', lejos: 330, titulo: 'Kefrén y Micerino, posteriores', pos: [-331, 156, 343], modo: 'fuera', estado: 'hoy', nivel: 'Documentado', fuentes: ['lehner1997', 'nova'],
    texto: 'Las otras dos grandes pirámides de Giza se construyeron después: la de Kefrén, hijo de Keops, y la de Micerino. Por eso no aparecen en la vista «Recién terminada». Kefrén conserva parte del revestimiento en la punta, y Micerino tenía las hiladas de abajo de granito rojo de Asuán. Posiciones y medidas aproximadas.',
    facil: 'Estas dos pirámides se hicieron más tarde, por eso no salen en la vista «Recién terminada».' },

  { n: 0, id: 'templo', titulo: 'Templo funerario', pos: [A_P + 36, 12, 0], modo: 'fuera', estado: 'ambos', nivel: 'Documentado', fuentes: ['egiptoprofundo', 'egiptologia'],
    texto: 'Junto a la cara este estaba el templo donde se hacía el culto al faraón muerto. Medía unos 52 × 40 m y tenía un patio con pilares de granito. Hoy solo quedan los cimientos y parte del suelo de basalto negro. Los muros y el techo que ves en «Recién terminada» son una hipótesis.',
    facil: 'Aquí estaba el templo para honrar al faraón muerto. Solo queda el suelo de piedra negra.' },

  { n: 0, id: 'culto', titulo: 'Pirámide de culto', pos: [147, 17, 97], modo: 'fuera', estado: 'ambos', nivel: 'Documentado', fuentes: ['egiptologia', 'lehner1997'],
    texto: 'Junto a la esquina sureste había una cuarta pirámide pequeña, de unos 22 m de lado, más pequeña que las de las reinas. Era la pirámide de culto del rey; su función exacta se discute. Hoy solo quedan las primeras hiladas.',
    facil: 'Esta pirámide pequeña era para el culto al rey. Hoy solo quedan los cimientos.' },

  { n: 0, id: 'barca', titulo: 'Las fosas de las barcas', pos: [24, 3, A_P + 17], modo: 'fuera', estado: 'ambos', nivel: 'Documentado', dato: 'barca',
    texto: 'Alrededor de la pirámide se excavaron siete fosas para barcas. Las que tienen forma de barca, en el lado este, se encontraron vacías. Las dos de la cara sur son rectangulares y aparecieron selladas y con barcas de madera desmontadas dentro. Una se volvió a montar (1224 piezas) y hoy está en el Gran Museo Egipcio.',
    facil: 'Aquí se enterraron dos barcas de madera desmontadas. Una se volvió a montar.' },

  { n: 0, id: 'calzada', lejos: 170, titulo: 'La calzada', pos: [520, -14, -93], modo: 'fuera', estado: 'completa', nivel: 'Hipótesis', fuentes: ['lehner2020', 'herodoto'],
    texto: 'Un pasillo elevado, de piedra, unía el templo funerario con el templo del valle, junto al agua. Bajaba el escarpe de la meseta sobre un gran terraplén. Heródoto lo vio 2000 años después y lo admiró casi tanto como la pirámide. Su trazado se conoce solo en parte; los muros y el techo del modelo son una hipótesis, basada en calzadas posteriores.',
    facil: 'Era un camino cubierto, de piedra. Unía el templo de arriba con el templo del valle.' },

  { n: 0, id: 'puerto', lejos: 190, titulo: 'El puerto y la crecida del Nilo', pos: [890, -34, -286], modo: 'fuera', estado: 'antes', nivel: 'Hipótesis', fuentes: ['lehner2020', 'sheisha2022', 'tallet2017'],
    texto: 'Hoy el Nilo pasa a más de 7 km de Giza, pero en tiempos de Keops un brazo del río llegaba mucho más cerca. Lo demuestran los sedimentos y los granos de polen estudiados bajo la ciudad actual. Al pie de la meseta había una dársena, el «lago de Keops» del diario de Merer, a la que llegaban los barcos con la caliza de Tura. La escena es de finales de septiembre, con la crecida: el agua cubre los campos. La forma de la orilla y del templo del valle sigue el modelo de Mark Lehner y es una hipótesis; de ese templo solo se ha encontrado parte del suelo de basalto.',
    facil: 'En tiempos de Keops el río llegaba cerca de la pirámide. Había un puerto. Allí descargaban las piedras de los barcos. En verano y otoño el Nilo crecía y cubría los campos.' },

  { n: 0, id: 'mastabas', lejos: 190, titulo: 'Las mastabas de la corte', pos: [-235, 9, 0], modo: 'fuera', estado: 'ambos', nivel: 'Documentado', fuentes: ['gizaproject', 'lehner1997'],
    texto: 'Al este y al oeste se ordenaron en calles las tumbas de la familia y de los altos cargos del rey. Se llaman mastabas: son construcciones bajas, con las paredes inclinadas, y la cámara funeraria va en un pozo excavado en la roca. Los cementerios se empezaron con Keops y se siguieron usando durante siglos. El número y la forma de las que se dibujan son aproximados. En tiempos de Keops la sala de ofrendas se adosaba a la cara este de la tumba (Wikipedia en inglés, «Mastaba of Kaninisut»): las casetas de adobe que se ven son una hipótesis en tamaño y posición.',
    facil: 'Son las tumbas de la familia y de los ayudantes del rey. Se llaman mastabas.' },

  // --------- En obras (hipótesis) ---------
  { n: 0, id: 'rampa', titulo: 'La rampa', pos: [-18, 14, 225], modo: 'fuera', estado: 'obras', nivel: 'Hipótesis', dato: 'construccion',
    texto: 'Se han encontrado restos de una rampa que iba de la cantera a la cara sur, hecha con cascotes y tierra. Lo que no se sabe es cómo seguía sobre la propia pirámide. Aquí se dibuja una rampa recta, que sirve para las primeras decenas de metros: ahí está la mayor parte de la piedra, porque la pirámide es mucho más ancha abajo.',
    facil: 'Subían las piedras por una rampa. No sabemos cómo era la rampa en la parte más alta.' },

  { n: 0, id: 'trineos', lejos: 42, titulo: 'Los trineos', pos: [-4, -5, 298], modo: 'fuera', estado: 'obras', nivel: 'Hipótesis', fuentes: ['fall2014', 'tallet2021'],
    texto: 'Los bloques se arrastraban sobre trineos de madera tirados con cuerdas. Una pintura de la tumba de Djehutihotep, unos 700 años posterior, muestra a un hombre echando líquido delante de un trineo. Un experimento de 2014 comprobó que la arena un poco mojada reduce el esfuerzo a la mitad. Los trabajadores se organizaban en equipos, como el de Merer. El número de personas de cada equipo del modelo es una hipótesis.',
    facil: 'Arrastraban las piedras en trineos de madera. Mojaban la arena para que resbalaran mejor.' },

  { n: 0, id: 'plataforma', lejos: 190, titulo: 'La obra, hilada a hilada', pos: [0, 34, 0], modo: 'fuera', estado: 'obras', nivel: 'Hipótesis', dato: 'bloques',
    texto: 'La pirámide se levantaba por capas (hiladas), y cada una servía de suelo para colocar la siguiente. En esta vista tiene unos 30 m de altura: parece poco, pero ya contiene la mitad de toda la piedra. No sabemos si el revestimiento se colocaba a la vez que el núcleo; aquí se ha dibujado solo en las primeras hiladas.',
    facil: 'La pirámide se hacía por capas, una encima de otra. Aquí mide 30 metros, pero ya tiene la mitad de las piedras.' },

  // --------- Interior ---------
  { n: 9, id: 'descendente', titulo: 'Pasillo descendente', pos: [7.3, -6, -56], modo: 'dentro', estado: 'ambos', nivel: 'Medido',
    texto: 'Desde la entrada, un pasillo estrecho baja en línea recta con una pendiente de unos 26°. Atraviesa la pirámide y se hunde en la roca hasta unos 30 m bajo la base.',
    facil: 'Es un pasillo estrecho que baja hasta debajo de la pirámide.' },

  { n: 10, id: 'subterranea', foto: 'keops-18', titulo: 'Cámara subterránea', pos: [1, -26, 5.6], modo: 'dentro', estado: 'ambos', nivel: 'Medido',
    texto: 'Sala excavada en la roca, a unos 30 m bajo la base. Está sin terminar: el suelo es irregular. Quizá el plan cambió durante la obra y se decidió poner la cámara funeraria más arriba.',
    facil: 'Es una sala excavada en la roca, debajo de la pirámide. No se terminó.' },

  { n: 11, id: 'ascendente', titulo: 'Pasillo ascendente', pos: [7.3, 14, -59], modo: 'dentro', estado: 'ambos', nivel: 'Medido',
    texto: 'Sale del pasillo descendente y sube con la misma pendiente. Tras el entierro se cerró con grandes bloques de granito, que aún siguen en su sitio.',
    facil: 'Este pasillo sube hacia las cámaras. Se cerró con bloques de granito.' },

  { n: 0, id: 'pozo', titulo: '«El pozo»', pos: [5.3, 4, -38], modo: 'dentro', estado: 'ambos', nivel: 'Medido', fuentes: ['egiptologia', 'lehner1997'],
    texto: 'Conducto estrecho y casi vertical que une el comienzo de la Gran Galería con el pasillo descendente, pasando por una pequeña gruta. Quizá sirvió para que los obreros que cerraron el pasillo ascendente pudieran salir. Su trazado en el modelo es aproximado.',
    facil: 'Es un conducto casi vertical que une la Gran Galería con el pasillo de abajo.' },

  { n: 12, id: 'reina', foto: 'keops-16', titulo: 'Cámara de la Reina', pos: [4.4, 25, 0], modo: 'dentro', estado: 'ambos', nivel: 'Medido',
    texto: 'Sala de caliza con techo a dos aguas, justo en el eje de la pirámide. Su nombre es moderno y engaña: no era la tumba de una reina. Su función no se conoce con seguridad.',
    facil: 'Se llama Cámara de la Reina, pero no era de una reina. No sabemos para qué servía.' },

  { n: 0, id: 'canales', foto: 'keops-09', titulo: 'Los «canales de ventilación»', pos: [3.1, 62, -20], modo: 'dentro', estado: 'ambos', nivel: 'Medido', fuentes: ['egiptoprofundo', 'egiptologia'],
    texto: 'De las paredes norte y sur de la Cámara del Rey y de la Cámara de la Reina salen cuatro conductos muy estrechos (unos 20 cm de lado). Los de la Cámara del Rey llegan al exterior; los de la Reina se cortan dentro de la pirámide. Se les llama «de ventilación», pero su función no se conoce: quizá tenían un sentido religioso, hacia las estrellas. Aquí tienen su grosor real, con un borde azul para poder verlos.',
    facil: 'Son cuatro conductos muy estrechos que salen de las dos cámaras. No sabemos para qué servían.' },

  { n: 13, id: 'galeria', titulo: 'Gran Galería', pos: [7.3, 37, -21], modo: 'dentro', estado: 'ambos', nivel: 'Medido', dato: 'galeria',
    texto: 'Gran pasillo en cuesta, mucho más alto que los demás, con techo de falsa bóveda. Pudo servir para guardar los bloques que cerraron el pasillo ascendente.',
    facil: 'Es un pasillo en cuesta muy alto que sube hacia la cámara del rey.' },

  { n: 14, id: 'rey', foto: 'keops-11', titulo: 'Cámara del Rey', pos: [3.1, 50, 7.6], modo: 'dentro', estado: 'ambos', nivel: 'Medido', dato: 'camara-rey',
    texto: 'Cámara funeraria de granito rojo de Asuán. El sarcófago de granito apareció vacío, sin momia ni ajuar, y desplazado hacia el oeste: la tumba probablemente se saqueó ya en época de los faraones. Encima hay cinco cámaras bajas que reparten el peso. En ellas aparecieron marcas de los obreros con el nombre del rey.',
    facil: 'Es la sala del sarcófago del rey. Es de granito rojo. El sarcófago estaba vacío: lo saquearon hace miles de años.' },

  { n: 15, id: 'vacio', titulo: 'El Gran Vacío (hallazgo de 2017)', pos: [7.3, 52, -20], modo: 'dentro', estado: 'ambos', nivel: 'Hipótesis', dato: 'vacio',
    texto: 'Hueco de al menos 30 m detectado en 2017 con partículas llamadas muones. Su existencia está comprobada, pero su forma, su posición exacta y su función son DESCONOCIDAS. Aquí se dibuja solo como una zona aproximada.',
    facil: 'En 2017 se descubrió un hueco escondido. No sabemos qué forma tiene ni para qué servía.' },

  { n: 16, id: 'corredor', foto: 'keops-27', titulo: 'Corredor de la cara norte (2023)', pos: [7.3, 27, -90], modo: 'dentro', estado: 'ambos', nivel: 'Medido', dato: 'corredor',
    texto: 'Corredor de unos 9 m confirmado en 2023 detrás de los bloques en V que hay sobre la entrada. Se vio con un endoscopio. Su función no se conoce.',
    facil: 'Es un pasillo escondido encima de la entrada. Se encontró en 2023.' },
];

// Numeración seguida en el orden de la lista
window.PUNTOS.forEach((p, i) => { p.n = i + 1; });
