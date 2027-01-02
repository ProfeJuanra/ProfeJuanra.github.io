# CLAUDE.md · Web «Geografía e Historia con Profe JuanRa»

Contexto para Claude Code. Léelo antes de tocar nada.

## Qué es
Web docente de Juan Ramón Marcos (Profe JuanRa), profesor de Geografía e Historia
del IES Albalat (Navalmoral de la Mata, Cáceres). Se publica con GitHub Pages desde
la rama `main`, carpeta raíz. HTML, CSS y JavaScript sin frameworks ni compilación:
lo que está en el repositorio es lo que se publica.

Público: alumnado de ESO y Bachillerato y sus familias. Textos en español de España,
claros y cercanos, con rigor histórico.

## Cómo está organizada
- `contenidos.js` — **el único archivo que el profesor edita a mano** para añadir
  materiales. Contiene `WEB` (enlaces generales: YouTube, Instagram, paseo de
  Navalmoral), `RECONSTRUCCIONES`, `MATERIALES`, `PRESENTACIONES`, `GALERIA` y
  `MATERIAS` (unidades por asignatura). Mantén los comentarios de ayuda del
  principio y su formato «copia esta línea y cambia el texto».
- `comun.js` — partes comunes de todas las páginas: menú (`MENU`), pie y pintado de
  unidades, materiales, galería y reconstrucciones a partir de `contenidos.js`.
  Cada página indica dónde está con `<body data-pagina="...">`.
  Las unidades (`[data-unidades]`) muestran cuántos materiales tienen o «Próximamente», llevan un `id` sacado del título
  (`1eso.html#grecia`, también `#u7`), se ordenan por tipo desde seis materiales y tienen buscador desde cinco. `AHORA` (en
  `contenidos.js`) marca la unidad que se está dando: sale abierta con «Estamos aquí» y la portada enlaza a ella. El tipo
  `"3d"` es para las reconstrucciones. Las miniaturas de las fichas llevan `alt=""` a propósito: el título va al lado.
- `evaluacion.js` — criterios de evaluación por asignatura (competencia, criterio,
  acciones, indicadores, actividades, técnicas e instrumentos). **Se genera a partir
  de los documentos Word del profesor**; no se edita a mano: si cambian los Word,
  se vuelve a generar. Normativa: Decreto 110/2022 (ESO) y Decreto 109/2022
  (Bachillerato) de Extremadura.
- `estilo.css` — estilos de toda la web (tipografía Poppins).
- Páginas: `index.html`, `eso.html`, `1eso.html`…`4eso.html`, `bachillerato.html`,
  `historia-mundo-contemporaneo.html`, `historia-espana.html`, `geografia.html`,
  `historia-arte.html`, `reconstrucciones.html`, `404.html`.
- `img/` — cabeceras, tarjetas, `materiales/` (vistas previas), `galeria/`
  (documentos históricos, cada uno con su versión `-mini`) y `navalmoral/`
  (fotografías antiguas del pueblo, también con `-mini`).
- `materiales/1eso/<reconstruccion>/` — reconstrucciones 3D autónomas con three.js
  (copia local en `src/vendor/`): `poblado-valdecanas` y `dolmen-moina-ii`. Cada una
  tiene `index.html`, `texto.html`, `src/` (datos, escena, interfaz) y `assets/`.
- `materiales/navalmoral-1850/` — paseo 3D por Navalmoral hacia 1850 (ver abajo).
- `egipto.html` + `egipto/` — 1.º ESO: mapa del antiguo Egipto (enclaves en `enclaves.js`, geografía y zonas en
  `mapa-geo.js`, dibujo en `mapa.js`) sobre bases de relieve real `img/egipto/mapa/*.webp` (guiones en
  `egipto/mapa-herramientas/`), ficha de datos de la Gran Pirámide (`piramide-datos.js`, con nivel
  Medido/Estimación/Documentado y fuentes), «Reto del escriba» y lectura fácil. Sin GoatCounter.
  Vídeos de los lugares: `egipto/videos.js` (textos) y `egipto/videos/<id>.mp4` (con los subtítulos dentro de la imagen) y `.webp` (portada); los `.vtt` se guardan
  solo como texto y la web no los usa. El sonido son grabaciones reales de ambiente con licencia CC0 (viento, aves, agua y olas).
  Son recreaciones hechas con Project Genie: la marca «Genie 4» no se tapa ni se recorta y el aviso de IA va siempre debajo.
