/*
  VÍDEOS DE LOS LUGARES DE ESPARTA
  ===============================
  Cada vídeo aparece en la ficha de su lugar; el número del modelo y la lista lo señalan con ▶.
  Para añadir otro lugar:
  1. Sube dos archivos a materiales/1eso/esparta-clasica/videos/ con el id del lugar (el de datos.js):
     amicleo.mp4 (el vídeo, con los subtítulos ya dentro de la imagen) y amicleo.webp (la imagen de portada).
  2. Copia una de las líneas de abajo y cambia el texto.
  · titulo: qué se ve en el vídeo
  · dura: duración aproximada
  · supuesto: lo que es suposición (se añade al aviso de recreación con IA)
  Son recreaciones hechas con Project Genie: la marca «Genie 4» no se tapa ni se recorta y el aviso de IA va siempre debajo.
*/
window.VIDEOS_ESPARTA = {
  aldeas: { titulo: "Las aldeas y la cena en común", dura: '43 segundos', supuesto: "Las casas, la sala de la cena, los sonidos, la ropa y los rostros son una suposición." },
  ortia: { titulo: "Las ofrendas de plomo y la danza", dura: '43 segundos', supuesto: "El alzado del templo, el lugar de las ofrendas, el baile, los sonidos y los rostros son una suposición." },
  eurotas: { titulo: "Las camas de cañas", dura: '43 segundos', supuesto: "El cobertizo, la forma de llevar el manto, los sonidos y los rostros son una suposición. La escena sigue a Plutarco, que escribió unos cinco siglos después." },
  meneleo: { titulo: "Una ofrenda para Helena", dura: '43 segundos', supuesto: "La rampa, el suelo de arriba, el color de la piedra, el lugar de las ofrendas, los sonidos y los rostros son una suposición. Pudo haber un edificio encima, pero no se sabe cómo era y no se muestra." },
  taigeto: { titulo: "Los ilotas y la cosecha", dura: '43 segundos', supuesto: "El reparto en dos montones, la casa, la ropa, los sonidos y los rostros son una suposición. «La mitad» se refiere a los mesenios del siglo VII a. C.; de este valle no se sabe la cantidad." },
};

// Figura con el vídeo y su aviso. «base» es la ruta a esta carpeta desde la página que la usa.
window.figuraVideoEsparta = function (p, base) {
  const v = window.VIDEOS_ESPARTA[p.id]; if (!v) return null;
  const el = (tag, attrs, ...hijos) => { const e = document.createElement(tag); for (const [k, x] of Object.entries(attrs)) e.setAttribute(k, x); e.append(...hijos); return e; };
  const ruta = base + 'videos/' + p.id;
  return el('figure', { class: 'ficha-video' },
    el('video', { controls: '', playsinline: '', preload: 'none', poster: ruta + '.webp', width: '1280', height: '720', 'aria-label': 'Vídeo de ' + p.titulo + ': ' + v.titulo },
      // Los subtítulos van dentro de la imagen: así se ven en todos los navegadores. «?v=» obliga a cargar la versión nueva.
      el('source', { src: ruta + '.mp4?v=1', type: 'video/mp4' })),
    el('figcaption', {}, el('b', {}, v.titulo), ' (' + v.dura + ') ',
      el('span', { class: 'aviso-ia' }, 'Recreación hecha con inteligencia artificial (Project Genie, de Google) a partir de fuentes históricas. ' + v.supuesto)));
};
