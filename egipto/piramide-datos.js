/*
  DATOS CIENTÍFICOS DE LA GRAN PIRÁMIDE DE KEOPS
  ==============================================
  Este archivo lo usan la página egipto.html (ficha de datos) y la
  reconstrucción 3D (materiales/1eso/gran-piramide/). Si cambias un dato
  aquí, cambia en los dos sitios.

  Cada dato tiene:
  · nivel: "Medido"      → se ha medido sobre la propia pirámide
           "Estimación"  → cálculo o cifra aproximada de los especialistas
           "Documentado" → lo dicen fuentes escritas o arqueológicas
           "Hipótesis"   → explicación probable, pero no comprobada
  · texto:  versión normal
  · facil:  versión de lectura fácil (frases cortas y cifras redondeadas)
  · fuentes: claves de la lista FUENTES (al final del archivo)

  No inventes cifras: si un dato no se puede comprobar, mejor quitarlo.
*/
window.PIRAMIDE = {

  datos: [
    { id: 'faraon', titulo: 'Faraón y dinastía', nivel: 'Documentado',
      valor: 'Keops (Jufu), IV dinastía',
      texto: 'La mandó construir Keops, que los egipcios llamaban Jufu, segundo rey de la IV dinastía. Su nombre aparece en marcas pintadas por los obreros en las cámaras ocultas sobre la Cámara del Rey, y la pirámide se cita como «Horizonte de Jufu» en los papiros de Wadi el-Jarf.',
      facil: 'La mandó hacer el faraón Keops. Los egipcios lo llamaban Jufu. Los obreros pintaron su nombre dentro de la pirámide.',
      fuentes: ['lehner1997', 'tallet2017'] },

    { id: 'fecha', titulo: 'Fecha', nivel: 'Estimación',
      valor: 'Hacia 2589-2566 a. C. (reinado de Keops)',
      texto: 'Se construyó durante el reinado de Keops, hacia 2589-2566 a. C. según la cronología de la Universidad de Oxford. La Enciclopedia Británica sitúa toda la IV dinastía hacia 2575-2465 a. C. Cada cronología adelanta o retrasa las fechas unas décadas: en el Imperio Antiguo no hay fechas exactas.',
      facil: 'Se construyó hace unos 4500 años, hacia el año 2570 antes de Cristo. La fecha exacta no se sabe.',
      fuentes: ['shaw2000', 'kuiper2011'] },

    { id: 'altura', titulo: 'Altura', nivel: 'Estimación',
      valor: '146,6 m al terminarse · unos 138,5 m hoy',
      texto: 'Al terminarse medía unos 146,6 m (280 codos egipcios). Es una estimación, porque la cúspide no se conserva: se calcula a partir de la base y del ángulo de las caras. Hoy mide entre 138,5 y 138,8 m porque ha perdido el piramidión y las hiladas de arriba.',
      facil: 'Medía casi 150 metros, como un edificio de 50 pisos. Hoy mide un poco menos porque ha perdido la punta.',
      fuentes: ['lehner1997', 'petrie1883'] },

    { id: 'base', titulo: 'Lado de la base', nivel: 'Medido',
      valor: '230,3 m de media (440 codos)',
      texto: 'Cada lado de la base mide unos 230,3 m. Medidos uno a uno (norte 230,26 m, sur 230,45 m, este 230,39 m y oeste 230,36 m), entre el más largo y el más corto hay menos de 20 cm. La base está nivelada con un error de unos 2 cm, y las esquinas se apartan del ángulo recto como mucho 3 minutos de arco. Ocupa unas 5,3 hectáreas, como siete campos de fútbol.',
      facil: 'Cada lado mide unos 230 metros. La base es tan grande como siete campos de fútbol. Está casi perfectamente plana.',
      fuentes: ['cole1925', 'lehner1997', 'kuiper2011', 'egiptologia'] },

    { id: 'caras', titulo: '¿Cuatro caras… u ocho?', nivel: 'Medido',
      valor: 'Cada cara está hundida unos 95 cm en el centro',
      texto: 'Las caras no son del todo planas: cada una está ligeramente hundida hacia dentro a lo largo de su eje central, unos 95 cm en la base. Por eso se dice que la pirámide tiene ocho caras, aunque a simple vista casi no se aprecia. No se sabe con seguridad por qué se hizo así.',
      facil: 'Cada cara está un poco hundida en el centro, casi un metro. Por eso se dice que tiene ocho caras. Desde el suelo casi no se nota.',
      fuentes: ['egiptologia'] },

    { id: 'hiladas', titulo: 'Hiladas de piedra', nivel: 'Medido',
      valor: '203 hiladas hoy · unas 210-220 al terminarse',
      texto: 'Hoy se pueden contar 203 hiladas (filas horizontales de bloques). Al terminarse tendría entre 210 y 220, porque ha perdido las de arriba y el piramidión.',
      facil: 'Hoy tiene 203 filas de piedras. Al principio tenía unas 215.',
      fuentes: ['egiptologia'] },

    { id: 'angulo', titulo: 'Ángulo de las caras', nivel: 'Medido',
      valor: '51° 50′ 40″ (unos 52°)',
      texto: 'Las caras se inclinan unos 51° 50′, lo que corresponde a un «seked» de 5 palmos y medio: los egipcios no usaban grados, sino los palmos que se retira la cara por cada codo de altura. Petrie midió unos 51° 52′ sobre las piedras del revestimiento que aún quedan en la base.',
      facil: 'Las caras están muy inclinadas: unos 52 grados.',
      fuentes: ['petrie1883', 'lehner1997'] },

    { id: 'orientacion', titulo: 'Orientación', nivel: 'Medido',
      valor: 'Hacia los puntos cardinales, con un error de 3-4 minutos de arco',
      texto: 'Cada cara mira a un punto cardinal: norte, sur, este y oeste. El error medio es de solo 3 o 4 minutos de arco (menos de una décima de grado), y en ningún lado pasa de unos 5 minutos. Probablemente se orientaron observando las estrellas o el Sol.',
      facil: 'Cada cara mira a un punto cardinal: norte, sur, este y oeste. Casi no tiene error.',
      fuentes: ['petrie1883', 'cole1925', 'nell2014', 'egiptologia'] },

    { id: 'bloques', titulo: 'Bloques y peso', nivel: 'Estimación',
      valor: 'Unos 2,3 millones de bloques · unas 2,5 t de media',
      texto: 'Se calcula que tiene unos 2,3 millones de bloques de piedra, de unas 2,5 toneladas de media, aunque los hay mucho más pequeños y mucho más grandes. En total pesaría entre 5,75 y 6 millones de toneladas, según las fuentes.',
      facil: 'Tiene más de 2 millones de bloques de piedra. Cada uno pesa como dos coches.',
      fuentes: ['lehner1997', 'kuiper2011'] },

    { id: 'materiales', titulo: 'Materiales y procedencia', nivel: 'Documentado',
      valor: 'Caliza de Giza, caliza fina de Tura y granito de Asuán',
      texto: 'El núcleo es de caliza local, sacada de canteras junto a la pirámide. El revestimiento exterior era de caliza blanca y fina de Tura, en la otra orilla del Nilo, que llegaba en barco hasta un puerto al pie de la meseta. La Cámara del Rey es de granito rojo traído en barco desde Asuán, a más de 800 km al sur.',
      facil: 'Por dentro es de piedra de Giza. Por fuera tenía piedra blanca de Tura. La cámara del rey es de granito de Asuán, que llegó en barco por el Nilo.',
      fuentes: ['lehner1997', 'tallet2017', 'lehner2020'] },

    { id: 'duracion', titulo: 'Duración de la obra', nivel: 'Estimación',
      valor: 'Unos 20 años',
      texto: 'Se calcula que la obra duró unos 20 años. Heródoto ya daba esa cifra hacia 450 a. C. Los papiros de Merer, del año 26 o 27 del reinado, muestran que entonces todavía se llevaba caliza de Tura a Giza.',
      facil: 'Tardaron unos 20 años en construirla.',
      fuentes: ['herodoto', 'tallet2017'] },

    { id: 'construccion', titulo: '¿Cómo se construyó?', nivel: 'Hipótesis',
      valor: 'Con rampas, pero no se sabe de qué tipo',
      texto: 'Todavía no hay una respuesta segura y los especialistas no se ponen de acuerdo. Hipótesis 1: una gran rampa de ladrillo, tierra y arena que se iba haciendo más alta y más larga a medida que subía la obra; los bloques se arrastraban sobre trineos, con ayuda de rodillos y palancas. Hipótesis 2: según otros autores, una rampa de tierra tan alta se derrumbaría a partir de unos 15-35 m, así que proponen rampas escalonadas apoyadas en las propias caras, por las que se subían los bloques con trineos, bueyes, palancas y plataformas. Hay algunas pistas: restos de una rampa que iba de la cantera a la cara sur, y una rampa muy empinada (20 % o más), con escaleras y agujeros para postes a los lados, en la cantera de alabastro de Hatnub, usada en época de Keops. Además, un experimento demostró que mojar la arena delante del trineo reduce el esfuerzo a la mitad.',
      facil: 'No se sabe del todo cómo la hicieron. Unos creen que usaron una gran rampa de tierra que crecía con la pirámide. Otros creen que usaron rampas en forma de escalera pegadas a las caras. Subían los bloques en trineos. Si mojaban la arena, el trineo resbalaba mejor.',
      fuentes: ['kuiper2011', 'egiptologia', 'hawass2024', 'hatnub2018', 'fall2014'] },

    { id: 'trabajadores', titulo: 'Mano de obra', nivel: 'Estimación',
      valor: 'Entre unos miles y 20 000-30 000 personas',
      texto: 'Los especialistas calculan que trabajaron desde unos miles de obreros fijos hasta unas 20 000 o 30 000 personas en los momentos de más trabajo, por turnos. Heródoto, 2000 años después, hablaba de 100 000 hombres. Algunos autores la consideran posible si se cuentan todos los campesinos que iban por turnos durante la crecida del Nilo, cuando no había trabajo en el campo.',
      facil: 'Trabajaron miles de personas, por turnos. Muchos eran campesinos que iban cuando el Nilo inundaba los campos.',
      fuentes: ['nova', 'herodoto', 'kuiper2011'] },

    { id: 'camara-rey', titulo: 'Cámara del Rey', nivel: 'Medido',
      valor: 'Unos 10,5 × 5,2 m y 5,8 m de alto',
      texto: 'Es una sala de granito rojo de unos 10,5 por 5,2 m (20 por 10 codos) y 5,8 m de alto. Encima tiene cinco cámaras bajas que reparten el enorme peso de la piedra. Para cubrir esta cámara y la de la Reina se usaron unas 90 vigas de caliza y granito, de entre 30 y 70 toneladas cada una. El sarcófago de granito apareció vacío, sin momia ni ajuar: probablemente la tumba ya se saqueó en época de los faraones.',
      facil: 'Es una sala de granito rojo, del tamaño de un aula. El techo tiene vigas de piedra enormes. Dentro hay un sarcófago vacío: los ladrones se llevaron todo hace miles de años.',
      fuentes: ['petrie1883', 'lehner1997', 'egiptologia', 'egiptoprofundo'] },

    { id: 'galeria', titulo: 'Gran Galería', nivel: 'Medido',
      valor: 'Unos 46,7 m de largo y 8,6 m de alto',
      texto: 'Es un pasillo en cuesta de unos 46,7 m de largo y 8,6 m de alto, con un techo de piedras que sobresalen unas sobre otras (falsa bóveda). Sube hasta la Cámara del Rey.',
      facil: 'Es un pasillo en cuesta muy alto. Sube hasta la cámara del rey.',
      fuentes: ['petrie1883', 'lehner1997'] },

    { id: 'vacio', titulo: 'El «Gran Vacío» (2017)', nivel: 'Medido',
      valor: 'Al menos 30 m de largo, sobre la Gran Galería',
      texto: 'En 2017, el proyecto ScanPyramids detectó con muones, unas partículas que llegan del espacio, un hueco de al menos 30 m de largo sobre la Gran Galería. Se sabe que existe, pero no su forma exacta ni para qué sirvió: puede ser horizontal o inclinado, y uno o varios huecos.',
      facil: 'En 2017 se descubrió un gran hueco escondido. Mide al menos 30 metros. Nadie sabe todavía para qué servía.',
      fuentes: ['morishima2017'] },

    { id: 'corredor', titulo: 'Corredor de la cara norte (2023)', nivel: 'Medido',
      valor: 'Unos 9 m de largo y 2 × 2 m de sección',
      texto: 'En 2023 se confirmó un corredor de unos 9 m de largo y unos 2 m de ancho y de alto, detrás de los grandes bloques en forma de V que hay sobre la entrada original. Se vio por dentro con una cámara diminuta (endoscopio). Su función no se conoce; una hipótesis es que repartía el peso de la piedra.',
      facil: 'En 2023 se encontró un pasillo escondido encima de la entrada. Mide 9 metros. Se vio con una cámara muy pequeña.',
      fuentes: ['procureur2023', 'mta2023'] },

    { id: 'barca', titulo: 'La barca de Keops', nivel: 'Documentado',
      valor: '7 fosas para barcas · una barca de 1224 piezas',
      texto: 'Alrededor de la pirámide hay siete fosas excavadas en la roca para barcas: unas tienen forma de barca y las dos del sur son rectangulares. Esas dos aparecieron intactas y selladas, con barcas de madera desmontadas dentro. Una se reconstruyó pieza a pieza (1224 piezas) y se expuso en un museo junto a la cara sur desde 1982; en 2021 se trasladó al Gran Museo Egipcio. No se sabe para qué servían: quizá eran barcas simbólicas para el viaje del rey en el más allá.',
      facil: 'Junto a la pirámide se enterraron barcas de madera desmontadas. Una tenía 1224 piezas y se volvió a montar. Quizá eran para el viaje del faraón al más allá.',
      fuentes: ['egiptoprofundo', 'egiptologia'] },
  ],

  // Sección «¿Quién la construyó?»
  quien: {
    texto: [
      'Durante siglos se repitió que las pirámides las hicieron esclavos. La arqueología cuenta otra historia.',
      'Al sur de las pirámides se ha excavado un poblado de trabajadores (Heit el-Ghurab), con panaderías, almacenes y largas naves que pudieron servir de dormitorio. Allí aparecen muchos huesos de vaca, oveja y cabra, y restos de pescado: el Estado alimentaba a los obreros. Casi todos los sellos hallados allí son de los reinados de Kefrén y Micerino, así que lo excavado es algo posterior a Keops; el poblado de sus obreros podría estar cerca o debajo.',
      'Desde 1990 se excavan también sus tumbas, al pie de las pirámides. Muchos esqueletos tienen fracturas que se curaron bien, señal de que alguien los atendió. Para Zahi Hawass, que dirigió la excavación, unas tumbas tan cerca del rey indican que no eran esclavos.',
      'Los papiros de Wadi el-Jarf, hallados en 2013, incluyen el diario de Merer, jefe de un equipo de trabajadores. Cuenta cómo llevaban en barco bloques de caliza de Tura hasta Giza por canales del Nilo, y que dependían de Anjaf, un alto funcionario, probablemente hermanastro del rey.',
      'Lo más probable es que trabajaran especialistas fijos junto a campesinos que acudían por turnos, como una obligación con el Estado. No eran esclavos en el sentido actual, pero tampoco trabajadores libres como hoy: muchos estaban obligados a ir.',
    ],
    facil: [
      'Antes se creía que las pirámides las hicieron esclavos. Hoy sabemos que no fue así.',
      'Cerca de las pirámides vivían los trabajadores. Tenían panaderías y comían carne y pescado.',
      'Los enterraban en tumbas cerca de la pirámide. Si se rompían un hueso, alguien los curaba.',
      'Un jefe de obreros llamado Merer escribió un diario. Cuenta cómo llevaban piedras en barco por el Nilo.',
      'Trabajaban por turnos. Muchos eran campesinos que tenían la obligación de ir. No eran esclavos.',
    ],
    fuentes: ['aera', 'hawass', 'tallet2017', 'tallet2021', 'nova'],
  },

  // Fuentes citadas (sección «Para saber más»)
  FUENTES: {
    lehner1997:    { cita: 'Lehner, M. (1997). The Complete Pyramids. Londres: Thames & Hudson.' },
    petrie1883:    { cita: 'Petrie, W. M. F. (1883). The Pyramids and Temples of Gizeh. Londres: Field & Tuer. Copia digital en el Giza Project de la Universidad de Harvard.',
                     url: 'https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/petrie_gizeh.pdf' },
    cole1925:      { cita: 'Cole, J. H. (1925). Determination of the Exact Size and Orientation of the Great Pyramid of Giza. Survey of Egypt, Paper n.º 39. El Cairo.' },
    nell2014:      { cita: 'Nell, E. y Ruggles, C. (2014). «The orientations of the Giza pyramids and associated structures». Journal of Astronomical History and Heritage, 17(3).',
                     url: 'https://arxiv.org/abs/1302.5622' },
    kuiper2011:    { cita: 'Kuiper, K. (ed.) (2011). Ancient Egypt: From Prehistory to the Islamic Conquest. Nueva York: Britannica Educational Publishing (Encyclopædia Britannica) y Rosen Educational Services. ISBN 978-1-61530-210-9. Págs. 40, 42-47 y 153-155.' },
    shaw2000:      { cita: 'Shaw, I. (ed.) (2000). The Oxford History of Ancient Egypt. Oxford: Oxford University Press.' },
    herodoto:      { cita: 'Heródoto, Historia, libro II, 124 (siglo V a. C.).' },
    tallet2017:    { cita: 'Tallet, P. (2017). Les papyrus de la mer Rouge I. Le «journal de Merer». El Cairo: Instituto Francés de Arqueología Oriental (IFAO).' },
    tallet2021:    { cita: 'Tallet, P. y Lehner, M. (2021). The Red Sea Scrolls: How Ancient Papyri Reveal the Secrets of the Pyramids. Londres: Thames & Hudson.' },
    morishima2017: { cita: 'Morishima, K. et al. (2017). «Discovery of a big void in Khufu\'s Pyramid by observation of cosmic-ray muons». Nature, 552, 386-390 (proyecto ScanPyramids).',
                     url: 'https://doi.org/10.1038/nature24647' },
    procureur2023: { cita: 'Procureur, S. et al. (2023). «Precise characterization of a corridor-shaped structure in Khufu\'s Pyramid by observation of cosmic-ray muons». Nature Communications, 14, 1144 (proyecto ScanPyramids).',
                     url: 'https://doi.org/10.1038/s41467-023-36351-0' },
    mta2023:       { cita: 'Ministerio de Turismo y Antigüedades de Egipto: presentación del corredor de la cara norte, 2 de marzo de 2023 (noticia en Archaeology Magazine).',
                     url: 'https://archaeology.org/news/2023/03/02/230303-egypt-pyramid-corridor/' },
    aera:          { cita: 'Ancient Egypt Research Associates (AERA), dirigida por Mark Lehner: excavación de la «Ciudad perdida» de los constructores de pirámides (Heit el-Ghurab).',
                     url: 'https://aeraweb.org/' },
    hawass:        { cita: 'Hawass, Z. «The Pyramid Builders»: el cementerio de los trabajadores de Giza. Copia en el Giza Project de la Universidad de Harvard.',
                     url: 'https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/hawass_pyramid_builders.pdf' },
    nova:          { cita: 'PBS NOVA, «Who Built the Pyramids?», entrevistas a Mark Lehner y Zahi Hawass.',
                     url: 'https://www.pbs.org/wgbh/nova/article/who-built-the-pyramids/' },
    egiptoprofundo: { cita: 'Adrada, J. «La Gran Pirámide de Keops». Egipto Profundo (web divulgativa; textos y fotografías con licencia CC BY-NC-ND 4.0).',
                     url: 'https://egiptoprofundo.org/lugaresarqueologicos/guiza/la-gran-piramide-de-keops/' },
    egiptologia:   { cita: 'Amigos de la Egiptología (2021). «Estudio sobre la pirámide de Keops, la Gran Pirámide», 25 de enero de 2021.',
                     url: 'https://egiptologia.com/estudio-sobre-la-piramide-de-keops-la-gran-piramide/' },
    lehner2020:    { cita: 'Lehner, M. (2020). «Lake Khufu: On the Waterfront at Giza – Modelling Water Transport Infrastructure in Dynasty IV». En M. Bárta y J. Janák (eds.), Profane Landscapes, Sacred Spaces. Sheffield: Equinox, págs. 191-292.',
                     url: 'https://doi.org/10.1558/equinox.29191' },
    sheisha2022:   { cita: 'Sheisha, H. et al. (2022). «Nile waterscapes facilitated the construction of the Giza pyramids during the 3rd millennium BCE». PNAS, 119(37), e2202530119.',
                     url: 'https://doi.org/10.1073/pnas.2202530119' },
    hatnub2018:    { cita: 'Universidad de Liverpool e IFAO (2018). Hallazgo de una rampa de época de Keops en la cantera de alabastro de Hatnub (dirección: Y. Gourdon y R. Enmarch; noticia en Archaeology Magazine).',
                     url: 'https://archaeology.org/news/2018/10/31/181031-egypt-quarry-ramp/' },
    hawass2024:    { cita: 'Hawass, Z. (2024). Artículo en Ahram Online sobre la construcción de la Gran Pirámide y los restos de la rampa junto a la cara sur.',
                     url: 'https://english.ahram.org.eg/News/527731.aspx' },
    fall2014:      { cita: 'Fall, A. et al. (2014). «Sliding Friction on Wet and Dry Sand». Physical Review Letters, 112, 175502 (resumen de la Universidad de Ámsterdam).',
                     url: 'https://iop.uva.nl/content/news/2014/00/prl-egyptian-pyramids.html' },
    gizaproject:   { cita: 'Giza Project, Universidad de Harvard: fotografías, planos y documentos de las excavaciones de Giza.',
                     url: 'https://giza.fas.harvard.edu/' },
  },
};