- `grecia.html` + `grecia/` — 1.º ESO: cinco mapas de la antigua Grecia (`?mapa=bronce`, `oscura`, `arcaica`, `clasica`,
  `helenistica`). Textos, lugares, rutas y fuentes en `grecia/etapas.js`; dibujo en `grecia/mapa.js`; estilos propios en
  `grecia/grecia.css` (no comparte nada con Egipto). Imágenes en `img/grecia/mapa/` (relieve y `zona-*` con los territorios;
  guiones en `grecia/mapa-herramientas/`). En la unidad 7 de `contenidos.js` son cinco materiales con tipo `"mapa"` («Mapa»);
  el mapa de Egipto sigue como «Actividad» por decisión del profesor. Los nombres se colocan solos para no pisarse.
- `atenas.html` + `grecia/atenas.js`, `grecia/atenas.css` — 1.º ESO: «Atenas clásica: la ciudad y su gobierno» (instituciones, formas de
  gobierno en orden cronológico y lista de lugares). Todos los textos salen de `materiales/1eso/atenas-clasica/src/datos.js`.
- `materiales/1eso/atenas-clasica/` — reconstrucción 3D de Atenas hacia 400 a. C. (mismo sistema que la Gran Pirámide, espacio de nombres
  `window.ATENAS`). Origen en el Partenón, x al este, z al sur, y sobre el nivel del mar; `V.geo(lat, lon)` pasa coordenadas a metros.
  Relieve real en `assets/relieve.bin` (`herramientas/relieve.py`); la meseta de la Acrópolis y su muro son aproximados (`terreno.js`).
  Edificios en `src/escena/edificios.js` (`templo`, `estoa`, `sala`), cada uno con las medidas publicadas; fichas, instituciones y fuentes en
  `src/datos.js` (nivel Medido / Documentado / Hipótesis y campo `modelo`: qué es supuesto). Cada ficha lleva una foto de Wikimedia Commons (`FOTOS` en `datos.js`, archivos en `img/grecia/atenas/`, con autor y
  licencia visibles; Wikimedia solo sirve miniaturas ya generadas a clientes sin identificar). Materiales en `comun.js`: `matSillar` (con `marmol: true` para el mármol), `V.matTeja` (teja tendida según la
  pendiente; usa la normal de la malla, no derivadas) y `V.matCasa`. Las casas son hipótesis (en alta, las más cercanas llevan zócalo, puerta, vigas y alguna rendija alta por ventana; sin contraventanas, que la fuente no menciona).
  Olivos, matorral y hierba (`vegetacion.js`) solo en calidad alta y fuera del caserío; son hipótesis. No hay muralla,
  esculturas ni personas: no se añaden sin fuente. El Ágora está contrastada con la excavación (ASCSA: Camp 2003, Camp y Dinsmoor 1984, agathe.gr, que
  pide la cookie `lang=en`); el friso dórico pintado (`friso()`) sigue su restauración. La Pnyx (segundo periodo, 404/403 a. C.) sigue su memoria de
  excavación (Hesperia 1932) y la Acrópolis las fichas de YSMA y varios artículos de Hesperia (PDF en abierto en ascsa.edu.gr). Solo quedan
  de Wikipedia en inglés las medidas en planta de algunos templos y las instituciones (ver `CREDITOS.md`).
  Vídeos de cinco lugares (Partenón, Ágora, Pnyx, teatro y casas): textos en `src/videos.js` y archivos en `videos/<id>.mp4` (subtítulos dentro de la imagen; el `.vtt` ya no se usa) y `.webp`; se abren
  desde la ficha del 3D, `texto.html` y `atenas.html` (`figuraVideoAtenas`). Son de Project Genie: la marca «Genie 4» no se tapa y el aviso de IA va siempre debajo.
