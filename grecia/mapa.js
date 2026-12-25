/*
  MAPAS DE LA ANTIGUA GRECIA
  ==========================
  Dibuja en grecia.html los cinco mapas a partir de los textos de etapas.js.
  La etapa se elige en la dirección: grecia.html?mapa=bronce, oscura, arcaica,
  clasica o helenistica. No usa servidores de mapas externos.

  Todo se coloca con unas mismas coordenadas (latitud y longitud), y cada vista es
  un trozo de ese plano sobre una imagen de relieve (img/grecia/mapa/<base>.webp)
  y otra de territorios (img/grecia/mapa/zona-<capa>-<base>.webp).
*/
(function () {
  'use strict';
  const ETAPAS = window.ETAPAS_GRECIA, TIPOS = window.TIPOS_GRECIA, FUENTES = window.FUENTES_GRECIA, COLORES = window.COLORES_GRECIA;
  const NS = 'http://www.w3.org/2000/svg', RUTA = 'img/grecia/mapa/';
  const ESCALA = 100, K = Math.cos(38 * Math.PI / 180);
  const reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const px = (lat, lon) => [lon * ESCALA * K, -lat * ESCALA];
  const cajaDe = ([n, s, o, e]) => { const [x, y] = px(n, o), [x2, y2] = px(s, e); return { x, y, w: x2 - x, h: y2 - y }; };

  // Lo que abarca cada imagen de relieve: [norte, sur, oeste, este]
  const BASES = {
    oriente: [47.5, 21.5, 17.5, 80.5], mediterraneo: [48.2, 29.3, -6.8, 42.6], egeo: [41.7, 34.6, 19.2, 29.8],
    magna: [41.6, 36.2, 11.8, 18.8], centro: [39.15, 36.55, 21.2, 24.5], creta: [36.7, 34.7, 23.3, 26.6],
  };

  const FORMAS = {
    cuadrado: 'M-6 -6H6V6H-6Z',
    circulo: 'M6.5 0A6.5 6.5 0 1 1 -6.5 0A6.5 6.5 0 1 1 6.5 0Z',
    rombo: 'M0 -8L8 0L0 8L-8 0Z',
    torre: 'M-7 7V-7H-3.6V-3.6H-1.7V-7H1.7V-3.6H3.6V-7H7V7Z',
    templo: 'M0 -8.5L8.5 -3V-1H6.5V5H8V7.5H-8V5H-6.5V-1H-8.5V-3Z',
    estrella: 'M0 -9L2.4 -3.3L8.6 -2.8L3.9 1.3L5.3 7.3L0 4.1L-5.3 7.3L-3.9 1.3L-8.6 -2.8L-2.4 -3.3Z',
    aspa: 'M-7 -4L-4 -7L0 -3L4 -7L7 -4L3 0L7 4L4 7L0 3L-4 7L-7 4L-3 0Z',
  };

  const el = (tag, attrs, ...hijos) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
    }
    for (const h of hijos) if (h !== null && h !== undefined) e.append(h);
    return e;
  };
  const svg = (tag, attrs, ...hijos) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    for (const h of hijos) e.append(h);
    return e;
  };
  const icono = (tipo) => svg('svg', { class: 'icono-tipo', viewBox: '-11 -11 22 22', width: '19', height: '19', 'aria-hidden': 'true', focusable: 'false' },
    svg('path', { d: FORMAS[TIPOS[tipo].forma], fill: TIPOS[tipo].color }));
  const $ = (id) => document.getElementById(id);

  // Curva suave que pasa por todos los puntos (Catmull-Rom)
  function curva(pts) {
    const p = pts.map(q => px(q[0], q[1])), n = p.length;
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(n - 1, i + 2)], t = 1 / 7;
      d += `C${(b[0] + (c[0] - a[0]) * t).toFixed(1)} ${(b[1] + (c[1] - a[1]) * t).toFixed(1)} ${(c[0] - (e[0] - b[0]) * t).toFixed(1)} ${(c[1] - (e[1] - b[1]) * t).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  }

  // ---------- Preferencias: lectura fácil ----------
  let facil = false;
  try { facil = localStorage.getItem('grecia-facil') === '1'; } catch (e) { /* sin almacenamiento */ }
  if (/[?&]facil=1/.test(location.search)) facil = true;

  let etapa = null, vista = null, actual = null, vb = null, anim = null;
  let mapa, fijos = [], marcadores = {}, capaMetro, escala, bases = {}, zonas = {}, zonasVisibles = true, turno = 0;

  // ================= Etapa =================
  function abrirEtapa(id) {
    etapa = ETAPAS.find(e => e.id === id) || ETAPAS[0];
    actual = null; vista = null;
    document.title = etapa.titulo + ' · Mapas de la antigua Grecia · Profe JuanRa';
    $('etapa-titulo').textContent = etapa.titulo;
    $('etapa-fechas').textContent = etapa.fechas;
    document.querySelectorAll('#etapas a').forEach(a => a.dataset.etapa === etapa.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    pintarTextos(); montarMapa(); pintarLista(); pintarFuentes();
    const bv = $('mapa-vistas'); bv.textContent = '';
    for (const v of etapa.vistas) {
      const b = el('button', { type: 'button', 'data-vista': v.id, 'aria-pressed': 'false', text: v.nombre });
      b.addEventListener('click', () => verVista(v.id));
      ['pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => pedir(v)));
      bv.append(b);
    }
    verVista(etapa.vistas[0].id, true); pintarFicha();
  }

  function pintarTextos() {
    $('etapa-intro').textContent = facil ? etapa.facil : etapa.intro;
    $('etapa-claves').replaceChildren(...etapa.claves.map(([t, x]) => el('li', {}, el('b', { text: t }), el('span', { text: x }))));
    $('mapa-aprox').replaceChildren(el('b', { text: 'Qué es real y qué es aproximado. ' }), 'El relieve es el actual. ' + etapa.aprox);
  }

  // ================= Mapa =================
  function montarMapa() {
    const caja = $('mapa-grecia'); caja.textContent = '';
    fijos = []; marcadores = {}; bases = {}; zonas = {}; vb = null; cancelAnimationFrame(anim);
    mapa = svg('svg', { class: 'mapa', role: 'group', 'aria-labelledby': 'mapa-titulo', preserveAspectRatio: 'xMidYMid meet' });
    mapa.append(svg('title', { id: 'mapa-titulo' }, `Mapa: ${etapa.titulo} (${etapa.fechas})`));
    // Imágenes: se piden la primera vez que hacen falta
    for (const v of etapa.vistas) if (!bases[v.base]) mapa.append(bases[v.base] = imagen(v.base, 'base'));
    for (const v of etapa.vistas) if (v.zona && !zonas[v.zona + '-' + v.base]) mapa.append(zonas[v.zona + '-' + v.base] = imagen(v.base, 'zona'));
    const capaRutas = svg('g', { class: 'capa-rutas', 'aria-hidden': 'true' }), capaRot = svg('g', { 'aria-hidden': 'true' }), capa = svg('g');
    capaMetro = svg('g', { class: 'capa-metro', 'aria-hidden': 'true' });
    mapa.append(capaRot, capaRutas, capaMetro, capa);
    caja.append(el('div', { class: 'desliza', id: 'desliza' }, mapa));
    const fijo = (nodo, lat, lon, vistas, donde) => { const [x, y] = px(lat, lon); const f = { nodo, x, y, vistas }; fijos.push(f); donde.append(nodo); return f; };

    for (const v of etapa.vistas) {
      for (const [lat, lon, texto, clase, giro] of v.rotulos || [])
        fijo(svg('g', { class: 'rotulo' }, svg('text', { class: 'r-' + clase, transform: giro ? `rotate(${giro})` : '' }, texto)), lat, lon, [v.id], capaRot).rotulo = true;
      for (const r of v.rutas || []) {
        const borde = svg('path', { class: 'ruta-borde', d: curva(r.puntos) }), linea = svg('path', { class: 'ruta ' + r.clase, d: curva(r.puntos) });
        capaRutas.append(svg('g', { 'data-vista': v.id }, borde, linea));
        const L = linea.getTotalLength(), n = r.puntos.length > 12 ? 7 : 1;
        for (let i = 1; i <= n; i++) {
          const s = L * i / n, a = linea.getPointAtLength(Math.max(0, s - L * .012)), b = linea.getPointAtLength(s);
          const g = svg('g', {}, svg('path', { class: 'flecha ' + r.clase, d: 'M5 0L-6 -5.5L-3 0L-6 5.5Z', transform: `rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(1)})` }));
          fijos.push({ nodo: g, x: b.x, y: b.y, vistas: [v.id] }); capaRutas.append(g);
        }
      }
    }
    // Primero los menos importantes, para que los principales queden encima
    for (const l of [...etapa.lugares].sort((a, b) => b.p - a.p)) {
      const t = TIPOS[l.tipo];
      const g = svg('g', { class: 'marcador' + (l.dudoso ? ' dudoso' : ''), role: 'button', tabindex: '0', 'data-id': l.id, 'aria-label': `${l.nombre} (${t.nombre.toLowerCase()})` },
        svg('circle', { class: 'zona-toque', r: 15 }), svg('path', { class: 'forma', d: FORMAS[t.forma], fill: t.color }), svg('text', {}, l.nombre));
      const f = fijo(g, l.lat, l.lon, l.v, capa); f.lugar = l; f.texto = g.querySelector('text');
      g.addEventListener('click', () => seleccionar(l.id, false));
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); seleccionar(l.id, false); } });
      marcadores[l.id] = f;
    }
    const rosa = el('div', { class: 'rosa', 'aria-hidden': 'true' });
    rosa.innerHTML = '<svg viewBox="-20 -30 40 50" width="34" height="42"><path d="M0 -18L6 0L0 -4L-6 0Z" fill="#0d1033"/><path d="M0 18L6 0L0 4L-6 0Z" fill="#fff" stroke="#0d1033" stroke-width="1"/><text x="0" y="-19" text-anchor="middle" font-size="10" font-weight="800" fill="#0d1033">N</text></svg>';
    escala = el('div', { class: 'escala', 'aria-hidden': 'true' }, el('span', { class: 'barra-escala' }), el('span', { class: 'texto-escala' }));
    caja.append(rosa, escala);
    if (window.ResizeObserver) new ResizeObserver(() => { if (vb && mapa.isConnected) { aplicarVB(vb); if (!mapa.classList.contains('moviendo')) { centrar(); colocarNombres(); } } }).observe(caja);
  }
  function imagen(base, clase) {
    const c = cajaDe(BASES[base]);
    return svg('image', { class: clase, x: c.x, y: c.y, width: c.w, height: c.h, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  }
  function pedir(v) {
    const uno = (nodo, archivo) => {
      if (!nodo || nodo.dataset.pedida) return; nodo.dataset.pedida = '1';
      nodo.addEventListener('load', () => nodo.classList.add('lista'), { once: true });
      nodo.setAttribute('href', RUTA + archivo + '.webp');
    };
    uno(bases[v.base], v.base); if (v.zona) uno(zonas[v.zona + '-' + v.base], 'zona-' + v.zona + '-' + v.base);
  }

  function aplicarVB(v) {
    mapa.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
    const cw = mapa.clientWidth || 600, s = v.w / cw, m = s * (cw < 460 ? .82 : 1);   // unidades del mapa por píxel
    for (const f of fijos) f.nodo.setAttribute('transform', `translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) scale(${m.toFixed(5)})`);
    // Escala gráfica: un grado de latitud son unos 111 km
    const pxKm = ESCALA / 111 / s, km = [1000, 500, 200, 100, 50, 20, 10].find(k => k * pxKm <= (innerWidth < 600 ? 80 : 110)) || 10;
    escala.firstChild.style.width = (km * pxKm).toFixed(0) + 'px';
    escala.lastChild.textContent = km + ' km';
  }

  // Coloca los nombres sin que se pisen: prueba cuatro posiciones y, si no cabe,
  // esconde el nombre (el símbolo sigue ahí y el nombre sale al pasar o pulsar).
  function colocarNombres() {
    if (!vb) return;
    const cw = mapa.clientWidth || 600, ch = cw * vb.h / vb.w, s = vb.w / cw, m = cw < 460 ? .82 : 1;
    const visibles = fijos.filter(f => f.lugar && f.vistas.includes(vista.id)).map(f => ({ f, x: (f.x - vb.x) / s, y: (f.y - vb.y) / s }));
    const ocupado = visibles.map(o => ({ x1: o.x - 8 * m, x2: o.x + 8 * m, y1: o.y - 8 * m, y2: o.y + 8 * m, de: o.f }));
    // Tampoco se pisan la rosa de los vientos ni la escala (si el mapa no se desliza)
    const c0 = mapa.getBoundingClientRect(), desliza = $('desliza').scrollWidth > $('desliza').clientWidth + 2;
    if (!desliza) for (const n of [escala, $('mapa-grecia').querySelector('.rosa')]) { const q = n.getBoundingClientRect(); ocupado.push({ x1: q.left - c0.left, x2: q.right - c0.left, y1: q.top - c0.top, y2: q.bottom - c0.top }); }
    const choca = (r, de) => ocupado.some(q => q.de !== de && r.x1 < q.x2 && r.x2 > q.x1 && r.y1 < q.y2 && r.y2 > q.y1);
    visibles.sort((a, b) => (b.f.lugar.id === actual) - (a.f.lugar.id === actual) || a.f.lugar.p - b.f.lugar.p);
    for (const o of visibles) {
      const t = o.f.texto, w = t.getComputedTextLength() * m + 3, h = 13 * m;
      const op = [
        [11, 4.5, 'start', o.x + 10 * m, o.y - h / 2], [-11, 4.5, 'end', o.x - 10 * m - w, o.y - h / 2],
        [0, -11, 'middle', o.x - w / 2, o.y - 10 * m - h], [0, 20, 'middle', o.x - w / 2, o.y + 9 * m],
        [9, -7, 'start', o.x + 8 * m, o.y - 6 * m - h], [9, 16, 'start', o.x + 8 * m, o.y + 5 * m],
        [-9, -7, 'end', o.x - 8 * m - w, o.y - 6 * m - h], [-9, 16, 'end', o.x - 8 * m - w, o.y + 5 * m],
      ].find(p => { const r = { x1: p[3], x2: p[3] + w, y1: p[4], y2: p[4] + h }; return r.x1 > 2 && r.x2 < cw - 2 && r.y1 > 1 && r.y2 < ch - 1 && !choca(r, o.f); });
      const sitio = op || (o.x > cw / 2 ? [-11, 4.5, 'end'] : [11, 4.5, 'start']);
      t.setAttribute('x', sitio[0]); t.setAttribute('y', sitio[1]); t.setAttribute('text-anchor', sitio[2]);
      o.f.nodo.classList.toggle('sin-nombre', !op);
      if (op) ocupado.push({ x1: op[3], x2: op[3] + w, y1: op[4], y2: op[4] + h, de: o.f });
    }
    // Los rótulos de mares y regiones se esconden si tropiezan con un nombre
    for (const f of fijos.filter(x => x.rotulo && x.vistas.includes(vista.id))) {
      f.nodo.classList.remove('tapado');
      const b = f.nodo.getBoundingClientRect(), c = mapa.getBoundingClientRect();
      const r = { x1: b.left - c.left, x2: b.right - c.left, y1: b.top - c.top + 2, y2: b.bottom - c.top - 2 };
      f.nodo.classList.toggle('tapado', r.x1 < 0 || r.x2 > cw || (!/rotate/.test(f.nodo.innerHTML) && choca(r)));
    }
  }

  // En el móvil los mapas anchos se deslizan de lado: se centra lo que interesa
  function centrar() {
    const d = $('desliza'), l = actual && etapa.lugares.find(x => x.id === actual && x.v.includes(vista.id)), sobra = d.scrollWidth - d.clientWidth;
    $('pista-desliza').hidden = sobra < 3; if (sobra < 3) return;
    const x = l ? (px(l.lat, l.lon)[0] - vb.x) / vb.w : (vista.foco || .5);
    d.scrollTo({ left: x * mapa.clientWidth - d.clientWidth / 2, behavior: l && !reducido ? 'smooth' : 'auto' });
  }

  function verVista(id, sinAnimar) {
    vista = etapa.vistas.find(v => v.id === id);
    const caja = $('mapa-grecia'), destino = cajaDe(vista.caja || BASES[vista.base]), mio = ++turno;
    pedir(vista);
    for (const [k, b] of Object.entries(bases)) b.classList.toggle('activa', k === vista.base);
    for (const [k, z] of Object.entries(zonas)) z.classList.toggle('activa', k === vista.zona + '-' + vista.base);
    for (const f of fijos) f.nodo.style.display = f.vistas.includes(id) ? '' : 'none';
    mapa.querySelectorAll('.capa-rutas>[data-vista]').forEach(g => { g.style.display = g.dataset.vista === id ? '' : 'none'; });
    document.querySelectorAll('#mapa-vistas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vista === id)));
    $('mapa-estado').textContent = 'Vista: ' + vista.nombre;
    $('vista-texto').textContent = vista.texto;
    const ar = destino.w / destino.h;
    caja.style.setProperty('--ar', ar.toFixed(4));
    $('mapa-rejilla').classList.toggle('ancha', ar > 1.45);
    pintarLeyenda(); pintarMetro();
    mapa.classList.add('moviendo');
    cancelAnimationFrame(anim);
    const desde = vb || destino, t0 = performance.now(), dur = reducido || sinAnimar || !vb ? 0 : 650;
    const fin = () => { vb = { ...destino }; aplicarVB(vb); mapa.classList.remove('moviendo'); centrar(); colocarNombres(); };
    if (!dur) return fin();
    const paso = (t) => {
      if (mio !== turno) return;
      const k = Math.min(1, Math.max(0, (t - t0) / dur)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const w = Math.exp(Math.log(desde.w) + (Math.log(destino.w) - Math.log(desde.w)) * e), h = w * destino.h / destino.w;
      const cx = desde.x + desde.w / 2 + (destino.x + destino.w / 2 - desde.x - desde.w / 2) * e, cy = desde.y + desde.h / 2 + (destino.y + destino.h / 2 - desde.y - desde.h / 2) * e;
      vb = { x: cx - w / 2, y: cy - h / 2, w, h }; aplicarVB(vb);
      if (k < 1) anim = requestAnimationFrame(paso); else fin();
    };
    anim = requestAnimationFrame(paso);
  }

  function pintarLeyenda() {
    const usados = Object.keys(TIPOS).filter(t => etapa.lugares.some(l => l.tipo === t && l.v.includes(vista.id)));
    $('leyenda-mapa').replaceChildren(...usados.map(t => el('li', {}, icono(t), el('span', { text: TIPOS[t].nombre }))));
    const lz = $('leyenda-zonas'); lz.textContent = '';
    for (const [c, texto] of vista.zonas) {
      const m = el('span', { class: 'muestra', 'aria-hidden': 'true' }); m.style.setProperty('--c', COLORES[c]);
      lz.append(el('li', {}, m, el('span', { text: texto })));
    }
    for (const r of (vista.rutas || []).filter(r => r.nombre)) {
      const s = svg('svg', { viewBox: '0 0 34 12', width: '34', height: '12', 'aria-hidden': 'true' }, svg('path', { class: 'ruta ' + r.clase, d: 'M1 6H26' }), svg('path', { class: 'flecha ' + r.clase, d: 'M33 6L22 1L25 6L22 11Z' }));
      lz.append(el('li', {}, s, el('span', { text: r.nombre })));
    }
    const b = $('boton-zonas'); b.hidden = !vista.zona;
    b.setAttribute('aria-pressed', String(zonasVisibles));
    b.textContent = zonasVisibles ? 'Ocultar los colores' : 'Mostrar los colores';
    $('mapa-grecia').classList.toggle('sin-zonas', !zonasVisibles);
  }

  // Línea que une una colonia con su metrópolis
  function pintarMetro() {
    capaMetro.textContent = '';
    const l = actual && etapa.lugares.find(x => x.id === actual);
    if (!l || !l.metro || !l.v.includes(vista.id)) return;
    for (const m of l.metro) {
      const [la, lo] = window.METROPOLIS_GRECIA[m], [x1, y1] = px(la, lo), [x2, y2] = px(l.lat, l.lon), dx = x2 - x1, dy = y2 - y1;
      const s = dx > 0 ? 1 : -1, d = `M${x1} ${y1}Q${(x1 + x2) / 2 + dy * .18 * s} ${(y1 + y2) / 2 - dx * .18 * s} ${x2} ${y2}`;
      capaMetro.append(svg('path', { class: 'metro-borde', d }), svg('path', { class: 'metro', d }), svg('circle', { class: 'metro-punto', cx: x1, cy: y1, r: vb ? vb.w / (mapa.clientWidth || 600) * 6 : 5 }));
    }
  }

  // ================= Ficha =================
  function fuenteDe(f) {
    const F = FUENTES[f];
    return F ? el('a', { href: F[1], target: '_blank', rel: 'noopener', text: F[0] }) : el('span', { text: f });
  }
  function pintarFicha() {
    const caja = $('ficha-lugar'); caja.textContent = '';
    const l = actual && etapa.lugares.find(x => x.id === actual);
    if (!l) { caja.append(el('p', { class: 'ficha-vacia', text: 'Pulsa un símbolo del mapa, o un nombre de la lista, para leer su ficha.' })); return; }
    const t = TIPOS[l.tipo], tipo = el('p', { class: 'ficha-tipo' }, icono(l.tipo), el('span', { text: t.nombre })); tipo.style.color = t.color;
    caja.append(
      el('div', { class: 'ficha-cabeza' }, tipo, el('h3', { id: 'ficha-titulo', tabindex: '-1', text: l.nombre }), el('p', { class: 'ficha-periodo', text: l.epoca }),
        l.metro ? el('p', { class: 'ficha-metro' }, el('b', { text: l.metro.length > 1 ? 'Fundada por: ' : 'Metrópolis: ' }), l.metro.join(' y ')) : ''),
      el('div', { class: 'ficha-cuerpo' }, el('p', { class: 'ficha-texto', text: facil ? l.facil : l.texto }),
        l.nota && !facil ? el('p', { class: 'ficha-ojo' }, el('b', { text: 'Ojo: ' }), l.nota) : null,
        el('details', { class: 'ficha-fuentes' }, el('summary', { text: 'Fuentes' }), el('ul', {}, ...l.f.map(f => el('li', {}, fuenteDe(f)))))));
  }
  function seleccionar(id, desdeLista) {
    const l = etapa.lugares.find(x => x.id === id); if (!l) return;
    actual = id;
    for (const [k, f] of Object.entries(marcadores)) f.nodo.classList.toggle('activo', k === id);
    marcadores[id].nodo.parentNode.append(marcadores[id].nodo);   // encima de los demás
    document.querySelectorAll('#lista-lugares button').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === id)));
    if (!l.v.includes(vista.id)) verVista(l.v[0]); else { pintarMetro(); centrar(); colocarNombres(); }
    pintarFicha();
    if (!desdeLista) marcadores[id].nodo.focus({ preventScroll: true });
    // Si la ficha queda fuera de la pantalla, se acerca
    const caja = $('ficha-lugar'), r = caja.getBoundingClientRect();
    if (desdeLista) {
      $('mapa-vistas').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
      $('ficha-titulo').focus({ preventScroll: true });
    } else if (r.top > innerHeight * .8 || r.bottom < 80) caja.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' });
  }

  // ================= Lista y fuentes =================
  function pintarLista() {
    const nav = $('lista-lugares'); nav.textContent = '';
    const puestos = new Set();
    for (const v of etapa.vistas) {
      const suyos = etapa.lugares.filter(l => l.v[0] === v.id && !puestos.has(l.id)); if (!suyos.length) continue;
      const ul = el('ul', { 'aria-label': v.nombre });
      for (const l of suyos) {
        puestos.add(l.id);
        const b = el('button', { type: 'button', 'data-id': l.id, 'aria-current': 'false' }, icono(l.tipo), el('span', { class: 'nombre', text: l.nombre }), el('span', { class: 'tipo-txt', text: TIPOS[l.tipo].nombre }));
        b.addEventListener('click', () => seleccionar(l.id, true)); ul.append(el('li', {}, b));
      }
      nav.append(el('div', { class: 'grupo-lista' }, el('h3', { text: v.nombre }), ul));
    }
  }
  $('lista-lugares').addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    const bs = [...$('lista-lugares').querySelectorAll('button')], i = bs.indexOf(document.activeElement); if (i < 0) return;
    ev.preventDefault(); bs[(i + (ev.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
  });
  function pintarFuentes() {
    const claves = new Set(etapa.fClaves); etapa.lugares.forEach(l => l.f.forEach(f => claves.add(f)));
    const modernas = [...claves].filter(f => FUENTES[f]), autores = {};
    for (const f of [...claves].filter(f => !FUENTES[f] && /«/.test(f) || /^Tucídides \d/.test(f))) autores[f.replace(/[ ,]*\d[\d.\-, y]*(\(.*\))?$/, '')] = 1;
    const nombres = Object.keys(autores).filter(a => a !== 'Tucídides' || !autores['Tucídides, «Historia de la guerra del Peloponeso»']).map(a => a === 'Tucídides' ? 'Tucídides, «Historia de la guerra del Peloponeso»' : a);
    $('fuentes-lista').replaceChildren(
      el('li', {}, el('b', { text: 'Autores antiguos (el pasaje exacto está en cada ficha): ' }), [...new Set(nombres)].sort().join('; ') + '.'),
      ...modernas.map(f => el('li', {}, fuenteDe(f))));
  }

  // ================= Controles generales =================
  function aplicarFacil() {
    document.documentElement.classList.toggle('lectura-facil', facil);
    const b = document.querySelector('[data-boton-facil]');
    b.setAttribute('aria-pressed', String(facil)); b.querySelector('.estado').textContent = facil ? 'activada' : 'desactivada';
    if (etapa) { pintarTextos(); pintarFicha(); }
  }
  document.querySelector('[data-boton-facil]').addEventListener('click', () => {
    facil = !facil; try { localStorage.setItem('grecia-facil', facil ? '1' : '0'); } catch (e) { /* nada */ } aplicarFacil();
  });
  $('boton-zonas').addEventListener('click', () => { zonasVisibles = !zonasVisibles; pintarLeyenda(); });

  const deURL = () => new URLSearchParams(location.search).get('mapa');
  for (const e of ETAPAS) {
    const a = el('a', { href: '?mapa=' + e.id, 'data-etapa': e.id }, el('b', { text: e.corto }), el('span', { text: e.fechas }));
    a.addEventListener('click', ev => {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
      ev.preventDefault(); if (etapa.id === e.id) return;
      history.pushState(null, '', '?mapa=' + e.id); abrirEtapa(e.id);
    });
    $('etapas').append(a);
  }
  window.addEventListener('popstate', () => abrirEtapa(deURL()));
  aplicarFacil(); abrirEtapa(deURL());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(colocarNombres);
})();
