// Utilidades compartidas: relieve, ruido, materiales y niveles de evidencia.
// Coordenadas del plano: x hacia el este, y hacia el norte (m). En Three.js: X = x, Z = -y.
window.VALDE = window.VALDE || {};
(function (V) {
  'use strict';

  // Los colores hexadecimales se interpretan en sRGB (gestión de color de Three.js r147)
  THREE.ColorManagement.legacyMode = false;

  V.NIVEL = { DOC: 1, DED: 2, HIP: 3 };
  V.COLOR_NIVEL = { 1: 0x0072B2, 2: 0xE69F00, 3: 0xCC79A7 };
  V.NOMBRE_NIVEL = { 1: 'Documentado', 2: 'Deducido', 3: 'Hipótesis' };

  // Límites del sector excavado, modelado con detalle
  V.SITIO = { x0: -34, x1: 30, y0: -36, y1: 36 };

  // --- Ruido determinista (la escena es igual en cada carga) ---
  function hash(i, j) {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }
  function ruido(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  }
  V.fbm = function (x, y) {
    return ruido(x, y) * 0.55 + ruido(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.3 + ruido(x * 4.3 + 9.1, y * 4.3 + 7.7) * 0.15;
  };
  V.azar = (function () { // generador pseudoaleatorio con semilla
    let s = 20080601;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  })();

  // Paso suave entre e0 y e1 (vale también con e0 > e1)
  V.paso = function (e0, e1, x) {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  // --- Relieve ---
  // Relieve deducido de la cartografía del IGN (MDT25/MDT05 y MTN50 1.ª edición, CC BY 4.0):
  // el poblado está en lo alto de un cerro; el Tajo antiguo pasa a unos 2 km al oeste-suroeste.
  // Bajo el embalse el fondo del valle es una reconstrucción (ver herramientas/relieve_ign.py).
  const R = V.relieve;
  const bin = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const H16 = new Int16Array(bin(R.h).buffer), DR = bin(R.drio);
  function muestrear(arr, k, x, y, fuera) {
    const c = (x - R.xMin) / R.paso, f = (R.yMax - y) / R.paso;
    if (c < 0 || f < 0 || c > R.ancho - 1 || f > R.alto - 1) return fuera;
    const c0 = Math.floor(c), f0 = Math.floor(f), c1 = Math.min(c0 + 1, R.ancho - 1), f1 = Math.min(f0 + 1, R.alto - 1);
    const a = c - c0, b = f - f0, W = R.ancho;
    return k * ((arr[f0 * W + c0] * (1 - a) + arr[f0 * W + c1] * a) * (1 - b) + (arr[f1 * W + c0] * (1 - a) + arr[f1 * W + c1] * a) * b);
  }
  V.LIMITES = { x0: R.xMin, x1: R.xMin + (R.ancho - 1) * R.paso, y0: R.yMax - (R.alto - 1) * R.paso, y1: R.yMax };
  V.NIVEL_AGUA = R.zAgua;      // Tajo antes del embalse (~290 m) [VERIFICAR]
  V.NIVEL_LLANO = R.zLlano;
  V.distRio = (x, y) => muestrear(DR, 10, x, y, 2500);                 // metros hasta el cauce del Tajo
  V.ejeVaguada = function (y) { return -0.6 + 0.28 * (y + 24) + 5 * Math.sin(y / 40); };

  // Altura tal como la dibuja una malla de lado `paso` (interpolación por triángulos, como en la GPU)
  V.alturaMalla = function (x, y, x0, y1, paso) {
    const i = Math.floor((x - x0) / paso), j = Math.floor((y1 - y) / paso);
    const xa = x0 + i * paso, ya = y1 - j * paso;
    const u = (x - xa) / paso, v = (ya - y) / paso;
    const h = (px, py) => V.altura(px, py);
    const a = h(xa, ya), b = h(xa + paso, ya), c = h(xa, ya - paso), d = h(xa + paso, ya - paso);
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  };
  // Altura del suelo visible en cualquier punto (cercano: malla fina; lejano: malla de 50 m)
  V.alturaSuelo = function (x, y) {
    if (x > -445 && x < 445 && y > -475 && y < 415) return V.altura(x, y);
    const L = V.LIMITES, paso = V.PASO_LEJANO || 50;
    return V.alturaMalla(x, y, L.x0, L.y1, paso);
  };

  V.altura = function (x, y) {
    const P = V.paso;
    let h = muestrear(H16, 0.1, x, y, R.zLlano);
    h += V.fbm(x / 9, y / 9) * 0.05;
    const r = Math.hypot(x, y - 10);
    h += V.fbm(x / 40, y / 40) * 0.8 * P(60, 140, r);           // el sector excavado queda casi llano
    // vaguada local que recoge la zanja (documentada) al sur del sector
    if (y < -16 && y > -120) {
      const prof = 0.7 * P(-16, -30, y) * (1 - P(-80, -120, y));
      const dx = (x - V.ejeVaguada(y)) / (5 + 0.08 * (-y));
      h -= prof * Math.exp(-dx * dx);
    }
    return h;
  };

  // Distancia de un punto a una polilínea [[x,y],...]
  V.distPolilinea = function (x, y, pts) {
    let mejor = Infinity, t = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy;
      let u = ((x - ax) * vx + (y - ay) * vy) / l2;
      u = Math.max(0, Math.min(1, u));
      const d = Math.hypot(x - (ax + u * vx), y - (ay + u * vy));
      if (d < mejor) { mejor = d; t = i + u; }
    }
    return { d: mejor, t: t / (pts.length - 1) };
  };

  // ¿Está el punto dentro de la elipse de una cabaña? Devuelve el valor normalizado (<1 dentro)
  V.enCabana = function (x, y, c, margen) {
    const g = c.giro * Math.PI / 180;
    const dx = x - c.x, dy = y - c.y;
    // eje largo girado «giro» grados desde el norte hacia el este
    const along = dx * Math.sin(g) + dy * Math.cos(g);
    const across = dx * Math.cos(g) - dy * Math.sin(g);
    const a = c.largo / 2 + (margen || 0), b = c.ancho / 2 + (margen || 0);
    return Math.sqrt((along / a) ** 2 + (across / b) ** 2);
  };

  // Relieve de detalle dentro del sector: zanja de drenaje y suelos rebajados de las cabañas
  V.PROF_ZANJA = 0.9;     // 0,61 m conservados + ~0,3 m erosionados (hipótesis)
  V.REBAJE_CABANA = 0.3;  // fondo de cabaña: 0,30 m de relleno conservado (documentado); no estaba semienterrada
  V.alturaSitio = function (x, y) {
    let h = V.altura(x, y);
    const P = V.plano;
    if (!P) return h;
    const z = P.zanja;
    const r = V.distPolilinea(x, y, z.eje);
    const semi = z.ancho / 2;
    if (r.d < semi) {   // sección en U
      const u = r.d / semi;
      h -= V.PROF_ZANJA * (1 - Math.pow(u, 3)) * (0.85 + 0.3 * r.t); // algo más honda hacia la vaguada
    }
    for (const c of P.cabanas) {
      const e = V.enCabana(x, y, c, 0);
      if (e < 1) h -= V.REBAJE_CABANA * (1 - V.paso(0.82, 1, e));
    }
    // Alrededor de los silos abiertos (22 y 33) el suelo queda llano a la altura de la boca,
    // para que el relieve no tape la mitad del agujero
    for (const e of P.estructuras || []) {
      if (e.estado !== 'uso' || (e.id !== '22' && e.id !== '33')) continue;
      const R = (e.diametro || 1.2) / 2 + 1.0, d = Math.hypot(x - e.x, y - e.y);
      if (d < R) { const h0 = V.altura(e.x, e.y); h = h0 + (h - h0) * V.paso(R - 0.6, R, d); }
    }
    return h;
  };

  // Altura del suelo en cualquier punto: detalle dentro del sector, relieve general fuera
  V.alturaSitioOGeneral = function (x, y) {
    const S = V.SITIO;
    if (V.DOLMEN && V.alturaDolmen !== undefined && Math.hypot(x - V.DOLMEN.x, y - V.DOLMEN.y) < 20) return V.alturaDolmen;
    return (x > S.x0 && x < S.x1 && y > S.y0 && y < S.y1) ? V.alturaSitio(x, y) : V.alturaSuelo(x, y);
  };

  // Paso de coordenadas del plano a la escena
  V.pos = function (x, y, dy) {
    return new THREE.Vector3(x, V.alturaSitio(x, y) + (dy || 0), -y);
  };

  // Registro de objetos con su nivel de evidencia (lo usa la capa de evidencia)
  V.objetosNivel = [];
  V.marcar = function (obj, nivel, etiqueta) {
    obj.userData.nivel = nivel;
    if (etiqueta) obj.userData.etiqueta = etiqueta;
    V.objetosNivel.push(obj);
    return obj;
  };

  // Materiales sencillos (Lambert: barato y suficiente para lo pequeño y lo lejano)
  const cache = {};
  V.mat = function (color, opts) {
    const k = color + JSON.stringify(opts || {});
    if (!cache[k]) cache[k] = new THREE.MeshLambertMaterial(Object.assign({ color: color }, opts || {}));
    return cache[k];
  };

  /*
    Texturas fotográficas con licencia libre (CC0, Poly Haven; ver CREDITOS.md).
    Se cargan en segundo plano: mientras llegan, el material usa la textura dibujada
    por código, así la escena aparece igual de rápido. Al llegar se cambia y se redibuja.
  */
  const cargador = new THREE.TextureLoader();
  V.RUTA_TEXTURAS = 'assets/texturas/';
  V.ponerFoto = function (ctx, material, prop, archivo, repetir, color) {
    cargador.load(V.RUTA_TEXTURAS + archivo, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (repetir) t.repeat.set(repetir[0], repetir[1]);
      t.encoding = color === false ? THREE.LinearEncoding : THREE.sRGBEncoding;
      t.anisotropy = 8;
      material[prop] = t;
      material.needsUpdate = true;
      if (ctx && ctx.pedirRender) ctx.pedirRender();
    }, undefined, () => { /* si falla, se queda la textura dibujada por código */ });
  };
  // ¿Usar texturas de relieve (mapas normales)? Solo en calidad alta
  V.fotosAltas = (ctx) => ctx && ctx.calidad !== 'baja';

  // Textura procedural en un canvas
  V.texturaCanvas = function (w, h, pintar, repetir) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    pintar(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir[0], repetir[1]); }
    t.anisotropy = 4;
    return t;
  };
})(window.VALDE);
