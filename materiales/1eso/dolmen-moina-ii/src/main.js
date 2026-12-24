// Arranque: renderizador, cámara, construcción de la escena y bucle de dibujo.
(async function (V) {
  'use strict';

  function hayWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  if (!hayWebGL()) { location.replace('texto.html?sin3d=1'); return; }

  const movil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 820);
  let calidad = 'alta';
  try { calidad = localStorage.getItem('moina-calidad') || (movil ? 'baja' : 'alta'); } catch (e) { calidad = movil ? 'baja' : 'alta'; }
  const qCal = new URLSearchParams(location.search).get('calidad');
  if (qCal === 'baja' || qCal === 'alta') calidad = qCal;   // ?calidad=baja fuerza el modo ligero

  const contenedor = document.getElementById('escena');
  const modelos = V.pedirModelos();   // personas y objetos: se van descargando mientras se prepara lo demás
  const renderer = new THREE.WebGLRenderer({ antialias: calidad !== 'baja' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, calidad === 'baja' ? 1.25 : 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;   // luz más natural, sin colores quemados
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = calidad !== 'baja';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  contenedor.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.06, 9000);

  const ctx = V.ctx = { scene, renderer, camera, calidad, movil, horaInicial: 10.5 };

  let pendiente = true;
  ctx.pedirRender = function () { pendiente = true; };
  ctx.antesDeDibujar = [];   // reparten el detalle alrededor de la cámara antes de cada dibujo
  ctx.prepararVista = function () { ctx.antesDeDibujar.forEach(f => f()); };
  ctx.animadores = [];   // funciones (dt) que necesitan dibujo continuo

  function ajustar() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    pendiente = true;
  }
  window.addEventListener('resize', ajustar);

  // Construcción por fases
  const fases = ['construirPaisaje', 'construirLuz', 'construirDolmen', 'construirVida', 'construirBosque', 'construirHierba', 'construirImagen', 'construirInterfaz', 'construirEvidencia'];
  V.anisotropia = Math.min(calidad === 'baja' ? 1 : 4, renderer.capabilities.getMaxAnisotropy());
  V.alCargarTextura = ctx.pedirRender;
  await modelos;
  for (const f of fases) V[f](ctx);

  const q = new URLSearchParams(location.search);
  // Parámetros para capturas reproducibles: ?cam=x,y,z,tx,ty,tz&hora=18&momento=hoy&corte=1&ficha=3
  if (q.get('estatico')) { ctx.animando = false; ctx.vueloInstantaneo = true; }
  if (q.get('momento') && ctx.fijarMomento) ctx.fijarMomento(q.get('momento'), true);
  if (q.get('ficha') && ctx.abrirFicha) ctx.abrirFicha(Number(q.get('ficha')), true);
  if (q.get('corte') && ctx.fijarCorte) ctx.fijarCorte(true);
  if (q.get('cam')) {
    const v = q.get('cam').split(',').map(Number);
    camera.position.set(v[0], v[1], v[2]);
    ctx.orbita.target.set(v[3], v[4], v[5]);
  }
  if (q.get('hora')) { const rh = document.getElementById('r-hora'); rh.value = q.get('hora'); rh.dispatchEvent(new Event('input')); }
  if (q.get('pasear') && ctx.alternarPaseo) ctx.alternarPaseo(true);
  if (q.get('capa') && ctx.capaEvidencia) ctx.capaEvidencia(true);
  if (q.get('limpio')) { document.body.classList.add('limpio'); ctx.verMarcadores(false); }

  ajustar();
  const reloj = new THREE.Clock();
  // Si el equipo va justo, se aligera la imagen por pasos (nitidez, sombra de contacto) en vez de ir a tirones
  const NITIDEZ = calidad === 'baja' ? [1.25, 1, 0.8] : [1.5, 1, 1, 0.75], LENTO = 0.05;   // menos de 20 imágenes por segundo
  let suma = 0, cuenta = 0, seguidos = 0, turno = 0;
  ctx.alivio = 0;
  function vigilar(dt, dibujado) {
    if (!dibujado || document.hidden) { seguidos = suma = cuenta = 0; return; }
    if (++seguidos < 6) return;   // los primeros fotogramas compilan y cargan: no cuentan
    suma += dt; if (++cuenta < 24 && !(suma > 3 && cuenta > 3)) return;
    const lento = suma / cuenta > LENTO; suma = cuenta = 0;
    if (!lento || ctx.alivio >= NITIDEZ.length - 1) return;
    ctx.alivio++; seguidos = 0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, NITIDEZ[ctx.alivio]));
    ajustar();
  }
  function bucle() {
    requestAnimationFrame(bucle);
    const real = reloj.getDelta(), dt = Math.min(real, 0.1);
    let mover = false;
    if (ctx.orbita && ctx.orbita.enabled) mover = ctx.orbita.update() || mover;
    for (const a of ctx.animadores) mover = a(dt) || mover;
    if (pendiente || mover) {
      // las sombras de lo que se mueve despacio (gente, fuego) se rehacen uno de cada tres fotogramas
      renderer.shadowMap.autoUpdate = pendiente || turno++ % 3 === 0;
      pendiente = false;
      ctx.prepararVista();
      if (ctx.renderizar) ctx.renderizar(); else renderer.render(scene, camera);
      renderer.shadowMap.autoUpdate = true;
      ctx.trasRender && ctx.trasRender();
      vigilar(real, true);
    } else vigilar(real, false);
  }
  bucle();
  const carga = document.getElementById('cargando');
  if (carga) { carga.classList.add('oculto'); setTimeout(() => carga.remove(), 800); }
  V.info = () => renderer.info.render;
})(window.MOINA);
