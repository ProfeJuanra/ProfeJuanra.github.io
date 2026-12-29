// Página «Esparta clásica: la ciudad y su gobierno». Los textos están en materiales/1eso/esparta-clasica/src/datos.js.
(function () {
  'use strict';
  const D = window.ESPARTA_DATOS, $ = s => document.querySelector(s), R3D = 'materiales/1eso/esparta-clasica/index.html';
  const el = (tag, attrs, ...hijos) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'text') e.textContent = v; else if (k === 'class') e.className = v; else e.setAttribute(k, v); } for (const h of hijos) if (h != null) e.append(h); return e; };
  let facil = /[?&]facil=1/.test(location.search);
  try { if (!facil) facil = localStorage.getItem('grecia-facil') === '1'; } catch (e) { /* sin almacenamiento */ }
  const NIVEL = { 'Medido': ['📏', 'medido'], 'Documentado': ['📜', 'documentado'], 'Hipótesis': ['?', 'hipotesis'] };
  const enlace = id => R3D + '?punto=' + id + (facil ? '&facil=1' : '');
  const citas = ff => ff.length ? el('p', { class: 'cita-fuentes', text: 'Fuentes: ' + ff.map(k => D.FUENTES[k].cita).join(' · ') }) : null;

  // Foto del lugar hoy o reconstrucción ideal (Wikimedia Commons, licencias libres)
  function foto(p) {
    const fo = D.FOTOS && D.FOTOS[p.id]; if (!fo) return null;
    return el('figure', { class: 'foto-lugar' }, el('img', { src: 'img/grecia/esparta/' + p.id + '-mini.jpg', alt: fo.alt, width: String(fo.w), height: String(fo.h), loading: 'lazy', style: 'max-width:' + Math.round(fo.w * 1.4) + 'px' }),
      el('figcaption', {}, el('b', { text: { hoy: 'Así está hoy. ', reco: 'Reconstrucción ideal. ', objeto: 'Hallazgo. ' }[fo.tipo] }), fo.pie + ' ', el('a', { href: fo.url, target: '_blank', rel: 'noopener', text: fo.autor }), ', ' + fo.licencia + (fo.cambios ? ' (' + fo.cambios + ')' : '') + '.'));
  }
  function pintar() {
    $('#boton-facil').setAttribute('aria-pressed', String(facil)); $('#facil-estado').textContent = facil ? 'activada' : 'desactivada';
    document.documentElement.classList.toggle('lectura-facil', facil);
    $('#enlace-3d').href = R3D + (facil ? '?facil=1' : '');
    // Instituciones
    const ci = $('#instituciones'); ci.textContent = '';
    for (const [k, I] of Object.entries(D.INSTITUCIONES)) {
      const p = D.PUNTOS.find(x => x.inst === k);
      ci.append(el('article', { class: 'tarjeta-inst' },
        el('h3', { text: I.nombre }),
        el('p', { class: 'inst-dato' }, el('b', { text: 'Dónde: ' }), p ? el('a', { href: enlace(p.id), text: I.donde }) : I.donde),
        el('p', { class: 'inst-dato' }, el('b', { text: 'Quiénes: ' }), I.quien),
        el('p', { text: facil ? I.facil : I.texto }), facil ? null : citas(I.fuentes)));
    }
    // Sociedad: los tres grupos
    const cs = $('#sociedad'); cs.textContent = '';
    for (const g of D.SOCIEDAD) cs.append(el('article', { class: 'tarjeta-inst' }, el('h3', { text: g.nombre }), el('p', { text: facil ? g.facil : g.texto }), facil ? null : citas(g.fuentes)));
    const ex = $('#excluidos'); ex.textContent = ''; ex.append(el('h3', { text: D.EXCLUIDOS.titulo }), el('p', { text: facil ? D.EXCLUIDOS.facil : D.EXCLUIDOS.texto }), facil ? null : citas(D.EXCLUIDOS.fuentes));
    // Formas de gobierno
    const og = $('#gobiernos'); og.textContent = '';
    for (const g of D.GOBIERNOS) og.append(el('li', {}, el('span', { class: 'cuando', text: g.cuando }), el('b', { text: g.nombre }), el('p', { text: g.texto }), facil ? null : citas(g.fuentes)));
    // Lugares, por zonas
    const cl = $('#lugares'); cl.textContent = '';
    for (const [z, nombre] of Object.entries(D.ZONAS)) {
      cl.append(el('h3', { class: 'zona-titulo', text: nombre }));
      const ul = el('ul', { class: 'lista-lugares-atenas' });
      for (const p of D.PUNTOS.filter(x => x.zona === z)) {
        ul.append(el('li', {}, el('a', { href: enlace(p.id) }, el('span', { class: 'n', text: String(p.n) }), el('b', { text: p.titulo })), ' ',
          el('span', { class: 'nivel ' + NIVEL[p.nivel][1], text: NIVEL[p.nivel][0] + ' ' + p.nivel }),
          window.VIDEOS_ESPARTA[p.id] ? el('a', { class: 'ver-video', href: enlace(p.id), text: '▶ Ver el vídeo en su ficha' }) : null, foto(p), el('p', { text: facil ? p.facil : p.texto })));
      }
      cl.append(ul);
    }
  }
  $('#boton-facil').addEventListener('click', () => { facil = !facil; try { localStorage.setItem('grecia-facil', facil ? '1' : '0'); } catch (e) { /* nada */ } pintar(); });
  const fl = $('#fuentes-lista');
  for (const f of Object.values(D.FUENTES)) fl.append(el('li', {}, f.url ? el('a', { href: f.url, target: '_blank', rel: 'noopener', text: f.cita }) : f.cita));
  $('#nota-fuentes').textContent = D.NOTA_FUENTES;
  pintar();
})();
