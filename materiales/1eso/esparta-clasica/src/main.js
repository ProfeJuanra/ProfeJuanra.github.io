/*
  RECONSTRUCCIÓN 3D DE ESPARTA CLÁSICA: arranque, controles e interfaz.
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
  renderer.domElement.setAttribute('aria-label', 'Vista 3D de Esparta. Flechas: girar. Más y menos: acercar y alejar.');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.3, 40000);
  let pendiente = true;
  const pedir = () => { pendiente = true; };
  const ctx = { scene, calidad, renderer, camera, pedirRender: pedir, horaInicial: 10, quieto: reducido || /captura=1/.test(location.search) };
  const escena = await window.construirEscena(ctx);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 6; controls.maxDistance = 6000;
  controls.maxPolarAngle = Math.PI * 0.53;   // la cámara no baja del suelo (ver bucle)
  controls.enablePan = true; controls.screenSpacePanning = true;

  ctx.orbita = controls;
  controls.addEventListener('change', pedir);

  const D = window.ESPARTA_DATOS, LUG = escena.lugares, alt = (x, z) => escena.altura(x, z);
  { const g = window.ESPARTA.geo, a = g(...D.LUGARES.amicleo), p0 = window.ESPARTA.CAUCE.getPoint(0.45); LUG.amicleo = { x: a[0], z: a[1], y: alt(a[0], a[1]) + 30 }; LUG.eurotas = { x: p0.x, z: p0.z, y: alt(p0.x, p0.z) + 8 }; LUG.taigeto = { x: -9000, z: 1500, y: alt(-9000, 1500) + 80 };
    const al = window.ESPARTA.ALDEAS; LUG.pitana = { x: al[0][0], z: al[0][1], y: alt(al[0][0], al[0][1]) + 9 }; LUG.limnas = { x: al[1][0], z: al[1][1], y: alt(al[1][0], al[1][1]) + 9 }; LUG.aldeas = { x: al[2][0], z: al[2][1], y: alt(al[2][0], al[2][1]) + 9 }; LUG.muralla = { x: al[3][0] + 200, z: al[3][1] + 150, y: alt(al[3][0] + 200, al[3][1] + 150) + 8 }; }
  for (const p of D.PUNTOS) { const l = LUG[p.lugar]; p.pos = [l.x, l.y + 2.5, l.z]; }
  window.PUNTOS = D.PUNTOS;
  const VISTAS = {
    general: { pos: [-900, 760, 1900], obj: [700, 180, 200] },
    acropolis: { pos: [-330, 330, 420], obj: [0, 225, 0] },
    ortia: { pos: [LUG.ortia.x - 60, 232, LUG.ortia.z + 110], obj: [LUG.ortia.x + 8, 192, LUG.ortia.z] },
    meneleo: { pos: [LUG.meneleo.x - 130, LUG.meneleo.y + 45, LUG.meneleo.z + 120], obj: [LUG.meneleo.x, LUG.meneleo.y - 6, LUG.meneleo.z] },
  };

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
  let zona = 'general';
  let facil = /[?&]facil=1/.test(location.search);
  try { if (!facil) facil = localStorage.getItem('grecia-facil') === '1'; } catch (e) { /* sin almacenamiento */ }
  const bFacil = $('#b-facil'), ZON = ['general', 'acropolis', 'ortia', 'meneleo'];
  function ir(z) { zona = z; ZON.forEach(k => $('#b-' + k).setAttribute('aria-pressed', String(k === z))); volar(z); }
  ZON.forEach(k => $('#b-' + k).addEventListener('click', () => ir(k)));
  $('#estado-texto').textContent = 'Relieve real; quedan muy pocos restos: alzados y casas, supuestos';
  bFacil.addEventListener('click', () => {
    facil = !facil;
    try { localStorage.setItem('grecia-facil', facil ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    pintarFacil();
  });
  function pintarFacil() {
    bFacil.setAttribute('aria-pressed', String(facil));
    document.documentElement.classList.toggle('lectura-facil', facil);
    $('#volver-mapa').href = '../../../esparta.html' + (facil ? '?facil=1' : '');
    if (abierto) abrirPunto(abierto, false);
  }
  // Hora del día (posición del Sol en el equinoccio)
  const rHora = $('#r-hora'), oHora = $('#o-hora');
  function ponerHora() {
    const h = Number(rHora.value);
    oHora.textContent = Math.floor(h) + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');
    escena.ponerHora(h); pedir();
  }
  rHora.addEventListener('input', ponerHora);
  $('#b-reset').addEventListener('click', () => volar(zona));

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
  const visible = () => true;
  const marcas = {}, VIDEOS = window.VIDEOS_ESPARTA || {}, figuras = {};
  for (const p of window.PUNTOS) {
    const b = el('button', { type: 'button', class: 'marca' + (VIDEOS[p.id] ? ' con-video' : ''), 'aria-label': p.n + '. ' + p.titulo + (VIDEOS[p.id] ? ', con vídeo' : ''), title: p.titulo, text: String(p.n) });
    b.addEventListener('click', () => abrirPunto(p.id, true));
    marcas[p.id] = b; marcasCaja.append(b);
  }
  function pintarMarcas() { for (const p of window.PUNTOS) marcas[p.id].hidden = !visible(p); posicionarMarcas(); }
  const v3 = new THREE.Vector3();
  // ¿Tapa el terreno este punto desde donde está la cámara?
  function tapado(p) {
    const c = camera.position;
    for (let i = 1; i < 24; i++) { const t = i / 24, x = c.x + (p[0] - c.x) * t, z = c.z + (p[2] - c.z) * t, y = c.y + (p[1] - c.y) * t; if (alt(x, z) > y + 1.5) return true; }
    return false;
  }
  // Desde la lista, la cámara se acerca al lugar elegido, mirándolo desde el sur
  function acercar(p) {
    const Dm = p.lejos || 110, g = 0.35, w = [Math.sin(g), Math.cos(g)];
    volar({ pos: [p.pos[0] + w[0] * Dm, p.pos[1] + Dm * 0.5, p.pos[2] + w[1] * Dm], obj: [p.pos[0], p.pos[1] - 4, p.pos[2]] });
  }
  function posicionarMarcas() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    for (const p of window.PUNTOS) {
      const b = marcas[p.id];
      if (b.hidden) continue;
      v3.set(...p.pos).project(camera);
      const lejosM = camera.position.distanceTo(v3.set(...p.pos)); v3.project(camera);
      const fuera = v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05 || lejosM > 9000 || tapado(p.pos);
      b.style.visibility = fuera ? 'hidden' : '';
      b.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v3.y) / 2 * h).toFixed(1)}px)`;
    }
  }

  // Lista de puntos (alternativa accesible al 3D)
  const ol = $('#lista-puntos');
  function pintarLista() {
    ol.textContent = ''; let z = '';
    for (const p of window.PUNTOS) {
      if (p.zona !== z) { z = p.zona; ol.append(el('li', { class: 'zona', text: D.ZONAS[z] })); }
      const b = el('button', { type: 'button', 'data-id': p.id }, el('span', { class: 'n', text: String(p.n) }), el('span', { text: p.titulo }),
        VIDEOS[p.id] ? el('span', { class: 'tiene-video', title: 'Tiene vídeo' }, el('span', { 'aria-hidden': 'true', text: '▶' }), el('span', { class: 'vh', text: 'Con vídeo' })) : null);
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
    // Vídeo del lugar (src/videos.js). Se guarda para que no vuelva al principio al cambiar de lectura
    const cv = $('#panel-video'), fv = VIDEOS[id] ? figuras[id] || (figuras[id] = window.figuraVideoEsparta(p, '')) : null;
    if (cv.firstChild !== fv) { pararVideo(); cv.textContent = ''; if (fv) cv.append(fv); }
    cv.hidden = !fv;
    // Fotografía del lugar hoy o, si no queda nada, una reconstrucción ideal (Wikimedia Commons, licencias libres)
    const fig = $('#panel-foto'), fo = D.FOTOS && D.FOTOS[p.id]; fig.textContent = ''; fig.hidden = !fo;
    if (fo) {
      const ruta = '../../../img/grecia/esparta/' + p.id;
      fig.append(el('a', { href: fo.url, target: '_blank', rel: 'noopener', title: 'Ver la imagen original en Wikimedia Commons' }, el('img', { src: ruta + '-mini.jpg', alt: fo.alt, width: String(fo.w || 450), height: String(fo.h || 300), loading: 'lazy', style: 'max-width:' + Math.round((fo.w || 450) * 1.4) + 'px' })),
        el('figcaption', {}, el('b', { text: { hoy: 'Así está hoy. ', reco: 'Reconstrucción ideal. ', objeto: 'Hallazgo. ' }[fo.tipo] }), fo.pie + ' ', el('a', { href: fo.url, target: '_blank', rel: 'noopener', text: fo.autor }), ', ' + fo.licencia + (fo.cambios ? ' (' + fo.cambios + ')' : '') + '.'));
    }
    const ic = $('#panel-inst'), I = p.inst && D.INSTITUCIONES[p.inst]; ic.textContent = ''; ic.hidden = !I;
    if (I) ic.append(el('p', { class: 'inst-cab', text: '🏛 ' + I.nombre }), el('p', { class: 'inst-quien', text: I.quien }), el('p', { text: facil ? I.facil : I.texto }));
    const datoCaja = $('#panel-dato'), F = D.FUENTES; datoCaja.textContent = '';
    if (p.modelo) datoCaja.append(el('p', { class: 'dato-cab' }, el('b', { text: 'En el modelo: ' }), p.modelo));
    const ff = [...new Set([...(p.fuentes || []), ...(I ? I.fuentes : [])])];
    if (ff.length) { const pf = el('p', { class: 'dato-fuentes' }, 'Fuentes: '); ff.forEach((k, i) => { if (i) pf.append(' · '); pf.append(F[k].url ? el('a', { href: F[k].url, target: '_blank', rel: 'noopener', text: F[k].cita }) : F[k].cita); }); datoCaja.append(pf); }
    panel.hidden = false;
    if (mover) $('#panel-titulo').focus({ preventScroll: true });
  }
  function pararVideo() { const v = $('#panel-video video'); if (v) v.pause(); }
  $('#panel-cerrar').addEventListener('click', () => {
    pararVideo(); panel.hidden = true;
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
    { const y = alt(camera.position.x, camera.position.z) + 2.5; if (camera.position.y < y) { camera.position.y = y; camera.lookAt(controls.target); } }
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
  volar('general', true);
  pintarLista(); pintarMarcas(); pintarFacil();
  const qp = new URLSearchParams(location.search).get('punto'); if (qp && window.PUNTOS.some(p => p.id === qp)) { abrirPunto(qp, false); acercar(window.PUNTOS.find(p => p.id === qp)); }
  requestAnimationFrame(bucle);
  const cargando = $('#cargando');
  cargando.classList.add('oculto');
  setTimeout(() => cargando.remove(), 700);
  window.__esparta = { renderer, scene, camera, controls, volar, pedir, ctx, VISTAS, preparar: () => ctx.antesDeDibujar.forEach(f => f()), renderizar: dibujar, pendientes: window.ESPARTA.pendientes };
})().catch(e => { console.error(e); const c = document.getElementById('cargando'); if (c) c.innerHTML = 'No se ha podido cargar la escena 3D. Puedes leerlo todo en <a href="texto.html">el modo solo texto</a>.'; });
