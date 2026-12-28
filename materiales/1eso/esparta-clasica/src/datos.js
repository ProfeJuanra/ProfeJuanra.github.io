/*
  ESPARTA CLÁSICA (hacia 450-400 a. C.): LUGARES, INSTITUCIONES Y FUENTES
  =======================================================================
  Lo usan la reconstrucción 3D, su versión de solo texto y la página esparta.html.
  · PUNTOS: lugares del modelo. «lugar» es la clave de la posición (src/escena/edificios.js y src/main.js).
      nivel: "Medido" (medidas publicadas), "Documentado" (lo cuentan los textos o la excavación)
             o "Hipótesis" (lo que se ve es una suposición).
      modelo: qué parte de lo que se ve en el 3D es supuesta.
  · fuentes: claves de FUENTES. Los restos se describen según las memorias de excavación de la British School
    at Athens (Annual of the British School at Athens, vols. 12-16 y 26; texto completo en Internet Archive).
    Las instituciones y la sociedad proceden de artículos de Wikipedia en inglés (consultados el 28 de diciembre
    de 2026), que recogen a Heródoto, Tucídides, Jenofonte, Aristóteles y Plutarco; esas obras no se han
    consultado directamente.
  De la Esparta clásica se conserva muy poco. No inventes cifras ni edificios: si algo no se puede comprobar, mejor quitarlo.
*/
window.ESPARTA_DATOS = {
  FECHA: 'hacia 450-400 a. C.',
  NOTA_MODELO: 'El relieve de la reconstrucción es real. De la Esparta clásica se conserva muy poco: solo se levantan los edificios con restos excavados, y aun así sus alzados son supuestos. El cauce del Eurotas es aproximado y las casas son una hipótesis. No hay muralla porque entonces no existía.',
  NOTA_FUENTES: 'Los restos se describen según las memorias de excavación de la British School at Athens (1906-1910 y 1924-1925). Las instituciones y la sociedad proceden de artículos de Wikipedia en inglés (consultados el 28 de diciembre de 2026), que recogen a los autores antiguos (Heródoto, Tucídides, Jenofonte, Aristóteles, Plutarco); esas obras no se han consultado directamente. Casi todo lo que sabemos de Esparta lo escribieron personas que no eran espartanas, y a menudo siglos después.',

  // Posiciones conocidas por sus coordenadas (latitud, longitud)
  LUGARES: { meneleo: [37.0650, 22.4530], amicleo: [37.0363, 22.4502] },

  ZONAS: { ciudad: 'La ciudad', rio: 'Junto al Eurotas', valle: 'El valle' },

  PUNTOS: [
    // ---------------- La ciudad ----------------
    { id: 'aldeas', n: 1, zona: 'ciudad', lugar: 'aldeas', titulo: 'Una ciudad de aldeas', nivel: 'Documentado', lejos: 420,
      texto: 'Esparta no era una ciudad compacta como Atenas, sino un grupo de aldeas en el valle del Eurotas. El ateniense Tucídides lo advirtió: no estaba «construida de forma continua» ni tenía templos ni edificios espléndidos, de modo que, si quedara desierta, nadie creería por sus restos que había sido tan poderosa. Y así ha sido: de la Esparta clásica se conserva muy poco.',
      facil: 'Esparta no era una gran ciudad. Eran varias aldeas separadas en un valle. No tenía grandes templos. Por eso hoy quedan muy pocos restos.',
      modelo: 'Las casas son una hipótesis: ni su número, ni su forma, ni su colocación proceden de excavaciones.',
      fuentes: ['wpEsparta', 'bsa12'] },
    { id: 'pitana', n: 2, zona: 'ciudad', lugar: 'pitana', titulo: 'Pitana', nivel: 'Hipótesis', lejos: 300,
      texto: 'Una de las aldeas de Esparta. Los excavadores la sitúan al noroeste de la acrópolis porque solo allí aparecieron tejas selladas con su nombre, aunque esas tejas son de época helenística.',
      facil: 'Pitana era una de las aldeas de Esparta. Creemos que estaba al noroeste, porque allí se hallaron tejas con su nombre.',
      modelo: 'Lugar aproximado. Las casas son una hipótesis.',
      fuentes: ['bsa13'] },
    { id: 'limnas', n: 3, zona: 'ciudad', lugar: 'limnas', titulo: 'Limnas', nivel: 'Documentado', lejos: 300,
      texto: 'La aldea del lado del río. Su nombre significa «las lagunas»: según Estrabón, el terreno había sido pantanoso. En ella estaba el santuario de Ártemis Ortia. Junto al río se excavaron también casas griegas «del tipo más sencillo».',
      facil: 'Limnas era la aldea que estaba junto al río. Su nombre significa «las lagunas». Allí estaba el santuario de Ártemis Ortia.',
      modelo: 'Lugar aproximado. Las casas son una hipótesis.',
      fuentes: ['bsa12'] },
    { id: 'acropolis', n: 4, zona: 'ciudad', lugar: 'calcieco', titulo: 'Acrópolis y Atenea Calcieco', nivel: 'Hipótesis', lejos: 220,
      texto: 'La acrópolis de Esparta es una colina baja, sin murallas. En ella estaba el santuario de Atenea «de la casa de bronce» (Calcieco), llamado así por las placas de bronce que lo decoraban. Tucídides es el primero que usa ese nombre; una inscripción anterior a 430 a. C. la llama «protectora de la ciudad». G. Dickins lo excavó en 1907: del edificio antiguo no quedaba «prácticamente nada», salvo parte del muro del recinto.',
      facil: 'La acrópolis de Esparta era una colina baja. Allí había un santuario de la diosa Atenea, decorado con placas de bronce. Hoy casi no queda nada.',
      modelo: 'Solo se sabe que el santuario estaba en la acrópolis. El edificio que se ve es un volumen supuesto, sin medidas reales, y su lugar exacto es aproximado.',
      fuentes: ['bsa13'] },
    { id: 'agora', n: 5, zona: 'ciudad', lugar: 'agora', titulo: 'El Ágora', nivel: 'Documentado', lejos: 300, inst: 'apella',
      texto: 'La plaza pública. No se ha excavado como la de Atenas, pero G. Dickins dedujo su sitio: en el llano al sur de la colina de la acrópolis. Plutarco dice que se «bajaba» al ágora y Pausanias, que el camino del ágora al teatro iba hacia el oeste; además, allí aparecieron reaprovechadas grandes inscripciones de magistrados.',
      facil: 'El Ágora era la plaza pública. No se ha excavado. Sabemos dónde estaba por lo que cuentan los escritores antiguos: en el llano, al sur de la acrópolis.',
      modelo: 'Solo se señala el lugar. No se dibuja ningún edificio porque no se conoce ninguno de esta época.',
      fuentes: ['bsa12'] },
    { id: 'teatro', n: 6, zona: 'ciudad', lugar: 'teatro', titulo: 'El teatro (todavía no existía)', nivel: 'Documentado', lejos: 260,
      texto: 'El gran teatro que hoy se visita en la ladera de la acrópolis no es de época clásica. A. M. Woodward, que lo excavó en 1924-1925, concluyó que tomó su forma definitiva en tiempos de Augusto, sobre un teatro anterior más pequeño. Por eso no aparece en la reconstrucción.',
      facil: 'El teatro que hoy se ve en Esparta es de época romana. En la época clásica todavía no existía así. Por eso no lo dibujamos.',
      modelo: 'Sin edificio: es posterior a la fecha de la reconstrucción.',
      fuentes: ['bsa26'] },
    { id: 'muralla', n: 7, zona: 'ciudad', lugar: 'muralla', titulo: 'Una ciudad sin murallas', nivel: 'Documentado', lejos: 420,
      texto: 'La Esparta clásica no tenía murallas. Las que se han encontrado son muy posteriores: por las tejas selladas, A. J. B. Wace fechó el tramo excavado poco después de 184 a. C., y la muralla anterior, la del tirano Nabis, fue destruida en 188 a. C. El recinto medía unos nueve o diez kilómetros.',
      facil: 'Esparta no tenía murallas en la época clásica. Las murallas se construyeron mucho después.',
      modelo: 'Sin muralla: es posterior a la fecha de la reconstrucción.',
      fuentes: ['bsa13', 'bsa12', 'wpEsparta'] },

    // ---------------- Junto al Eurotas ----------------
    { id: 'ortia', n: 8, zona: 'rio', lugar: 'ortia', titulo: 'Santuario de Ártemis Ortia', nivel: 'Documentado', lejos: 110, inst: 'agoge',
      texto: 'El santuario más excavado de Esparta, en la orilla del Eurotas. El primer templo, de adobe y madera y de unos 4,5 m de ancho, quedó arrasado, probablemente por una riada; entonces se cubrió todo con arena y, a comienzos del siglo VI a. C., se levantaron un templo nuevo de piedra, dórico, y un altar enfrente. Aquí se hallaron muchísimas figurillas de plomo, marfiles y máscaras de barro. Los muchachos ofrecían a la diosa las hoces que ganaban en sus concursos.',
      facil: 'Era el santuario más importante de Esparta. Estaba junto al río. Tenía un templo pequeño y un altar. Los muchachos espartanos celebraban aquí pruebas y concursos.',
      modelo: 'Templo y altar están documentados, pero las medidas del templo no se han podido leer en la memoria de excavación: el tamaño es aproximado y el alzado, supuesto. El lugar se ha puesto junto al cauce, que también es aproximado. El graderío que hoy se ve allí es romano, del siglo III d. C.',
      fuentes: ['bsa16', 'bsa14', 'bsa13', 'wpAgoge'] },
    { id: 'altar', n: 9, zona: 'rio', lugar: 'altar', titulo: 'Gran altar junto al Eurotas', nivel: 'Medido', lejos: 90,
      texto: 'Una gran plataforma de piedra de 23,60 m de largo, 6,60 de ancho y 1,90 de alto, que G. Dickins excavó en 1906 en la orilla del río. La talla cuidada de los sillares, sin mortero, le pareció obra griega. Los excavadores lo llamaron simplemente «el gran altar».',
      facil: 'Era un altar muy grande, de más de 23 metros de largo. Estaba en la orilla del río.',
      modelo: 'Medidas reales. El lugar sobre la orilla es aproximado y la fecha exacta no se conoce.',
      fuentes: ['bsa12'] },
    { id: 'eurotas', n: 10, zona: 'rio', lugar: 'eurotas', titulo: 'El río Eurotas', nivel: 'Documentado', lejos: 420, inst: 'agoge',
      texto: 'El río que recorre el valle de Laconia. Plutarco cuenta que los muchachos espartanos dormían juntos, por grupos, en lechos de cañas que arrancaban con sus propias manos en la orilla.',
      facil: 'El Eurotas es el río de Esparta. Los muchachos cogían cañas de su orilla para hacerse la cama.',
      modelo: 'El cauce se ha deducido del relieve y es aproximado; además, el río ha cambiado de curso desde la Antigüedad.',
      fuentes: ['wpAgoge', 'bsa12', 'relieve'] },

    // ---------------- El valle ----------------
    { id: 'meneleo', n: 11, zona: 'valle', lugar: 'meneleo', titulo: 'Meneleo', nivel: 'Medido', lejos: 110,
      texto: 'Santuario de Menelao y Helena, los reyes de la Esparta de Homero, en lo alto de los cerros de la otra orilla del Eurotas. Es una gran plataforma de 16,60 × 23,80 m, que tuvo al menos 5 m de alto y a la que se subía por una rampa. Los excavadores la fecharon en el siglo V a. C. y pensaron que pudo sustituir a un santuario anterior destruido por el terremoto de 464 a. C. Allí se hallaron ofrendas dedicadas a Helena.',
      facil: 'Era un santuario dedicado al rey Menelao y a la reina Helena. Está en lo alto de un cerro, al otro lado del río. Es una gran plataforma de piedra con una rampa.',
      modelo: 'Medidas de la plataforma, reales. Su orientación y el pequeño edificio de encima son supuestos: los excavadores avisan de que su restitución es solo una sugerencia.',
      fuentes: ['bsa15', 'wpMeneleo'] },
    { id: 'amicleo', n: 12, zona: 'valle', lugar: 'amicleo', titulo: 'Amiclas', nivel: 'Documentado', lejos: 900,
      texto: 'Aldea al sur de Esparta, célebre por el santuario de Apolo: una estatua colosal del dios sobre un «trono» decorado, obra de Baticles de Magnesia. Allí se celebraban cada año las Jacintias, una de las grandes fiestas espartanas.',
      facil: 'Amiclas era una aldea al sur de Esparta. Tenía un santuario del dios Apolo con una estatua enorme. Allí se celebraba una gran fiesta cada año.',
      modelo: 'Solo se señala el lugar, a unos 5 o 6 km de la acrópolis.',
      fuentes: ['wpAmiclas'] },
    { id: 'taigeto', n: 13, zona: 'valle', lugar: 'taigeto', titulo: 'El Taigeto', nivel: 'Documentado', lejos: 4200,
      texto: 'La gran cordillera que cierra el valle por el oeste, con cumbres de más de 2000 m. Al otro lado está Mesenia, la región que Esparta conquistó y cuyos habitantes convirtió en ilotas.',
      facil: 'El Taigeto es la gran montaña que hay al oeste de Esparta. Al otro lado estaba Mesenia, una región conquistada por los espartanos.',
      modelo: 'Relieve real.',
      fuentes: ['wpEsparta', 'wpIlotas', 'relieve'] },
  ],

  // ---------------- Fotografías ----------------
  // «hoy» (cómo está ahora), «reco» (reconstrucción ideal) u «objeto» (un hallazgo del lugar). Wikimedia Commons, licencias libres;
  // la ficha muestra autor y licencia y enlaza con el original. Archivos en img/grecia/esparta/<id>.jpg y <id>-mini.jpg (reducidas).
  FOTOS: {
    teatro: { tipo: 'hoy', pie: 'Ruinas del teatro, de época romana, con la Esparta actual y el Taigeto al fondo.', alt: 'Ruinas del teatro de Esparta con la ciudad actual y el Taigeto', autor: 'ulrichstill', licencia: 'CC BY-SA 2.0 DE', cambios: 'reducida', url: 'https://commons.wikimedia.org/wiki/File:Sparti_in-river-Eurotas-valley_flanked-by-Taygetos-mountains.jpg', w: 330, h: 229 },
    limnas: { tipo: 'objeto', pie: 'Figurilla de plomo de una diosa alada, quizá Ártemis Ortia (siglos VII-VI a. C., 4,4 cm). Se hallaron muchísimas como esta en el santuario.', alt: 'Figurilla de plomo de una diosa alada', autor: 'Metropolitan Museum of Art (donación de A. J. B. Wace)', licencia: 'CC0 1.0', cambios: '', url: 'https://commons.wikimedia.org/wiki/File:Lead_figure_of_a_winged_goddess%2C_possibly_Artemis_Orthia_MET_DP118294.jpg', w: 337, h: 450 },
    ortia: { tipo: 'hoy', pie: 'Restos del templo de Ártemis Ortia.', alt: 'Restos del templo de Ártemis Ortia', autor: 'George E. Koronaios', licencia: 'CC0 1.0', cambios: '', url: 'https://commons.wikimedia.org/wiki/File:The_remains_of_the_Temple_of_Artemis_Orthia_in_Sparta_on_15_May_2019.jpg', w: 330, h: 220 },
    eurotas: { tipo: 'hoy', pie: 'El Eurotas, con sus playas de grava y sus cañaverales.', alt: 'El río Eurotas en la actualidad', autor: 'Aeleftherios', licencia: 'CC BY-SA 3.0', cambios: 'reducida', url: 'https://commons.wikimedia.org/wiki/File:Eurotas.JPG', w: 450, h: 338 },
    meneleo: { tipo: 'hoy', pie: 'El Meneleo, con el Taigeto al fondo.', alt: 'El Meneleo en la actualidad', autor: 'George E. Koronaios', licencia: 'CC BY-SA 4.0', cambios: 'reducida', url: 'https://commons.wikimedia.org/wiki/File:The_Menelaion_%28Sanctuary_of_Menelaus_and_Helen%29_in_Sparta.jpg', w: 450, h: 300 },
    taigeto: { tipo: 'hoy', pie: 'El Taigeto visto desde la Esparta actual.', alt: 'El monte Taigeto visto desde Esparta', autor: 'AlMare', licencia: 'CC BY-SA 2.5', cambios: 'reducida', url: 'https://commons.wikimedia.org/wiki/File:Taygetos_From_Sparti.jpg', w: 330, h: 214 },
  },

  // ---------------- Las instituciones ----------------
  INSTITUCIONES: {
    reyes: { nombre: 'Dos reyes', donde: 'Esparta', quien: 'Uno de la familia de los Agíadas y otro de la de los Euripóntidas, hereditarios.',
      texto: 'Esparta tenía dos reyes a la vez, con el mismo poder, de modo que ninguno podía imponerse al otro. Mandaban el ejército y formaban parte de la Gerusía. Desde las guerras con los persas perdieron poder: ya no decidían la guerra y dos éforos los acompañaban en campaña.',
      facil: 'Esparta tenía dos reyes al mismo tiempo. Mandaban el ejército. Pero no podían decidir solos.', fuentes: ['wpEsparta', 'wpReyes'] },
    gerusia: { nombre: 'Gerusía (consejo de ancianos)', donde: 'Esparta', quien: '28 ancianos de más de 60 años, elegidos de por vida, y los dos reyes.',
      texto: 'Preparaba las propuestas que luego se llevaban a la asamblea y era el tribunal de los delitos más graves: podía condenar a muerte o al destierro, y juzgaba incluso a los reyes. Sus miembros se elegían por aclamación.',
      facil: 'La Gerusía era un consejo de 28 ancianos y los dos reyes. Preparaba las leyes y juzgaba los delitos más graves.', fuentes: ['wpGerusia', 'wpEsparta'] },
    eforos: { nombre: 'Éforos', donde: 'Esparta', quien: 'Cinco magistrados elegidos cada año entre todos los ciudadanos; no podían repetir.',
      texto: 'Los cinco éforos dirigían el día a día: convocaban y presidían la asamblea, administraban justicia y vigilaban a los reyes. Era el único cargo abierto a cualquier ciudadano. Con el tiempo, el poder real pasó a ellos y a la Gerusía.',
      facil: 'Los éforos eran cinco magistrados. Se elegían cada año. Vigilaban a los reyes y dirigían la asamblea.', fuentes: ['wpEforos', 'wpEsparta'] },
    apella: { nombre: 'Asamblea de ciudadanos', donde: 'Esparta (lugar de reunión desconocido)', quien: 'Los ciudadanos espartiatas.',
      texto: 'La asamblea de ciudadanos elegía a los éforos y a los ancianos de la Gerusía y aprobaba o rechazaba lo que esta le proponía. Se votaba a gritos: ganaba quien recibía la aclamación más fuerte, un sistema que a Aristóteles le parecía «infantil».',
      facil: 'En la asamblea se reunían los ciudadanos. Elegían a los éforos y a los ancianos. Votaban gritando: ganaba el grito más fuerte.', fuentes: ['wpEforos', 'wpEsparta', 'wpGerusia'] },
    agoge: { nombre: 'Agogé (la educación)', donde: 'Santuario de Ártemis Ortia y orillas del Eurotas', quien: 'Los hijos de los espartiatas, desde los 7 años.',
      texto: 'Los niños dejaban su casa a los siete años y se educaban en grupo hasta los veintiuno, bajo la autoridad de un magistrado. Iban descalzos y, desde los doce, con un solo manto al año. Según los estudios actuales, se ejercitaban sobre todo en atletismo y danza; lo demás lo cuentan Jenofonte y Plutarco, que no eran espartanos.',
      facil: 'Los niños espartanos dejaban su casa a los 7 años. Vivían y se educaban en grupo. Era una educación muy dura.', fuentes: ['wpAgoge', 'wpEspartiatas'] },
    sisitias: { nombre: 'Sisitias (comidas en común)', donde: 'Esparta', quien: 'Todos los ciudadanos, incluidos los reyes.',
      texto: 'Los ciudadanos comían juntos cada día, en grupos, y cada uno aportaba su parte de cebada, vino, queso e higos. El plato principal era el «caldo negro», de cerdo, sal, vinagre y sangre. Quien no podía pagar su parte dejaba probablemente de ser ciudadano de pleno derecho.',
      facil: 'Los ciudadanos comían todos juntos cada día. Cada uno llevaba su parte de comida. El plato típico era el «caldo negro».', fuentes: ['wpSisitias', 'wpEspartiatas'] },
  },

  // ---------------- La sociedad ----------------
  SOCIEDAD: [
    { nombre: 'Espartiatas', texto: 'Los ciudadanos de pleno derecho, los «iguales». Tenían prohibido dedicarse a oficios o al comercio: vivían de un lote de tierra que trabajaban los ilotas y se dedicaban a la guerra.', facil: 'Eran los ciudadanos. Solo se dedicaban a la guerra. Otros trabajaban sus tierras.', fuentes: ['wpEsparta', 'wpEspartiatas'] },
    { nombre: 'Periecos', texto: 'Los «que viven alrededor». Hombres libres, pero no ciudadanos: vivían en sus propias poblaciones, se ocupaban de la artesanía y el comercio, fabricaban las armas y combatían en el ejército. No decidían la política exterior.', facil: 'Eran hombres libres, pero no ciudadanos. Eran artesanos y comerciantes. También iban a la guerra.', fuentes: ['wpPeriecos'] },
    { nombre: 'Ilotas', texto: 'La mayoría de la población de Laconia y Mesenia, sometida y obligada a trabajar la tierra para los espartiatas. Heródoto habla de siete ilotas por cada espartiata en 479 a. C. Los espartanos los trataban con dureza y temían sus revueltas, como la que estalló tras el terremoto de 464 a. C.', facil: 'Eran la mayoría de la población. No eran libres. Trabajaban la tierra para los espartanos, que los trataban con dureza.', fuentes: ['wpIlotas', 'wpTerremoto'] },
  ],

  EXCLUIDOS: { titulo: '¿Y las mujeres?', texto: 'Las mujeres espartanas no participaban en el gobierno, pero podían poseer y heredar tierras y recibían más educación que las atenienses. Casi todo lo que sabemos de ellas lo escribieron hombres de otras ciudades.', facil: 'Las mujeres espartanas no gobernaban. Pero podían tener tierras y recibían más educación que en Atenas.', fuentes: ['wpMujeres'] },

  // ---------------- La historia de Esparta, en orden cronológico ----------------
  GOBIERNOS: [
    { cuando: 'Siglos VIII-VII a. C.', nombre: 'Las leyes «de Licurgo»', texto: 'Tras un periodo de desórdenes, los espartanos reformaron su ciudad y más tarde atribuyeron esas leyes a un legislador, Licurgo. Hoy muchos historiadores creen que es un personaje legendario, y no hay acuerdo sobre la fecha.', fuentes: ['wpEsparta', 'wpLicurgo'] },
    { cuando: 'Siglo VII a. C.', nombre: 'La primera potencia militar de Grecia', texto: 'Esparta, que ha conquistado la vecina Mesenia, se convierte en la mayor potencia terrestre de Grecia.', fuentes: ['wpEsparta', 'wpIlotas'] },
    { cuando: '480 a. C.', nombre: 'Las Termópilas', texto: 'El rey Leónidas y unos 300 espartiatas, con otros griegos, resisten hasta la muerte al ejército persa de Jerjes.', fuentes: ['wpEsparta'] },
    { cuando: '464 a. C.', nombre: 'Terremoto y revuelta de los ilotas', texto: 'Un terremoto destruye buena parte de Esparta y los ilotas aprovechan para sublevarse.', fuentes: ['wpTerremoto'] },
    { cuando: '431-404 a. C.', nombre: 'Guerra del Peloponeso', texto: 'Esparta y sus aliados se enfrentan a Atenas y acaban venciendo. Durante unos treinta años, Esparta domina Grecia.', fuentes: ['wpEsparta'] },
    { cuando: '371 a. C.', nombre: 'Derrota de Leuctra', texto: 'El ejército de Tebas vence al espartano. Es el final del dominio de Esparta.', fuentes: ['wpEsparta', 'wpLeuctra'] },
    { cuando: 'Siglo II a. C.', nombre: 'Esparta se amuralla', texto: 'Solo entonces, ya sin su antiguo poder, la ciudad se rodea de murallas.', fuentes: ['bsa13'] },
  ],

  FUENTES: (function () {
    const w = (t, extra) => ({ cita: 'Wikipedia en inglés, «' + t + '»' + (extra ? '. ' + extra : ''), url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')) });
    const b = (cita, id) => ({ cita: cita, url: 'https://archive.org/details/annual-of-the-british-school-at-athens_' + id });
    return {
      bsa12: b('Bosanquet, R. C., Dickins, G., Wace, A. J. B. y otros (1906). «Excavations at Sparta, 1906». Annual of the British School at Athens 12 (ciudad, gran altar, topografía)', '1905-1906_12'),
      bsa13: b('Wace, A. J. B., Dickins, G., Dawkins, R. M. y otros (1907). «Excavations at Sparta, 1907». Annual of the British School at Athens 13 (murallas, Atenea Calcieco, Ortia)', '1906-1907_13'),
      bsa14: b('Dawkins, R. M. y otros (1908). «Excavations at Sparta, 1908». Annual of the British School at Athens 14 (Ortia)', '1907-1908_14'),
      bsa15: b('Wace, A. J. B., Thompson, M. S. y Droop, J. P. (1909). «The Menelaion». Annual of the British School at Athens 15', '1908-1909_15'),
      bsa16: b('Dawkins, R. M. (1910). «Artemis Orthia: The History of the Sanctuary». Annual of the British School at Athens 16', '1909-1910_16'),
      bsa26: b('Woodward, A. M. (1925). «Excavations at Sparta, 1924-25: The Theatre». Annual of the British School at Athens 26', '1923-1925_26'),
      wpEsparta: w('Sparta', 'Recoge a Tucídides I, 10'), wpMeneleo: w('Menelaion'), wpAmiclas: w('Amyclae'), wpAgoge: w('Agoge', 'Recoge a Jenofonte y a Plutarco'),
      wpGerusia: w('Gerousia', 'Recoge a Jenofonte, Aristóteles y Plutarco'), wpEforos: w('Ephor'), wpReyes: w('List of kings of Sparta'), wpSisitias: w('Syssitia', 'Recoge a Plutarco y a Ateneo'),
      wpEspartiatas: w('Spartiate'), wpPeriecos: w('Perioeci'), wpIlotas: w('Helots', 'Recoge a Heródoto'), wpMujeres: w('Women in ancient Sparta'), wpLicurgo: w('Lycurgus'),
      wpTerremoto: w('464 BC Sparta earthquake'), wpLeuctra: w('Battle of Leuctra'),
      relieve: { cita: 'Relieve: Terrain Tiles (Mapzen, datos abiertos en AWS), a partir de SRTM y otros modelos de elevaciones', url: 'https://registry.opendata.aws/terrain-tiles/' },
    };
  })(),
};
