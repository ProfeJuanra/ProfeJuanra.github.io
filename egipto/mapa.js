/*
  MAPA INTERACTIVO DEL ANTIGUO EGIPTO
  ===================================
  Dibuja un mapa SVG propio (sin servidores de mapas externos) a partir de
  GEO_EGIPTO y ENCLAVES, sobre una base de relieve real (img/egipto/mapa/).
  Tiene cuatro vistas: todo Egipto, el delta, zona de Menfis y zona de Tebas. Debajo crea una lista de enclaves que se maneja con teclado.
*/
(function () {
  'use strict';
  const { el } = window.EGIPTO;
  const G = window.GEO_EGIPTO, M = G.marco;
  const NS = 'http://www.w3.org/2000/svg';
  const K = Math.cos(26.5 * Math.PI / 180);           // corrección de la longitud a esta latitud
  const ESCALA = 100;                                  // unidades del mapa por grado
  const ANCHO = (M.lonE - M.lonO) * ESCALA * K;
  const ALTO = (M.latN - M.latS) * ESCALA;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const px = (lat, lon) => [(lon - M.lonO) * ESCALA * K, (M.latN - lat) * ESCALA];
  const ruta = (pts, cerrar) => pts.map((p, i) => (i ? 'L' : 'M') + px(p[0], p[1]).map(n => n.toFixed(1)).join(' ')).join('') + (cerrar ? 'Z' : '');
  const svg = (tag, attrs, ...hijos) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    for (const h of hijos) e.append(h);
    return e;
  };

  // Formas de los marcadores (no dependen solo del color)
  const FORMAS = {
    cuadrado: 'M-6 -6H6V6H-6Z',
    triangulo: 'M0 -8L7.5 6H-7.5Z',
    circulo: 'M7 0A7 7 0 1 1 -7 0A7 7 0 1 1 7 0Z',
    rombo: 'M0 -8L8 0L0 8L-8 0Z',
  };
  window.EGIPTO.iconoTipo = function (tipo) {
    const forma = window.TIPOS_ENCLAVE[tipo].forma;
    return svg('svg', { class: 'icono-tipo t-' + tipo, viewBox: '-10 -10 20 20', width: '18', height: '18', 'aria-hidden': 'true', focusable: 'false' },
      svg('path', { d: FORMAS[forma] }));
  };

  // Rectángulos de las vistas (en unidades del mapa)
  function cajaZona(z) {
    const [x1, y1] = px(z.latN, z.lonO), [x2, y2] = px(z.latS, z.lonE);
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  const VISTAS = {
    todo: { x: 0, y: 0, w: ANCHO, h: ALTO },
    delta: cajaZona(G.zonas.delta),
    menfis: cajaZona(G.zonas.menfis),
    tebas: cajaZona(G.zonas.tebas),
  };

  const VIDEOS = window.VIDEOS_ENCLAVE || {};

  function iniciar() {
    const caja = document.getElementById('mapa-egipto');
    if (!caja) return;
    const fichaCaja = document.getElementById('ficha-enclave');
    const lista = document.getElementById('lista-enclaves');
    const botonesVista = document.querySelectorAll('[data-vista]');

    // ---------- Fondo del mapa ----------
    const mapa = svg('svg', { viewBox: `0 0 ${ANCHO.toFixed(0)} ${ALTO.toFixed(0)}`, role: 'group',
      'aria-labelledby': 'mapa-titulo', class: 'mapa', preserveAspectRatio: 'xMidYMid meet' });
    mapa.append(svg('title', { id: 'mapa-titulo' }, 'Mapa del antiguo Egipto: el relieve, el Nilo, el delta, las cataratas y los principales enclaves'));
    // Esquema de reserva: solo se ve si no se carga la imagen del relieve
    mapa.append(svg('rect', { class: 'tierra', x: 0, y: 0, width: ANCHO, height: ALTO }));
    mapa.append(svg('path', { class: 'mar', d: ruta(G.mediterraneo, true) }));
    mapa.append(svg('path', { class: 'mar', d: ruta(G.marRojo, true) }));
    // Oasis
    for (const o of G.oasis) {
      const [ox, oy] = px(o.pos[0], o.pos[1]);
      mapa.append(svg('ellipse', { class: 'fertil', cx: ox, cy: oy, rx: o.rx * ESCALA * K, ry: o.ry * ESCALA }));
    }
    const [fx, fy] = px(G.fayum.centro[0], G.fayum.centro[1]);
    mapa.append(svg('ellipse', { class: 'fertil', cx: fx, cy: fy, rx: G.fayum.radio * ESCALA * K, ry: G.fayum.radio * ESCALA * 0.8 }));
    const [lx, ly] = px(G.fayum.lago[0], G.fayum.lago[1]);
    mapa.append(svg('ellipse', { class: 'lago', cx: lx, cy: ly, rx: 9, ry: 3.5 }));
    mapa.append(svg('path', { class: 'fertil', d: ruta(G.delta, true) }));
    mapa.append(svg('path', { class: 'valle', d: ruta(G.nilo) }));
    // Base con relieve real. Las de las zonas se piden la primera vez que se amplían.
    const base = (id) => { const v = VISTAS[id]; return svg('image', { x: v.x, y: v.y, width: v.w, height: v.h, preserveAspectRatio: 'none', 'aria-hidden': 'true', class: 'base base-' + id }); };
    const bases = {};
    for (const id of Object.keys(VISTAS)) mapa.append(bases[id] = base(id));
    const pedirBase = (id) => {
      const b = bases[id]; if (b.dataset.pedida) return; b.dataset.pedida = '1';
      b.addEventListener('load', () => b.classList.add('lista'), { once: true }); b.setAttribute('href', 'img/egipto/mapa/' + id + '.webp');
    };
    pedirBase('todo');
    // El río y sus brazos (al ampliar Menfis y Tebas se ve el cauce real de la imagen)
    const rios = svg('g', { class: 'rios' },
      ...G.brazosAntiguos.map(b => svg('path', { class: 'nilo antiguo', d: ruta(b.puntos) })),
      svg('path', { class: 'nilo-borde', d: ruta(G.nilo) }), ...G.brazos.map(b => svg('path', { class: 'nilo-borde brazo', d: ruta(b) })),
      svg('path', { class: 'nilo', d: ruta(G.nilo) }), ...G.brazos.map(b => svg('path', { class: 'nilo brazo', d: ruta(b) })));
    mapa.append(rios, svg('path', { class: 'frontera', d: ruta(G.frontera) }));

    // Capa de elementos que mantienen su tamaño al ampliar
    const capa = svg('g', { class: 'capa-fija' });
    mapa.append(capa);
    const fijos = [];   // { nodo, x, y, vista }
    const fijo = (nodo, lat, lon, vista) => { const [x, y] = px(lat, lon); fijos.push({ nodo, x, y, vistas: [].concat(vista) }); capa.append(nodo); return nodo; };

    // Rótulos geográficos: mantienen su tamaño en pantalla
    const rotulo = (texto, clase, giro) => svg('g', { class: 'rotulo', 'aria-hidden': 'true' }, svg('text', { class: 'r-' + clase, transform: giro ? `rotate(${giro})` : '' }, texto));
    for (const [lat, lon, texto, clase, giro] of G.rotulos) fijo(rotulo(texto, clase, giro), lat, lon, 'todo');
    for (const o of G.oasis) fijo(rotulo(o.nombre, 'oasis', 0), o.pos[0] - o.ry - 0.14, o.lonRotulo || o.pos[1], 'todo');
    for (const b of G.brazosAntiguos) fijo(rotulo(b.nombre, 'antiguo', b.rotulo[2]), b.rotulo[0], b.rotulo[1], 'delta');
    const LADO = { d: [8, 4, 'start'], i: [-8, 4, 'end'], ar: [0, -9, 'middle'], ab: [0, 16, 'middle'] };
    for (const [nombre, lat, lon, lado] of G.ciudadesDelta) {
      const p = LADO[lado]; fijo(svg('g', { class: 'ciudad-menor', 'aria-hidden': 'true' }, svg('circle', { r: 3.2 }), svg('text', { x: p[0], y: p[1], 'text-anchor': p[2] }, nombre)), lat, lon, 'delta');
    }

    // Cataratas: marcas de rocas
    for (const c of G.cataratas) {
      const g = svg('g', { class: 'catarata', 'aria-hidden': 'true' },
        svg('path', { d: 'M-7 -3L-3 -6L1 -3L5 -6L9 -3M-7 3L-3 0L1 3L5 0L9 3' }),
        svg('text', { x: -10, y: 4, 'text-anchor': 'end' }, c.nombre));
      fijo(g, c.pos[0], c.pos[1], 'todo');
    }

    // Rótulos que solo se ven al ampliar una zona
    const ROT_ZONA = [
      ['tebas', 25.762, 32.6, 'Orilla oeste: tumbas y templos funerarios'],
      ['tebas', 25.684, 32.675, 'Orilla este: ciudad y templos'],
      ['tebas', 25.69, 32.622, 'Nilo'],
      ['menfis', 30.03, 31.06, 'Meseta del desierto'],
      ['menfis', 29.755, 31.24, 'Nilo'],
      ['menfis', 30.175, 31.12, 'Hacia el delta'],
      ['delta', 31.63, 30.45, 'MAR MEDITERRÁNEO'],
      ['delta', 30.42, 30.98, 'brazo de Rosetta'],
      ['delta', 31.24, 31.52, 'brazo de Damieta'],
      ['delta', 30.12, 30.2, 'DESIERTO OCCIDENTAL'],
      ['delta', 30.32, 32.1, 'DESIERTO ORIENTAL'],
    ];
    for (const [zona, lat, lon, texto] of ROT_ZONA) {
      fijo(svg('text', { class: 'rot-zona' + (zona === 'delta' ? ' rot-delta' : ''), 'aria-hidden': 'true' }, texto), lat, lon, zona);
    }

    // Botones de zona en la vista general
    const botonesZona = {};
    for (const [id, z] of Object.entries(G.zonas)) {
      if (id === 'delta') continue;   // el delta se amplía con el botón de arriba
      const n = window.ENCLAVES.filter(e => e.zona === id).length;
      const g = svg('g', { class: 'boton-zona', role: 'button', tabindex: '0',
        'aria-label': `${z.nombre}: ${n} enclaves. Pulsa para ampliar` },
        svg('circle', { r: 13 }),
        svg('text', { x: 18, y: -4, class: 'zona-nombre' }, z.nombre),
        svg('text', { x: 18, y: 11, class: 'zona-accion' }, `${n} enclaves · ampliar ⊕`));
      const lat = (z.latN + z.latS) / 2, lon = (z.lonO + z.lonE) / 2;
      fijo(g, lat, lon, 'todo');
      activar(g, () => verVista(id, true));
      botonesZona[id] = g;
    }

    // Marcadores de los enclaves
    const dentroDe = (e, z) => e.lat < z.latN && e.lat > z.latS && e.lon > z.lonO && e.lon < z.lonE;
    const marcadores = {};
    for (const e of window.ENCLAVES) {
      const forma = window.TIPOS_ENCLAVE[e.tipo].forma;
      const pos = { d: [12, 4, 'start'], i: [-12, 4, 'end'], ar: [0, -12, 'middle'], ab: [0, 20, 'middle'] }[e.etiqueta || 'd'];
      const g = svg('g', { class: 'marcador t-' + e.tipo, role: 'button', tabindex: '0',
        'aria-label': `${e.nombre} (${window.TIPOS_ENCLAVE[e.tipo].nombre.toLowerCase()}${VIDEOS[e.id] ? ', con vídeo' : ''})`, 'data-id': e.id },
        svg('circle', { class: 'zona-toque', r: 16 }),
        svg('path', { class: 'forma', d: FORMAS[forma] }),
        svg('text', { x: pos[0], y: pos[1], 'text-anchor': pos[2] }, e.nombre));
      if (VIDEOS[e.id]) g.append(svg('g', { class: 'marca-video', transform: 'translate(8 -9)' }, svg('circle', { r: 6.5 }), svg('path', { d: 'M-2 -3.2L3.4 0L-2 3.2Z' })));
      fijo(g, e.lat, e.lon, e.zona || (dentroDe(e, G.zonas.delta) ? ['todo', 'delta'] : 'todo'));
      activar(g, () => seleccionar(e.id, false));
      marcadores[e.id] = g;
    }
    caja.append(mapa);
    const rosa = el('div', { class: 'rosa', 'aria-hidden': 'true' });
    rosa.innerHTML = '<svg viewBox="-20 -30 40 50" width="38" height="47"><path d="M0 -18L6 0L0 -4L-6 0Z" fill="#0d1033"/><path d="M0 18L6 0L0 4L-6 0Z" fill="#fff" stroke="#0d1033" stroke-width="1"/><text x="0" y="-19" text-anchor="middle" font-size="10" font-weight="800" fill="#0d1033">N</text></svg>';
    const escala = el('div', { class: 'escala', 'aria-hidden': 'true' }, el('span', { class: 'barra-escala' }), el('span', { class: 'texto-escala' }));
    caja.append(rosa, escala);

    // ---------- Vistas y ampliación ----------
    let vista = 'todo', vb = { ...VISTAS.todo }, anim = null;
    function aplicarVB(v) {
      mapa.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
      // Los marcadores mantienen su tamaño en pantalla (en píxeles), sea cual sea el zoom
      // o el ancho del dispositivo: s = unidades del mapa por cada píxel de pantalla.
      const cw = mapa.clientWidth || 600, ch = mapa.clientHeight || 1000;
      const s = Math.min(1.6, Math.max(v.w / cw, v.h / ch));
      for (const f of fijos) f.nodo.setAttribute('transform', `translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) scale(${s.toFixed(5)})`);
      mapa.style.setProperty('--grosor', s);
      // Escala gráfica: 1 grado de latitud ≈ 111 km
      const pxKm = (1 / s) * (ESCALA / 111);
      const km = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5].find(k => k * pxKm <= 120) || 0.5;
      escala.querySelector('.barra-escala').style.width = (km * pxKm).toFixed(0) + 'px';
      escala.querySelector('.texto-escala').textContent = km >= 1 ? km + ' km' : km * 1000 + ' m';
    }
    function verVista(id, foco) {
      vista = id;
      const destino = VISTAS[id];
      pedirBase(id);
      caja.style.setProperty('--ar', (destino.w / destino.h).toFixed(4));   // el recuadro toma la forma de la zona
      caja.dataset.vista = id;
      for (const f of fijos) {
        f.nodo.style.display = f.vistas.includes(id) ? '' : 'none';
      }
      botonesVista.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vista === id)));
      document.getElementById('mapa-estado').textContent =
        id === 'todo' ? 'Vista: todo Egipto' : 'Vista ampliada: ' + G.zonas[id].nombre;
      cancelAnimationFrame(anim);
      const desde = { ...vb }, t0 = performance.now(), dur = reducido ? 0 : 650;
      const paso = (t) => {
        const k = dur ? Math.min(1, (t - t0) / dur) : 1;
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        // Interpolación logarítmica del tamaño para que el zoom sea suave
        const w = Math.exp(Math.log(desde.w) + (Math.log(destino.w) - Math.log(desde.w)) * e);
        const h = w * destino.h / destino.w;
        const cx = (desde.x + desde.w / 2) + ((destino.x + destino.w / 2) - (desde.x + desde.w / 2)) * e;
        const cy = (desde.y + desde.h / 2) + ((destino.y + destino.h / 2) - (desde.y + desde.h / 2)) * e;
        vb = { x: cx - w / 2, y: cy - h / 2, w, h };
        aplicarVB(vb);
        if (k < 1) anim = requestAnimationFrame(paso); else { vb = { ...destino }; aplicarVB(vb); }
      };
      anim = requestAnimationFrame(paso);
      if (foco && id !== 'todo') {
        const primero = window.ENCLAVES.find(e => e.zona === id);
        if (primero) setTimeout(() => marcadores[primero.id].focus({ preventScroll: true }), dur + 20);
      }
    }
    botonesVista.forEach(b => b.addEventListener('click', () => verVista(b.dataset.vista, false)));
    if (window.ResizeObserver) new ResizeObserver(() => aplicarVB(vb)).observe(mapa); else window.addEventListener('resize', () => aplicarVB(vb));

    // ---------- Vídeo del enclave (egipto/videos.js) ----------
    // Se guarda para que no vuelva al principio al cambiar de lectura.
    const figuras = {};
    function figuraVideo(e) {
      const v = VIDEOS[e.id];
      if (!v) return null;
      if (!figuras[e.id]) {
        const ruta = 'egipto/videos/' + e.id;
        const video = el('video', { controls: '', playsinline: '', preload: 'none', poster: ruta + '.webp', width: '1280', height: '720', 'aria-label': `Vídeo de ${e.nombre}: ${v.titulo}` },
          // Los subtítulos van dentro de la imagen: así se ven en todos los navegadores. «?v=» obliga a cargar la versión nueva.
          el('source', { src: ruta + '.mp4?v=2', type: 'video/mp4' }));
        figuras[e.id] = el('figure', { class: 'ficha-video' }, video,
          el('figcaption', {}, el('b', { text: v.titulo }), ` (${v.dura}) `,
            el('span', { class: 'aviso-ia', text: 'Recreación hecha con inteligencia artificial (Project Genie, de Google) a partir de fuentes históricas. ' + v.supuesto })));
      }
      return figuras[e.id];
    }

    // ---------- Ficha del enclave ----------
    let actual = null;
    function pintarFicha() {
      fichaCaja.textContent = '';
      if (!actual) {
        fichaCaja.append(el('p', { class: 'ficha-vacia', text: 'Pulsa un enclave del mapa o de la lista para ver su ficha.' }));
        return;
      }
      const e = window.ENCLAVES.find(x => x.id === actual);
      const tipo = window.TIPOS_ENCLAVE[e.tipo];
      const facil = window.EGIPTO.facil;
      fichaCaja.append(...[
        el('p', { class: 'ficha-tipo t-' + e.tipo }, window.EGIPTO.iconoTipo(e.tipo), el('span', { text: tipo.nombre })),
        el('h3', { id: 'ficha-titulo', tabindex: '-1', text: e.nombre }),
        el('p', { class: 'ficha-periodo', text: e.periodo }),
        e.aviso ? el('p', { class: 'ficha-aviso', text: '⚠ ' + e.aviso }) : null,
        figuraVideo(e),
        el('p', { class: 'ficha-texto', text: facil ? e.facil : e.texto }),
        e.aprox ? el('p', { class: 'ficha-nota', text: 'Ubicación aproximada.' }) : null,
      ].filter(Boolean));
      if (e.piramide) {
        const a = el('a', { class: 'boton-3d boton-piramide', 'data-enlace-3d': 'materiales/1eso/gran-piramide/index.html',
          href: 'materiales/1eso/gran-piramide/index.html' + (facil ? '?facil=1' : '') },
          el('span', { class: 'icono', 'aria-hidden': 'true', text: '3D' }),
          el('span', {}, el('b', { text: 'Ver la Gran Pirámide en 3D' }), el('span', { class: 'sub', text: 'En obras, recién terminada y como está hoy, por fuera y por dentro' })),
          el('span', { class: 'flecha', 'aria-hidden': 'true', text: '→' }));
        fichaCaja.append(a, el('p', { class: 'ficha-enlace' }, el('a', { href: '#piramide', text: 'Leer la ficha de datos de la pirámide ↓' })));
      }
    }
    function seleccionar(id, desdeLista) {
      actual = id;
      const e = window.ENCLAVES.find(x => x.id === id);
      const zona = e.zona || 'todo';
      if (zona !== vista && !(vista === 'delta' && dentroDe(e, G.zonas.delta) && !e.zona)) verVista(zona, false);
      for (const [k, m] of Object.entries(marcadores)) m.classList.toggle('activo', k === id);
      lista.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === id)));
      pintarFicha();
      // En el móvil la ficha queda debajo del mapa: se lleva a la vista para que no pase desapercibida
      const fuera = fichaCaja.getBoundingClientRect().top > window.innerHeight * 0.8;
      if (desdeLista || fuera) {
        fichaCaja.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
        document.getElementById('ficha-titulo').focus({ preventScroll: true });
      }
    }

    // ---------- Lista accesible (alternativa al mapa) ----------
    const grupos = [
      ['Zona de Menfis', e => e.zona === 'menfis'],
      ['Delta y costa', e => ['avaris', 'alejandria'].includes(e.id)],
      ['Egipto Medio', e => ['meidum', 'amarna', 'abidos'].includes(e.id)],
      ['Zona de Tebas', e => e.zona === 'tebas'],
      ['Sur y Nubia', e => ['asuan', 'abu-simbel'].includes(e.id)],
      ['Mar Rojo', e => e.id === 'wadi-el-jarf'],
    ];
    for (const [titulo, filtro] of grupos) {
      const ul = el('ul', { 'aria-label': titulo });
      for (const e of window.ENCLAVES.filter(filtro)) {
        const b = el('button', { type: 'button', 'data-id': e.id, 'aria-current': 'false' },
          window.EGIPTO.iconoTipo(e.tipo),
          el('span', { class: 'nombre', text: e.nombre }),
          VIDEOS[e.id] ? el('span', { class: 'con-video', title: 'Tiene vídeo' }, el('span', { 'aria-hidden': 'true', text: '▶' }), el('span', { class: 'vh', text: 'Con vídeo' })) : null,
          el('span', { class: 'tipo-txt', text: window.TIPOS_ENCLAVE[e.tipo].nombre }));
        b.addEventListener('click', () => seleccionar(e.id, true));
        ul.append(el('li', {}, b));
      }
      lista.append(el('div', { class: 'grupo-lista' }, el('h3', { text: titulo }), ul));
    }
    // Flechas arriba/abajo para moverse por la lista
    lista.addEventListener('keydown', ev => {
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      const bs = [...lista.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      ev.preventDefault();
      bs[(i + (ev.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
    });

    // ---------- Leyenda ----------
    const leyenda = document.getElementById('leyenda-mapa');
    for (const [id, t] of Object.entries(window.TIPOS_ENCLAVE)) {
      leyenda.append(el('li', {}, window.EGIPTO.iconoTipo(id), el('span', { text: t.nombre })));
    }
    leyenda.append(el('li', {}, el('span', { class: 'con-video', 'aria-hidden': 'true', text: '▶' }), el('span', { text: 'Tiene vídeo' })));

    function activar(nodo, fn) {
      nodo.addEventListener('click', fn);
      nodo.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(); } });
    }

    window.EGIPTO.alCambiar(pintarFicha);
    verVista('todo', false);
    pintarFicha();
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
