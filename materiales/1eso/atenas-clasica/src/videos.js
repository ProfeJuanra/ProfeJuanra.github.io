/*
  VÍDEOS DE LOS LUGARES DE ATENAS
  ===============================
  Cada vídeo aparece en la ficha de su lugar; el número del modelo y la lista lo señalan con ▶.
  Para añadir otro lugar:
  1. Sube dos archivos a materiales/1eso/atenas-clasica/videos/ con el id del lugar (el de datos.js):
     tholos.mp4 (el vídeo, con los subtítulos ya dentro de la imagen) y tholos.webp (la imagen de portada).
  2. Copia una de las líneas de abajo y cambia el texto.
  · titulo: qué se ve en el vídeo
  · dura: duración aproximada
  · supuesto: lo que es suposición (se añade al aviso de recreación con IA)
  Son recreaciones hechas con Project Genie: la marca «Genie 4» no se tapa ni se recorta y el aviso de IA va siempre debajo.
*/
window.VIDEOS_ATENAS = {
  partenon: { titulo: "De la obra al templo terminado", dura: '43 segundos', supuesto: "La grúa, el reparto de los colores, los sonidos y los rostros son una suposición. El vídeo muestra la Acrópolis de 440 y 432 a. C.; el modelo 3D, la de hacia 400, con templos posteriores." },
  agora: { titulo: "El mercado y el ostracismo", dura: '43 segundos', supuesto: "La cerca, la punta para escribir, los sonidos y los rostros son una suposición." },
  pnyx: { titulo: "La asamblea de los ciudadanos", dura: '43 segundos', supuesto: "La tribuna, los sonidos y los rostros son una suposición. El vídeo muestra la Pnyx de hacia 425 a. C.; el modelo 3D, la de unos veinte años después, ya girada." },
  teatro: { titulo: "El coro y las máscaras", dura: '43 segundos', supuesto: "La forma de las gradas, la caseta, los sonidos y los rostros son una suposición. El modelo 3D dibuja redondo el espacio del coro; el vídeo, rectangular, como proponen muchos estudios recientes." },
  casas: { titulo: "El patio y el telar", dura: '43 segundos', supuesto: "La casa, los sonidos, la ropa y los rostros son una suposición." },
};

// Figura con el vídeo y su aviso. «base» es la ruta a esta carpeta desde la página que la usa.
window.figuraVideoAtenas = function (p, base) {
  const v = window.VIDEOS_ATENAS[p.id]; if (!v) return null;
  const el = (tag, attrs, ...hijos) => { const e = document.createElement(tag); for (const [k, x] of Object.entries(attrs)) e.setAttribute(k, x); e.append(...hijos); return e; };
  const ruta = base + 'videos/' + p.id;
  return el('figure', { class: 'ficha-video' },
    el('video', { controls: '', playsinline: '', preload: 'none', poster: ruta + '.webp', width: '1280', height: '720', 'aria-label': 'Vídeo de ' + p.titulo + ': ' + v.titulo },
      // Los subtítulos van dentro de la imagen: así se ven en todos los navegadores. «?v=» obliga a cargar la versión nueva.
      el('source', { src: ruta + '.mp4?v=2', type: 'video/mp4' })),
    el('figcaption', {}, el('b', {}, v.titulo), ' (' + v.dura + ') ',
      el('span', { class: 'aviso-ia' }, 'Recreación hecha con inteligencia artificial (Project Genie, de Google) a partir de fuentes históricas. ' + v.supuesto)));
};
