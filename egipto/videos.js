/*
  VÍDEOS DE LOS ENCLAVES
  ======================
  Cada vídeo aparece en la ficha de su lugar y el mapa y la lista lo señalan con ▶.
  Para añadir otro lugar:
  1. Sube tres archivos a la carpeta egipto/videos/ con el id del enclave (el de enclaves.js):
     abidos.mp4 (el vídeo), abidos.vtt (los subtítulos) y abidos.webp (la imagen de portada).
  2. Copia una de las líneas de abajo y cambia el texto.
  · titulo: qué se ve en el vídeo
  · dura: duración aproximada
  · supuesto: lo que es suposición (se añade al aviso de recreación con IA)
*/
window.VIDEOS_ENCLAVE = {
  giza:    { titulo: 'Llega la piedra para la pirámide de Keops', dura: '43 s', supuesto: 'Nadie sabe cómo era exactamente el puerto.' },
  saqqara: { titulo: 'La puerta y la pirámide escalonada de Djoser', dura: '43 s', supuesto: 'El suelo, los sonidos y los rostros son una suposición.' },
  amarna:  { titulo: 'El templo de Atón y el taller del escultor', dura: '43 s', supuesto: 'La altura de los muros, los sonidos, la ropa y los rostros son una suposición.' },
  karnak:  { titulo: 'La gran sala de columnas en tiempos de Ramsés II', dura: '47 s', supuesto: 'El reparto de los colores, la ropa y los rostros son una suposición.' },
};