- `esparta.html` + `grecia/esparta.js` (estilos en `grecia/atenas.css`) y `materiales/1eso/esparta-clasica/` — 1.º ESO: Esparta hacia 450-400 a. C.,
  con el mismo sistema que Atenas (espacio de nombres `window.ESPARTA`, datos en `src/datos.js`, que además lleva `SOCIEDAD`, `NOTA_MODELO` y
  `NOTA_FUENTES`). Se conserva muy poco: solo se levantan el Meneleo, el gran altar, el templo de Ortia y un volumen para Atenea Calcieco; no hay
  muralla ni teatro porque son posteriores. Restos según el *Annual of the British School at Athens* (vols. 12-16 y 26, texto en
  `archive.org/stream/…_djvu.txt`); instituciones según Wikipedia en inglés. El cauce del Eurotas (`RIO` en `terreno.js`) es aproximado; el agua, las playas de grava, los cañaverales y la hierba cercana
  (`vegetacion.js`, solo en calidad alta la hierba) son procedimentales. `FOTOS` admite el tipo `objeto` («Hallazgo»).
  Vídeos de cinco lugares (aldeas, Ortia, Eurotas, Meneleo y Taigeto): textos en `src/videos.js` y archivos en `videos/<id>.mp4` (subtítulos dentro de la imagen) y `.webp`; se abren
  desde la ficha del 3D y `texto.html` (`figuraVideoEsparta`), y `esparta.html` enlaza a la ficha. Son de Project Genie: la marca «Genie 4» no se tapa y el aviso de IA va siempre debajo.
- `mesopotamia.html` — 1.º ESO: pirámide social de Mesopotamia (ilustración IA con logo en `img/mesopotamia/`).
- `materiales/1eso/gran-piramide/` — reconstrucción 3D de la Gran Pirámide (three.js r147 local),
  usa los datos de `egipto/piramide-datos.js` (ver Notas). Fotos propias para comparar en `img/egipto/`.
  Galería «Por dentro y por fuera» (`egipto/galeria-piramide.js`, `egipto/galeria.js`) con fotos
  de Juan Adrada / Egipto Profundo en `img/egipto/adrada/` (CC BY-NC-ND 4.0: sin modificar, con crédito);
  algunas salen también en los paneles del 3D (campo `foto` de `puntos.js`).

## Convenciones
- Las páginas cargan `estilo.css`, `contenidos.js` y `comun.js` con `?v=Date.now()`
  para evitar la caché del navegador. Mantén ese sistema en las páginas nuevas.
- Página nueva: copia la estructura de una existente (`#barra`, `main#contenido`,
  `#pie`, scripts al final, contador GoatCounter) y añádela a `MENU` en `comun.js`.
- Enlaces de Google Classroom o Drive se marcan «Solo alumnos» automáticamente
  (solo los abre el alumnado con cuenta de Educarex).
- Las reconstrucciones distinguen siempre lo comprobado (fuentes, excavaciones),
  lo deducido y lo hipotético. Cita las fuentes; no inventes referencias.
- Imágenes de galería: versión grande + versión `-mini` con el mismo nombre.
- Contador de visitas GoatCounter (sin cookies). No añadir seguimiento con cookies.
- El repositorio es público: no subir datos del alumnado ni nada privado.

