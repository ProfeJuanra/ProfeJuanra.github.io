# Instrucciones para agentes de programación

Web docente «Geografía e Historia con Profe JuanRa» (GitHub Pages desde `main`; HTML, CSS y JavaScript sin compilación).

**Antes de tocar nada, lee entero [`CLAUDE.md`](CLAUDE.md):** explica cómo está organizada la web y cada reconstrucción 3D.
Las reglas que no admiten excepción son estas:

1. **Rigor histórico.** No inventes datos, edificios ni referencias. Cada elemento de una reconstrucción debe corresponder a
   su época y a una fuente citada; lo que se añada para dar realismo se marca como hipótesis en su ficha y en `CREDITOS.md`.
2. **No toques nada de Egipto** (`egipto.html`, `egipto/`, `img/egipto/`) salvo que el profesor lo pida expresamente.
3. **`contenidos.js` lo edita el profesor a mano:** conserva su formato y sus comentarios de ayuda, y nunca lo sustituyas
   por una copia antigua.
4. **Rendimiento.** La web se usa en Chromebooks y móviles: el detalle se gradúa con la calidad (`?calidad=baja`), se usa
   `InstancedMesh` y se comprueba que carga sin errores en calidad alta y baja antes de dar un cambio por bueno.
5. **Privacidad.** El repositorio es público: nada de datos del alumnado ni seguimiento con cookies (solo GoatCounter).
6. **Imágenes ajenas** solo con licencia libre, sin recortar las que no lo permiten y con autor y licencia a la vista.
7. **Textos** en español de España, claros y cercanos; cada ficha tiene también su versión de lectura fácil.

Cómo trabajar: un cambio concreto cada vez, con capturas de antes y después, y sin reescribir archivos enteros.
Propón los cambios para que el profesor los revise antes de publicarlos en `main`.
