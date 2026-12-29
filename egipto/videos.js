/*
  VÍDEOS DE LOS ENCLAVES
  ======================
  Cada vídeo aparece en la ficha de su lugar y el mapa y la lista lo señalan con ▶.
  Para añadir otro lugar:
  1. Sube dos archivos a la carpeta egipto/videos/ con el id del enclave (el de enclaves.js):
     menfis.mp4 (el vídeo, con los subtítulos ya dentro de la imagen) y menfis.webp (la imagen de portada).
  2. Copia una de las líneas de abajo y cambia el texto. Si el id lleva guion, escríbelo entre comillas.
  · titulo: qué se ve en el vídeo
  · dura: duración aproximada
  · supuesto: lo que es suposición (se añade al aviso de recreación con IA)
*/
window.VIDEOS_ENCLAVE = {
  giza:    { titulo: 'Llega la piedra para la pirámide de Keops', dura: '43 s', supuesto: 'Nadie sabe cómo era exactamente el puerto.' },
  saqqara: { titulo: 'La puerta y la pirámide escalonada de Djoser', dura: '43 s', supuesto: 'El suelo, los sonidos y los rostros son una suposición.' },
  amarna:  { titulo: 'El templo de Atón y el taller del escultor', dura: '43 s', supuesto: 'La altura de los muros, los sonidos, la ropa y los rostros son una suposición.' },
  karnak:  { titulo: 'La gran sala de columnas en tiempos de Ramsés II', dura: '47 s', supuesto: 'El reparto de los colores, la ropa y los rostros son una suposición.' },
  tura:    { titulo: 'La piedra blanca, de la cantera al barco', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  'wadi-el-jarf': { titulo: 'El puerto del mar Rojo y sus almacenes', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  meidum:  { titulo: 'Los escalones se rellenan', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  dahshur: { titulo: 'La pirámide Acodada y la Roja', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  luxor:   { titulo: 'El patio del templo y la fiesta de Opet', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  alejandria: { titulo: 'El puerto del Faro y una casa griega', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  asuan:   { titulo: 'La cantera de granito y la primera catarata', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  abidos:  { titulo: 'El templo de Seti I y las ofrendas a Osiris', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  'abu-simbel': { titulo: 'El templo de Ramsés II y su rescate en 1966', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
  'valle-reyes': { titulo: 'La entrada al valle y un pintor en una tumba', dura: '43 s', supuesto: 'Los sonidos, los gestos y los rostros son una suposición.' },
};