## Estilo gráfico de las reconstrucciones 3D (instrucción del profesor)
Siempre que se cree o mejore una reconstrucción, evitar por completo el aspecto geométrico
o low-poly y aplicar estas técnicas procedimentales:
1. **Geometría orgánica (personajes y plantas).** Nada de esferas o conos simples para copas
   o cuerpos. Troncos retorcidos, ramas fractales y extremidades articuladas con
   `CatmullRomCurve3` + `TubeGeometry` de radio variable y transiciones suaves. Hojas
   individuales (cientos) con `InstancedMesh`, rotación aleatoria y vértices deformados con
   ruido Simplex.
2. **Arquitectura con relieve.** Nada de cubos lisos: profundidad real (vanos y marcos
   hundidos, tejas escalonadas, vigas salientes) y bordes algo irregulares desplazando
   vértices con ruido.
3. **Texturas procedimentales en `<canvas>`** en memoria: mapa de color, `roughnessMap` y
   `bumpMap` de piedra, madera, piel, tela, barro… con rugosidad y variación de color.
4. **Iluminación atmosférica:** `PCFSoftShadowMap`, `FogExp2`, luz hemisférica y cielo en
   degradado con iluminación realista.

Cómo aplicarlo sin romper lo demás:
- **El rigor manda sobre el adorno.** Cada elemento debe corresponder a la época y a las
  fuentes: una cabaña calcolítica no lleva ventanas ni tejas; la teja árabe y los marcos sí
  caben en Navalmoral hacia 1850. Lo añadido para dar realismo se marca como hipótesis en la
  capa de evidencia y no puede contradecir lo documentado.
- **Rendimiento:** la web se usa en Chromebooks y móviles. El detalle (hojas, hierba,
  sombras, relieve) se gradúa con la calidad («baja» en móviles) y se usa siempre
  `InstancedMesh`; se mide el tiempo por fotograma antes de subir nada.
- Se pueden combinar con modelos generados con Blender por guion (`herramientas/`) y con
  la luz ambiental cocinada en colores de vértice, como en el poblado de Valdecañas.
- Las texturas fotográficas libres (CC0) ya usadas pueden mantenerse junto a las de canvas.

## Notas
- `materiales/navalmoral-1850/` — paseo 3D «Navalmoral de la Mata hacia 1850»: `index.html`
  (casi todo el código; three.js 0.160 desde jsDelivr), `texturas/` (Poly Haven, CC0; `-r` relieve y
  rugosidad, `-p` versión pequeña para calidad básica) y `CREDITOS.md`. Los vecinos, el ganado y sus objetos van aparte:
  `vida.js` (apartado «ESCENAS»: dónde está cada figura y qué cita de Madoz la justifica), `modelos/*.bin` (mismo formato
  que Valdecañas) y `herramientas/` (guiones; ropa de 1850 en `personas.py`). Siempre son hipótesis. Al cambiar `vida.js`,
  sube el número de `vida.js?v=` en `index.html`. Las figuras se colocan antes de `buildCollision` (`VIDA.preparar`). El agua
  (arroyo, laguna y pilas) usa `aguaMat`: deja ver el fondo de cerca y refleja el cielo de lado (en el arroyo, además, orillas someras más claras y espumillas que bajan con la corriente); la ribera (juncos y cantos) está en
  `buildRibera`. El Ayuntamiento (`buildAyto`) sigue el proyecto de 1772 y la fuente de los Tres Caños una foto del siglo XX; sus sitios y medidas se corrigen tras crear `LM`, sin tocar `DATA`
  (`AGUAS_JUNTAS` pone el pilar y las charcas junto a la fuente; fuentes en `CREDITOS.md`). La luz según la hora está en `setHour` (el día no se apaga hasta después de la puesta; `CANDIL` son las ventanas con luz). El campo
  es un parcelario inventado (`parcelas()`, `CULTIVO`: mies, rastrojo, barbecho, garbanzal, viña y olivar) con los cultivos que cita Madoz;
  `cultivoEn(x,z)` dice qué hay en cada punto y de ahí salen las mieses (en `detalleCercano`) y las cepas (`buildVinas`). Las tejas, la hierba, los
  guijarros y los árboles completos solo existen alrededor de quien pasea (`detalleCercano`,
  `ORG.cerca`). **No añadir llamadas a `R()`** antes de `buildTown`: cambiaría el pueblo entero;
  para detalles nuevos, usar otro generador (`mulberry(...)`, `hash`).
