/*
  GALERÍA «POR DENTRO Y POR FUERA DE LA PIRÁMIDE»
  Pinta las fotos de galeria-piramide.js en egipto.html y las abre en un visor.
  Teclado: ← → para pasar fotos, Esc para cerrar.
*/
(function () {
  'use strict';
  const G = window.GALERIA_PIRAMIDE;
  if (!G || !G.fotos.length) return;

  document.addEventListener('DOMContentLoaded', () => {
    const { el } = window.EGIPTO;
    const caja = document.getElementById('galeria-piramide');
    const seccion = document.getElementById('galeria');
    if (!caja || !seccion) return;
    seccion.hidden = false;

    const credito = () => el('span', { class: 'gal-credito' },
      el('a', { href: G.creditoUrl, rel: 'noopener', target: '_blank', text: G.credito }), ', ',
      el('a', { href: G.licenciaUrl, rel: 'noopener license', target: '_blank', text: G.licencia }));

    const orden = [];
    for (const [zona, titulo] of [['fuera', 'Por fuera'], ['dentro', 'Por dentro']]) {
      const fotos = G.fotos.filter(f => f.zona === zona);
      if (!fotos.length) continue;
      const ul = el('ul', { class: 'gal-rejilla' });
      for (const f of fotos) {
        const i = orden.push(f) - 1;
        const b = el('button', { type: 'button', class: 'gal-boton', 'aria-label': 'Ampliar: ' + f.pie },
          el('img', { src: G.carpeta + f.foto + '-mini.jpg', alt: f.alt, loading: 'lazy', width: '450', height: '338' }));
        b.addEventListener('click', () => abrir(i, b));
        ul.append(el('li', {}, el('figure', {}, b, el('figcaption', { text: f.pie }))));
      }
      caja.append(el('h3', { class: 'subtitulo', text: titulo }), ul);
    }
    caja.append(el('p', { class: 'nota-pequena' }, credito(),
      '. Las fotos se muestran sin modificar, como exige su licencia. La identificación de algunos lugares es probable, y así se indica.'));

    // Visor
    const img = el('img', { class: 'gal-grande', alt: '' });
    const pie = el('p', { class: 'gal-pie', id: 'gal-pie' });
    const cont = el('p', { class: 'gal-cuenta' });
    const cerrar = el('button', { type: 'button', class: 'gal-cerrar', 'aria-label': 'Cerrar', text: '✕' });
    const ant = el('button', { type: 'button', class: 'gal-flecha ant', 'aria-label': 'Foto anterior', text: '‹' });
    const sig = el('button', { type: 'button', class: 'gal-flecha sig', 'aria-label': 'Foto siguiente', text: '›' });
    const dlg = el('dialog', { class: 'gal-visor', 'aria-label': 'Visor de fotos', 'aria-describedby': 'gal-pie' },
      cerrar, el('div', { class: 'gal-marco' }, ant, img, sig), cont, pie, el('p', { class: 'gal-pie-credito' }, credito()));
    document.body.append(dlg);
    let actual = 0, origen = null;
    function mostrar(i) {
      actual = (i + orden.length) % orden.length;
      const f = orden[actual];
      img.src = G.carpeta + f.foto + '.jpg'; img.alt = f.alt;
      pie.textContent = f.pie;
      cont.textContent = (actual + 1) + ' de ' + orden.length;
    }
    function abrir(i, boton) {
      origen = boton; mostrar(i);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      cerrar.focus();
    }
    function cerrarVisor() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    dlg.addEventListener('close', () => { if (origen) origen.focus(); });
    cerrar.addEventListener('click', cerrarVisor);
    ant.addEventListener('click', () => mostrar(actual - 1));
    sig.addEventListener('click', () => mostrar(actual + 1));
    dlg.addEventListener('click', e => { if (e.target === dlg) cerrarVisor(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') mostrar(actual - 1);
      else if (e.key === 'ArrowRight') mostrar(actual + 1);
    });
  });
})();
