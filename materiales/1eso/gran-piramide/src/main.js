/*
  RECONSTRUCCIÓN 3D DE LA GRAN PIRÁMIDE: arranque, controles e interfaz.
  Usa three.js r147 (copia local en src/vendor) y OrbitControls.
  Solo dibuja cuando algo cambia, para ahorrar batería en móviles y tablets.
*/
(async function () {
  'use strict';
  function hayWebGL() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
    catch (e) { return false; }
  }
  if (!hayWebGL()) { location.replace('texto.html?sin3d=1'); return; }

  const $ = s => document.querySelector(s);
  const el = (tag, attrs, ...hijos) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (k === 'text') e.textContent = v; else if (k === 'class') e.className = v; else e.setAttribute(k, v); }
    for (const h of hijos) if (h != null) e.append(h);
    return e;
  };
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = /Android|iPhone|iPad|iPod|Mobile|CrOS/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 820);
  const calidad = /calidad=alta/.test(location.search) ? 'alta' : (/calidad=baja/.test(location.search) || movil ? 'baja' : 'alta');

  // ---------- Renderizador y cámara ----------
  const contenedor = $('#escena');
  const renderer = new THREE.WebGLRenderer({ antialias: calidad !== 'baja', preserveDrawingBuffer: /captura=1/.test(location.search) });
  renderer.setPixelRatio(Math.min(devicePixelRatio, calidad === 'baja' ? 1.25 : 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = calidad !== 'baja';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('tabindex', '0');
  renderer.domElement.setAttribute('aria-label', 'Vista 3D de la Gran Pirámide. Flechas: girar. Más y menos: acercar y alejar.');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.3, 40000);
  let pendiente = true;
  const pedir = () => { pendiente = true; };
  const ctx = { scene, calidad, renderer, camera, pedirRender: pedir, horaInicial: 10, quieto: reducido || /captura=1/.test(location.search) };
  const escena = await window.construirEscena(ctx);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 1.5; controls.maxDistance = 2600;
  controls.maxPolarAngle = Math.PI * 0.53;   // la cámara no baja del suelo (ver bucle)
  controls.enablePan = true; controls.screenSpacePanning = true;

  ctx.orbita = controls;
  controls.addEventListener('change', pedir);

  const VISTAS = {
    general: { pos: [-170, 105, 405], obj: [42, 26, 0] },
    obras: { pos: [205, 92, 330], obj: [-10, 8, 70] },
    dentro: { pos: [175, 42, -38], obj: [4, 14, -34] },
    persona: { pos: [A_() + 5.5, 1.9, -A_() - 8.6], obj: [A_() - 6.5, 1.9, -A_() - 2.6] },
    puerto: { pos: [700, 34, -520], obj: [880, -36, -230] },
  };
  function A_() { return window.MEDIDAS.A; }

  function ajustar() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // En pantallas verticales se aleja la cámara para que quepa la pirámide
    camera.fov = w < h ? 60 : 45;
    camera.updateProjectionMatrix();
    pedir();
  }
  addEventListener('resize', ajustar);

  // Vuelo suave de la cámara
  let vuelo = null;
  function volar(nombre, inmediato) {
    const v = typeof nombre === 'string' ? VISTAS[nombre] : nombre;
    const p1 = new THREE.Vector3(...v.pos), o1 = new THREE.Vector3(...v.obj);
    // En pantallas estrechas (móvil en vertical) la cámara se aleja para que quepa todo
    if (nombre !== 'persona' && typeof nombre === 'string' && camera.aspect < 1) p1.sub(o1).multiplyScalar(1 + (1 - camera.aspect) * 1.1).add(o1);
    if (inmediato || reducido) { camera.position.copy(p1); controls.target.copy(o1); controls.update(); pedir(); return; }
    vuelo = { p0: camera.position.clone(), o0: controls.target.clone(), p1, o1, t0: performance.now(), dur: 1400 };
  }

  // ---------- Estado de la interfaz ----------
  let estado = 'completa', dentro = false;
  let facil = /[?&]facil=1/.test(location.search);
  try { if (!facil) facil = localStorage.getItem('egipto-facil') === '1'; } catch (e) { /* sin almacenamiento */ }

  const bObras = $('#b-obras'), bCompleta = $('#b-completa'), bHoy = $('#b-hoy'), bDentro = $('#b-dentro'), bFacil = $('#b-facil');
  function aplicarEstado() {
    escena.ponerEstado(estado, dentro);
    bObras.setAttribute('aria-pressed', String(estado === 'obras'));
    bCompleta.setAttribute('aria-pressed', String(estado === 'completa'));
    bHoy.setAttribute('aria-pressed', String(estado === 'hoy'));
    bDentro.setAttribute('aria-pressed', String(dentro));
    $('#nota-interior').hidden = !dentro; $('#nota-obras').hidden = estado !== 'obras';
    bDentro.disabled = estado === 'obras';
    $('#estado-texto').textContent = ({ obras: 'En obras, durante el reinado de Keops (hipótesis)', completa: 'Recién terminada, hacia 2560 a. C.', hoy: 'Hoy' })[estado] + (dentro ? ' · vista por dentro' : '');
    pintarLista(); pintarMarcas(); pedir();
    if (abierto && !visible(window.PUNTOS.find(p => p.id === abierto))) $('#panel-cerrar').click();
  }
  function cambiar(e) {
    const antes = estado; estado = e; if (e === 'obras' && dentro) dentro = false;
    aplicarEstado(); if (e === 'obras') volar('obras'); else if (antes === 'obras') volar('general');
  }
  bObras.addEventListener('click', () => cambiar('obras'));
  bCompleta.addEventListener('click', () => cambiar('completa'));
  bHoy.addEventListener('click', () => cambiar('hoy'));
  bDentro.addEventListener('click', () => { dentro = !dentro; aplicarEstado(); volar(dentro ? 'dentro' : 'general'); });
  $('#b-puerto').addEventListener('click', () => { if (dentro) dentro = false; if (estado === 'hoy') estado = 'completa'; aplicarEstado(); volar('puerto'); abrirPunto('puerto', false); });
  bFacil.addEventListener('click', () => {
    facil = !facil;
    try { localStorage.setItem('egipto-facil', facil ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    pintarFacil();
  });
  function pintarFacil() {
    bFacil.setAttribute('aria-pressed', String(facil));
    document.documentElement.classList.toggle('lectura-facil', facil);
    $('#volver-mapa').href = '../../../egipto.html' + (facil ? '?facil=1' : '') + '#piramide';
    if (abierto) abrirPunto(abierto, false);
  }
  // Hora del día (posición del Sol en el equinoccio de septiembre, durante la crecida del Nilo)
  const rHora = $('#r-hora'), oHora = $('#o-hora');
  function ponerHora() {
    const h = Number(rHora.value);
    oHora.textContent = Math.floor(h) + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');
    escena.ponerHora(h); pedir();
  }
  rHora.addEventListener('input', ponerHora);
  $('#b-reset').addEventListener('click', () => volar(dentro ? 'dentro' : estado === 'obras' ? 'obras' : 'general'));
  $('#b-escala').addEventListener('click', () => { if (dentro) { dentro = false; aplicarEstado(); } volar('persona'); abrirPunto('persona', false); });

  // Girar y acercar con botones y teclado
  function girar(ang) {
    const o = controls.target, p = camera.position.clone().sub(o);
    p.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
    camera.position.copy(o).add(p); controls.update(); pedir();
  }
  function zoom(f) {
    const o = controls.target, p = camera.position.clone().sub(o);
    const d = THREE.MathUtils.clamp(p.length() * f, controls.minDistance, controls.maxDistance);
    camera.position.copy(o).add(p.setLength(d)); controls.update(); pedir();
  }
  $('#b-izq').addEventListener('click', () => girar(-Math.PI / 8));
  $('#b-der').addEventListener('click', () => girar(Math.PI / 8));
  $('#b-mas').addEventListener('click', () => zoom(0.75));
  $('#b-menos').addEventListener('click', () => zoom(1.33));
  renderer.domElement.addEventListener('keydown', e => {
    const acc = { ArrowLeft: () => girar(-Math.PI / 24), ArrowRight: () => girar(Math.PI / 24), ArrowUp: () => zoom(0.9), ArrowDown: () => zoom(1.1), '+': () => zoom(0.85), '-': () => zoom(1.18) }[e.key];
    if (acc) { e.preventDefault(); acc(); }
  });

  // ---------- Puntos de información ----------
  const marcasCaja = $('#marcas');
  const visible = p => (p.modo === 'ambos' || (p.modo === 'dentro') === dentro) && (p.estado === estado || (p.estado === 'ambos' && estado !== 'obras') || (p.estado === 'antes' && estado !== 'hoy'));
  const marcas = {};
  for (const p of window.PUNTOS) {
    const b = el('button', { type: 'button', class: 'marca', 'aria-label': p.n + '. ' + p.titulo, title: p.titulo, text: String(p.n) });
    b.addEventListener('click', () => abrirPunto(p.id, true));
    marcas[p.id] = b; marcasCaja.append(b);
  }
  function pintarMarcas() { for (const p of window.PUNTOS) marcas[p.id].hidden = !visible(p); posicionarMarcas(); }
  const v3 = new THREE.Vector3();
  // ¿Tapa la pirámide este punto desde donde está la cámara?
  function tapado(p) {
    if (dentro) return false; const M = window.MEDIDAS, c = camera.position, alto = estado === 'obras' ? 28 : M.H;
    for (let i = 1; i < 60; i++) { const t = i / 60, y = c.y + (p[1] - c.y) * t, m = (M.A - Math.max(0, y) / M.TAN) - 2.5; if (y > 0 && y < alto && Math.max(Math.abs(c.x + (p[0] - c.x) * t), Math.abs(c.z + (p[2] - c.z) * t)) < m) return true; }
    return false;
  }
  // Desde la lista, la cámara se acerca a los puntos que no se ven bien
  function acercar(p) {
    if (dentro) return; v3.set(...p.pos).project(camera); const d = camera.position.distanceTo(new THREE.Vector3(...p.pos));
    if (!tapado(p.pos) && v3.z < 1 && Math.abs(v3.x) < 0.95 && Math.abs(v3.y) < 0.95 && d < 420) return;
    const D = p.lejos || 110, l = Math.hypot(p.pos[0], p.pos[2]), u = l > 1 ? [p.pos[0] / l, p.pos[2] / l] : [0.4, 0.92], g = 0.35, w = [u[0] * Math.cos(g) - u[1] * Math.sin(g), u[0] * Math.sin(g) + u[1] * Math.cos(g)];
    volar({ pos: [p.pos[0] + w[0] * D, p.pos[1] + D * 0.36, p.pos[2] + w[1] * D], obj: p.pos });
  }
  function posicionarMarcas() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    for (const p of window.PUNTOS) {
      const b = marcas[p.id];
      if (b.hidden) continue;
      v3.set(...p.pos).project(camera);
      const fuera = v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05 || tapado(p.pos);
      b.style.visibility = fuera ? 'hidden' : '';
      b.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v3.y) / 2 * h).toFixed(1)}px)`;
    }
  }

  // Lista de puntos (alternativa accesible al 3D)
  const ol = $('#lista-puntos');
  function pintarLista() {
    ol.textContent = '';
    for (const p of window.PUNTOS.filter(visible)) {
      const b = el('button', { type: 'button', 'data-id': p.id }, el('span', { class: 'n', text: String(p.n) }), el('span', { text: p.titulo }));
      b.addEventListener('click', () => { abrirPunto(p.id, true); acercar(p); });
      ol.append(el('li', {}, b));
    }
  }

  // Panel con la ficha del punto
  const panel = $('#panel');
  let abierto = null;
  const NIVEL = { 'Medido': ['📏', 'medido'], 'Estimación': ['≈', 'estimacion'], 'Documentado': ['📜', 'documentado'], 'Hipótesis': ['?', 'hipotesis'] };
  // Cita breve: «Autor (año)» o la primera parte de la cita
  const corta = c => { const m = c.match(/^(.*?\(\d{4}\))/); return m ? m[1] : c.split(':')[0].split(', libro')[0]; };
  function abrirPunto(id, mover) {
    const p = window.PUNTOS.find(x => x.id === id);
    abierto = id;
    for (const [k, b] of Object.entries(marcas)) b.classList.toggle('activa', k === id);
    $('#panel-num').textContent = p.n;
    $('#panel-titulo').textContent = p.titulo;
    const nv = NIVEL[p.nivel];
    const nivel = $('#panel-nivel');
    nivel.className = 'nivel ' + nv[1]; nivel.textContent = nv[0] + ' ' + p.nivel;
    $('#panel-texto').textContent = facil ? p.facil : p.texto;
    const datoCaja = $('#panel-dato');
    datoCaja.textContent = '';
    const d = p.dato && window.PIRAMIDE.datos.find(x => x.id === p.dato);
    if (d) {
      const F = window.PIRAMIDE.FUENTES;
      datoCaja.append(
        el('p', { class: 'dato-cab' }, el('span', { class: 'nivel ' + NIVEL[d.nivel][1], text: NIVEL[d.nivel][0] + ' ' + d.nivel }), ' ', el('b', { text: d.titulo + ': ' }), d.valor),
        el('p', { class: 'dato-fuentes', text: 'Fuentes: ' + d.fuentes.map(f => corta(F[f].cita)).join(' · ') }));
    }
    if (!d && p.fuentes) {
      const F = window.PIRAMIDE.FUENTES;
      datoCaja.append(el('p', { class: 'dato-fuentes solo', text: 'Fuentes: ' + p.fuentes.map(f => corta(F[f].cita)).join(' · ') }));
    }
    // Foto real (galería de egipto/galeria-piramide.js, CC BY-NC-ND: sin modificar)
    const fig = $('#panel-foto'); fig.textContent = '';
    const G = window.GALERIA_PIRAMIDE, fo = p.foto && G && G.fotos.find(x => x.foto === p.foto);
    fig.hidden = !fo;
    if (fo) {
      const ruta = '../../../' + G.carpeta + fo.foto;
      fig.append(
        el('a', { href: ruta + '.jpg', target: '_blank', rel: 'noopener', title: 'Ver la foto en grande' }, el('img', { src: ruta + '-mini.jpg', alt: fo.alt, width: '450', height: '338' })),
        el('figcaption', {}, 'Así es hoy. ', el('a', { href: G.creditoUrl, target: '_blank', rel: 'noopener', text: G.credito.replace('Fotos', 'Foto') }), ', ', el('a', { href: G.licenciaUrl, target: '_blank', rel: 'noopener license', text: G.licencia })));
    }
    panel.hidden = false;
    if (mover) $('#panel-titulo').focus({ preventScroll: true });
  }
  $('#panel-cerrar').addEventListener('click', () => {
    panel.hidden = true;
    if (abierto && marcas[abierto]) { marcas[abierto].classList.remove('activa'); }
    abierto = null;
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) $('#panel-cerrar').click(); });

  // Ayuda
  const ayuda = $('#ayuda');
  $('#b-ayuda').addEventListener('click', () => { ayuda.hidden = !ayuda.hidden; $('#b-ayuda').setAttribute('aria-expanded', String(!ayuda.hidden)); });
  $('#ayuda-cerrar').addEventListener('click', () => { ayuda.hidden = true; $('#b-ayuda').setAttribute('aria-expanded', 'false'); $('#b-ayuda').focus(); });

  // Lista plegable en móvil
  $('#b-lista').addEventListener('click', () => {
    const nav = $('#nav-puntos'), abiertaL = nav.classList.toggle('abierta');
    $('#b-lista').setAttribute('aria-expanded', String(abiertaL));
  });

  // ---------- Bucle de dibujo ----------
  function bucle(t) {
    requestAnimationFrame(bucle);
    if (vuelo) {
      const k = Math.min(1, (t - vuelo.t0) / vuelo.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(vuelo.p0, vuelo.p1, e);
      controls.target.lerpVectors(vuelo.o0, vuelo.o1, e);
      if (k >= 1) vuelo = null;
      pendiente = true;
    }
    if (controls.update()) pendiente = true;
    const dt = Math.min(0.1, (t - ultimo) / 1000), real = t - ultimo; ultimo = t;
    let mover = false; if (!document.hidden) for (const f of ctx.animadores) mover = f(dt) || mover;
    if (!pendiente && !mover) { seguidos = 0; return; }
    // Las sombras de lo que se mueve despacio se rehacen uno de cada tres fotogramas
    renderer.shadowMap.autoUpdate = pendiente || turno++ % 3 === 0;
    pendiente = false; dibujar(); vigilar(real);
  }
  let ultimo = performance.now(), turno = 0, seguidos = 0, suma = 0, cuenta = 0; ctx.alivio = 0;
  function dibujar() {
    // La cámara no atraviesa el suelo y el plano cercano se ajusta a la distancia
    if (!dentro) { const y = Math.max(window.KEOPS.altura(camera.position.x, camera.position.z), estado === 'hoy' ? -1e3 : window.MEDIDAS.AGUA) + 1.2; if (camera.position.y < y) { camera.position.y = y; camera.lookAt(controls.target); } }
    const d = camera.position.distanceTo(controls.target), cerca = THREE.MathUtils.clamp(d * 0.004, 0.08, 1.2);
    if (Math.abs(camera.near - cerca) > cerca * 0.15) { camera.near = cerca; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld(); ctx.antesDeDibujar.forEach(f => f());
    if (ctx.renderizar) ctx.renderizar(); else renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = true; posicionarMarcas();
  }
  // Si el equipo va justo (menos de 20 imágenes por segundo), se aligera la imagen por pasos
  const NITIDEZ = calidad === 'baja' ? [1.25, 1, 0.8] : [1.5, 1, 1, 0.75];
  function vigilar(ms) {
    if (document.hidden || ctx.quieto) return; if (++seguidos < 8) { suma = cuenta = 0; return; }
    suma += ms; if (++cuenta < 24) return; const lento = suma / cuenta > 50; suma = cuenta = 0;
    if (!lento || ctx.alivio >= NITIDEZ.length - 1) return;
    ctx.alivio++; seguidos = 0; renderer.setPixelRatio(Math.min(devicePixelRatio, NITIDEZ[ctx.alivio])); ajustar();
  }

  ajustar();
  ponerHora();
  const qe = new URLSearchParams(location.search).get('estado'); if (['obras', 'completa', 'hoy'].includes(qe)) estado = qe;
  volar(estado === 'obras' ? 'obras' : 'general', true);
  aplicarEstado();
  pintarFacil();
  requestAnimationFrame(bucle);
  const cargando = $('#cargando');
  cargando.classList.add('oculto');
  setTimeout(() => cargando.remove(), 700);
  window.__piramide = { renderer, scene, camera, controls, volar, pedir, ctx, VISTAS, preparar: () => ctx.antesDeDibujar.forEach(f => f()), renderizar: dibujar, pendientes: window.KEOPS.pendientes };
})().catch(e => { console.error(e); const c = document.getElementById('cargando'); if (c) c.innerHTML = 'No se ha podido cargar la escena 3D. Puedes leerlo todo en <a href="texto.html">el modo solo texto</a>.'; });