- `materiales/1eso/poblado-valdecanas/` — las personas, los animales y los objetos son mallas propias
  (`assets/modelos/*.bin`, guiones en `herramientas/modelos/`, ver `LEEME.md`), que lee `src/escena/modelos.js`
  (`V.pieza`, `V.copias`, `V.persona`). El suelo es `V.materialSuelo`; la hierba y los árboles se reparten alrededor
  de la cámara (`hierba.js`, `arboles.js`). La sombra de contacto (`imagen.js`) solo existe en calidad alta. Si el
  equipo va lento, `main.js` baja la nitidez por pasos (`ctx.alivio`). La ubicación exacta del yacimiento no se da.
- `materiales/1eso/dolmen-moina-ii/` — mismo sistema que Valdecañas (`modelos.js`, `hierba.js`, `arboles.js`, `luz.js`, `imagen.js`).
  Las losas son `V.losa`/`V.laja` y las piedras sueltas `V.piedras`, con `V.matGranito` y `V.matCascajo` (`src/escena/piedra.js`).
  Lo que está dentro del dolmen usa la variante `'tipo*'` o esos materiales: recibe la penumbra y se corta en «Ver por dentro»;
  lo de fuera lleva `sinCorte`. Las personas de cada momento están en `vida.js` (siempre hipótesis; en «Hoy» no hay nadie).
  Al cambiar algo, sube `VERSION` en `index.html`. La ubicación exacta tampoco se da.
- `materiales/1eso/gran-piramide/` — mismo sistema que Valdecañas y el dolmen, espacio de nombres `window.KEOPS` (`V`).
  Origen en el centro de la base (x al este, z al sur, y sobre la base). Tres momentos: «En obras», «Recién terminada» y
  «Hoy»; relieve real en `assets/relieve.bin`. La Esfinge (`assets/modelos/esfinge.bin`, silueta simplificada con sus tres medidas publicadas) sale en «Hoy» y, como duda (ficha de nivel «Hipótesis»), en «Recién terminada», porque su autoría se discute. En `imagen.js` (aquí, en el dolmen y en Valdecañas) el ajuste de tono se hace **una sola vez**, al final.
  Los puntos de `src/puntos.js` llevan nivel, fuentes y `estado`. Las imágenes `img/egipto/piramide-*-reco` se sacan del
  modelo con la cámara que se indica en `herramientas/LEEME.md`: si cambia el aspecto, hay que volver a sacarlas.
- Los commits recientes se hicieron subiendo archivos desde la web de GitHub
  («Add files via upload»).
- Claude Code sube los cambios **directamente a `main`**, sin ramas de trabajo ni
  pull requests (decisión del profesor). Antes de subir, `git fetch origin main` e
  integrar lo que haya subido él desde la web. Claude no puede borrar ramas en
  GitHub, así que no conviene crearlas.
- El profesor guarda en su ordenador una carpeta con las cosas de la web, y **puede
  estar desfasada** respecto a GitHub (en noviembre de 2026 le faltaban, entre otras
  cosas, `egipto.html`, `egipto/`, `materiales/1eso/gran-piramide/`,
  `materiales/navalmoral-1850/` y el `contenidos.js` actual). Si trabajas en esa
  carpeta, sincronízala primero con `origin/main` sin borrar sus archivos propios que
  no estén en la web (Word, borradores…). Nunca subas desde ella un archivo antiguo
  que sobrescriba uno más reciente de GitHub, sobre todo `contenidos.js`.
