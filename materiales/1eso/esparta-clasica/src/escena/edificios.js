// Edificios de la Esparta de hacia 450-400 a. C. Cada uno lleva en EDIFICIOS su sitio, sus medidas y de dónde salen.
// Lo que no se conoce (alzados, cubiertas, casas) se resuelve con formas sencillas y se declara en las fichas.
// Se conserva muy poco de la Esparta clásica: solo se levantan los edificios con restos excavados (British School at Athens, 1906-1910).
(function (V) {
  'use strict';
  const caja = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x || 0, (y || 0) + h / 2, z || 0); return g; };
  const malla = (gs, mat, sombra) => V.sombras(new THREE.Mesh(V.unir(gs), mat), sombra);
  // Cubierta a dos aguas: caballete a lo largo de X; L × W en planta, alero a «y», pendiente en grados
  function dosAguas(L, W, y, pend, grosor) {
    const h = W / 2 * Math.tan(pend * Math.PI / 180), a = L / 2, b = W / 2, t = grosor || 0.25, P = [];
    const tri = (...v) => P.push(...v);
    // faldones (con algo de grosor) y frontones
    for (const s of [-1, 1]) {
      tri(-a, y, s * b, a, y, s * b, a, y + h, 0, -a, y, s * b, a, y + h, 0, -a, y + h, 0);
      tri(-a, y - t, s * b, a, y + h, 0, a, y - t, s * b);   // cierre inferior, para la sombra
      tri(s * a, y, -b, s * a, y, b, s * a, y + h, 0);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    // caras hacia fuera
    const p = g.attributes.position, c = new THREE.Vector3(0, y + h * 0.3, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); Cc.fromBufferAttribute(p, i + 2); n.subVectors(B, A).cross(m.subVectors(Cc, A)); m.copy(A).add(B).add(Cc).divideScalar(3).sub(c); if (n.dot(m) < 0) { p.setXYZ(i + 1, Cc.x, Cc.y, Cc.z); p.setXYZ(i + 2, B.x, B.y, B.z); } }
    g.computeVertexNormals(); return g;
  }
  // Cubierta piramidal o cónica
  const piramide = (w, d, y, h, lados) => { const g = new THREE.ConeGeometry(0.5, 1, lados || 4, 1, false, (lados || 4) === 4 ? Math.PI / 4 : 0); g.scale(lados ? w : w * Math.SQRT2, h, lados ? d : d * Math.SQRT2); g.translate(0, y + h / 2, 0); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; };
  const poner = (g, x, y, z, giro) => { if (giro) g.rotateY(giro); g.translate(x, y, z); return g; };

  // ---------- Columnas (una malla repetida por orden) ----------
  // Altura 1 y diámetro inferior 1; se escalan al colocarlas. Veinte aristas en el fuste dórico y veinticuatro estrías en el jónico.
  function fuste(perfil, lados, hondo) {
    const P = [], N = [], I = [], n = perfil.length;
    for (let j = 0; j < n; j++) for (let i = 0; i <= lados * 2; i++) { const a = i / (lados * 2) * Math.PI * 2, r = perfil[j][0] * (perfil[j][2] === 0 ? 1 : 1 - hondo * (i % 2)); P.push(Math.cos(a) * r, perfil[j][1], Math.sin(a) * r); N.push(0, 0, 0); }
    const m = lados * 2 + 1; for (let j = 0; j < n - 1; j++) for (let i = 0; i < lados * 2; i++) { const k = j * m + i; I.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
  }
  function columnaDorica(baja) {
    const pf = []; for (let i = 0; i <= 4; i++) { const t = i / 4; pf.push([0.5 - 0.105 * t + 0.012 * Math.sin(t * Math.PI), t * 0.915, 1]); }   // éntasis ligera
    pf.push([0.40, 0.925, 0], [0.47, 0.945, 0], [0.585, 0.962, 0], [0.585, 0.962, 0]);
    return V.unir([fuste(pf, baja ? 8 : 20, 0.045), caja(1.2, 0.038, 1.2, 0, 0.962, 0).toNonIndexed()]);
  }
  function columnaJonica(baja) {
    const pf = [[0.66, 0, 0], [0.66, 0.012, 0], [0.56, 0.022, 0], [0.62, 0.034, 0], [0.50, 0.046, 0]]; for (let i = 0; i <= 3; i++) { const t = i / 3; pf.push([0.5 - 0.075 * t, 0.046 + t * 0.89, 1]); }
    const g = [fuste(pf, baja ? 8 : 24, 0.035), caja(1.25, 0.03, 0.95, 0, 0.936, 0).toNonIndexed(), caja(1.0, 0.034, 1.0, 0, 0.966, 0).toNonIndexed()];
    for (const s of [-1, 1]) { const v = new THREE.CylinderGeometry(0.115, 0.115, 0.96, baja ? 8 : 14); v.rotateX(Math.PI / 2); v.translate(s * 0.58, 0.93, 0); g.push(v.toNonIndexed()); }
    return V.unir(g);
  }
  // ---------- Friso dórico pintado ----------
  // Triglifos azules, metopas claras y filetes rojos, como en la acuarela de restauración de la Estoa Media que publica la excavación del
  // Ágora (Camp 2003, fig. 39: «los colores usados para decorar este y la mayoría de los edificios griegos»). Aplicado por analogía.
  const FRISO = { P: [], N: [], U: [] };
  // tramo de friso de «largo» metros centrado en (a, b) de los ejes de la obra, mirando hacia el ángulo «cara»; «u0» alinea los triglifos con las columnas
  function friso(o, a, b, cara, largo, y, alto, unidad, u0) {
    const c = Math.cos(o.giro), s = Math.sin(o.giro), cx = o.x + a * c + b * s, cz = o.z - a * s + b * c, g = o.giro + cara, nx = Math.sin(g), nz = Math.cos(g), tx = Math.cos(g), tz = -Math.sin(g), h = largo / 2, y0 = o.y + y, y1 = y0 + alto;
    const v = (t, yy, uu, vv) => { FRISO.P.push(cx + tx * t + nx * 0.04, yy, cz + tz * t + nz * 0.04); FRISO.N.push(nx, 0, nz); FRISO.U.push(uu, vv); }, ua = (u0 || 0), ub = ua + largo / unidad;
    v(-h, y0, ua, 0); v(h, y0, ub, 0); v(h, y1, ub, 1); v(-h, y0, ua, 0); v(h, y1, ub, 1); v(-h, y1, ua, 1);
  }
  function texturaFriso() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#e9e4d8'; x.fillRect(0, 0, 128, 64);                         // metopa
    x.fillStyle = '#23407f'; x.fillRect(0, 6, 52, 50);                           // triglifo
    x.fillStyle = '#16294f'; for (const u of [9, 25, 41]) x.fillRect(u, 8, 4, 46);   // sus tres canales
    x.fillStyle = '#9c2a1c'; x.fillRect(0, 0, 128, 7); x.fillRect(0, 59, 128, 5);    // filetes rojos
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = V.anisotropia || 1; return t;
  }
  const COL = { dorica: [], jonica: [] };
  const columna = (orden, x, y, z, D, H, giro) => COL[orden].push([x, y, z, D, H, giro || 0]);

  // ---------- Piezas ----------
  // Todo se construye en ejes propios (a: largo, b: ancho) y luego se gira y se lleva a su sitio.
  function Obra(x, z, giro, y) {
    const o = { x, z, giro: giro || 0, y: y === undefined ? V.altura(x, z) : y, g: {} };
    o.a = (mat, geo) => { (o.g[mat] = o.g[mat] || []).push(poner(geo.index ? geo.toNonIndexed() : geo, x, o.y, z, o.giro)); return o; };
    o.col = (orden, a, h, b, D, H, g) => { const c = Math.cos(o.giro), s = Math.sin(o.giro); columna(orden, x + a * c + b * s, o.y + h, z - a * s + b * c, D, H, o.giro + (g || 0)); return o; };
    return o;
  }
  const OBRAS = [];
  const obra = (...a) => { const o = Obra(...a); OBRAS.push(o); return o; };
  // cota más baja del solar, para que el basamento no quede en el aire
  function solar(x, z, giro, L, W) { let y = 1e9, t = -1e9; const c = Math.cos(giro), s = Math.sin(giro); for (const [a, b] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const h = V.altura(x + a * c + b * s, z - a * s + b * c); y = Math.min(y, h); t = Math.max(t, h); } return [y, t]; }

  // Templo: gradas, columnas, cela, entablamento y cubierta a dos aguas. nF × nL columnas (0 en los lados: próstilo o anfipróstilo)
  function templo(op) {
    const { x, z, giro, L, W, nF, nL, D, Hc, orden } = op, [yb, yt] = op.cota !== undefined ? [op.cota, op.cota] : solar(x, z, giro, L, W), esc = 0.45 * (op.grada || 1), y0 = yt - yb + 0.05, o = obra(x, z, giro, yb);
    o.a('podio', caja(L + 3.2 * esc * 2, y0 + esc, W + 3.2 * esc * 2, 0, -0.6, 0)); o.a(op.piedra || 'marmol', caja(L + 1.6 * esc * 2, esc, W + 1.6 * esc * 2, 0, y0 + esc - 0.6, 0)); o.a(op.piedra || 'marmol', caja(L, esc, W, 0, y0 + 2 * esc - 0.6, 0));
    const ye = y0 + 3 * esc - 0.6, He = Hc * (orden === 'dorica' ? 0.315 : 0.24), m = D * 0.6;
    for (const s of [-1, 1]) for (let i = 0; i < nF; i++) o.col(orden, s * (L / 2 - m), ye, -W / 2 + m + (W - 2 * m) * i / (nF - 1), D, Hc, s > 0 ? 0 : Math.PI);
    for (const s of [-1, 1]) for (let i = 1; i < (nL || 0) - 1; i++) o.col(orden, -L / 2 + m + (L - 2 * m) * i / (nL - 1), ye, s * (W / 2 - m), D, Hc, Math.PI / 2);
    const pt = nL ? D * 2.6 : 0, pf = op.pronaos === undefined ? D * 2.9 : op.pronaos;   // pasillo del peristilo y pórticos
    o.a(op.piedra || 'marmol', caja(L - 2 * pf - 2 * m, Hc, W - 2 * pt - (nL ? 2 * m : 0.3), 0, ye, 0));
    o.a(op.piedra || 'marmol', caja(L - 0.15, He, W - 0.15, 0, ye + Hc, 0)); o.a(op.piedra || 'marmol', caja(L + 0.5, He * 0.16, W + 0.5, 0, ye + Hc + He, 0));
    if (orden === 'dorica') { const uf = (W - 2 * m) / (nF - 1) / 2, ul = (L - 2 * m) / (nL - 1) / 2, yf = ye + Hc + He * 0.5, hf = He * 0.48;
      for (const sg of [-1, 1]) { friso(o, sg * (L / 2 - 0.075), 0, sg * Math.PI / 2, W - 0.15, yf, hf, uf, 0.3 - (m - 0.075) / uf); friso(o, 0, sg * (W / 2 - 0.075), sg > 0 ? 0 : Math.PI, L - 0.15, yf, hf, ul, 0.3 - (m - 0.075) / ul); } }
    o.a(op.teja || 'tejaMarmol', dosAguas(L + 0.9, W + 0.9, ye + Hc + He * 1.16, op.pend || 13.5));
    o.alto = yb + ye + Hc + He; return o;
  }
  // Estoa: pórtico alargado, cerrado por detrás y abierto por delante (hacia -b). n columnas en el frente.
  function estoa(op) {
    const { x, z, giro, L, W, n, D, Hc, orden } = op, [yb, yt] = solar(x, z, giro, L, W), y0 = yt - yb + 0.3, o = obra(x, z, giro, yb), g = 0.6, He = Hc * 0.28;
    o.a('podio', caja(L + 1.2, y0, W + 1.2, 0, -0.5, 0)); o.a('caliza', caja(L, 0.3, W, 0, y0 - 0.5, 0)); const ye = y0 - 0.2;
    o.a('caliza', caja(L, Hc + He, g, 0, ye, W / 2 - g / 2)); for (const s of [-1, 1]) o.a('caliza', caja(g, Hc + He, W, s * (L / 2 - g / 2), ye, 0));
    for (let i = 0; i < n; i++) o.col(orden || 'dorica', -L / 2 + g + D + (L - 2 * g - 2 * D) * i / (n - 1), ye, -W / 2 + D * 0.6, D, Hc, -Math.PI / 2);
    if (op.interior) for (let i = 0; i < op.interior; i++) o.col('jonica', -L / 2 + L * (i + 0.5) / op.interior, ye, 0, D * 0.8, Hc + He * 0.6, -Math.PI / 2);
    o.a('caliza', caja(L, He, D * 1.1, 0, ye + Hc, -W / 2 + D * 0.6));
    if ((orden || 'dorica') === 'dorica') { const sp = (L - 2 * g - 2 * D) / (n - 1) / 2; friso(o, 0, -W / 2 + D * 0.05, Math.PI, L, ye + Hc + He * 0.5, He * 0.46, sp, 0.3 - (g + D) / sp); }
    if (op.fondo) o.a('caliza', caja(L, Hc + He, 0.5, 0, ye, W / 2 - op.fondo));   // tabique de las salas del fondo
    o.a('teja', dosAguas(L + 0.8, W + 1.0, ye + Hc + He, op.pend || 16)); o.alto = yb + ye + Hc + He; return o;
  }
  // Sala rectangular cerrada, con cubierta a dos o cuatro aguas
  function sala(op) {
    const { x, z, giro, L, W, H } = op, [yb, yt] = solar(x, z, giro, L, W), y0 = yt - yb + 0.3, o = obra(x, z, giro, yb);
    o.a('podio', caja(L + 0.8, y0, W + 0.8, 0, -0.5, 0)); o.a(op.piedra || 'caliza', caja(L, H, W, 0, y0 - 0.5, 0));
    o.a(op.teja || 'teja', op.cuatro ? poner(piramide(L + 0.9, W + 0.9, 0, op.cumbre || W * 0.2, 0), 0, y0 - 0.5 + H, 0) : dosAguas(L + 0.8, W + 0.8, y0 - 0.5 + H, op.pend || 16)); o.alto = yb + y0 + H; return o;
  }

  V.construirEdificios = function (ctx) {
    const baja = ctx.calidad === 'baja', G = V.gEdificios = new THREE.Group(); G.name = 'edificios'; ctx.scene.add(G);
    const MAT = {
      marmol: V.matSillar({ color: [0.86, 0.84, 0.79], alto: 0.52, ancho: 1.35, junta: 0.005, vario: 0.05, relieve: 0.3, rug: 0.55, marmol: true }),
      caliza: V.matSillar({ color: [0.70, 0.62, 0.47], alto: 0.48, ancho: 1.2, junta: 0.012, vario: 0.16, relieve: 0.8 }),
      podio: V.matSillar({ color: [0.58, 0.52, 0.41], alto: 0.55, ancho: 1.3, junta: 0.016, vario: 0.22, relieve: 1.2 }),
      muro: V.matSillar({ color: [0.63, 0.56, 0.43], alto: 0.6, ancho: 1.5, junta: 0.016, vario: 0.2, relieve: 1.1 }),
      teja: V.matTeja(baja),
      tejaMarmol: V.matSillar({ color: [0.84, 0.82, 0.77], alto: 0.75, ancho: 0.62, junta: 0.03, vario: 0.08, relieve: 0.5, rug: 0.6, doble: true, marmol: true }),
      madera: V.matSillar({ color: [0.34, 0.24, 0.15], alto: 0.22, ancho: 3, junta: 0.012, vario: 0.3, relieve: 0.8, doble: true }),
      eleusis: V.matSillar({ color: [0.20, 0.22, 0.27], alto: 0.55, ancho: 1.4, junta: 0.006, vario: 0.08, relieve: 0.3, rug: 0.6 }),
      bronce: new THREE.MeshStandardMaterial({ color: 0x8a6a36, roughness: 0.45, metalness: 0.75 }),
      casa: V.matCasa(),
    };
    // Sillares del Meneleo: la memoria da bloques de hasta 1,50 m de largo y 0,65 de alto, muy bien ajustados
    MAT.meneleo = V.matSillar({ color: [0.66, 0.60, 0.48], alto: 0.65, ancho: 1.4, junta: 0.008, vario: 0.2, relieve: 0.9 });
    // Mampostería de piedra menuda sin labrar (cercas y muretes)
    MAT.mampuesto = V.matSillar({ color: [0.52, 0.49, 0.43], alto: 0.26, ancho: 0.42, junta: 0.028, vario: 0.5, relieve: 2.0, rug: 1 });
    const E = V.EDIFICIOS = {};
    const anota = (id, o, extra) => { E[id] = Object.assign({ x: o.x, z: o.z, y: o.alto || o.y }, extra); return o; };
    const L = V.LUGARES;   // posiciones (src/datos.js)

    // Meneleo (Terapne): plataforma de 16,60 × 23,80 m y al menos 5 m de alto, con rampa; encima, un pequeño edificio del siglo V a. C.
    // del que no se conoce la forma (Wace, Thompson y Droop, BSA 15). La plataforma se orienta con los puntos cardinales (supuesto).
    { const [x, z] = V.geo(...L.meneleo), y = V.altura(x, z) - 0.5, o = obra(x, z, 0, y);
      o.a('meneleo', caja(23.8, 5.5, 16.6, 0, 0, 0)); o.a('meneleo', caja(25.4, 1.6, 18.2, 0, 0, 0));
      { const g = new THREE.BoxGeometry(11, 0.5, 3.4); g.rotateZ(Math.atan2(5.2, 11)); g.translate(-17.2, 2.6, -6); o.a('podio', g); }      // rampa por el oeste
      o.a('caliza', caja(8.5, 0.35, 5.6, 0, 5.5, 0)); o.a('caliza', caja(7.6, 3.6, 4.8, 0, 5.85, 0)); o.a('teja', dosAguas(8.6, 5.8, 9.45, 15)); o.alto = y + 11; anota('meneleo', o); }

    // Santuario de Ártemis Ortia: templo dórico pequeño del siglo VI a. C. (probablemente con dos columnas entre antas) y, enfrente, al este, el altar.
    // Las medidas del templo no se han podido leer en la memoria: son aproximadas.
    { const p0 = V.CAUCE.getPoint(0.305), x = p0.x - 85, z = p0.z, y = V.altura(x, z), o = obra(x, z, 0, y);   // en la orilla derecha, aldea de Limnas
      o.a('podio', caja(17.6, 0.6, 8.3, 0, -0.2, 0)); o.a('caliza', caja(13.0, 4.6, 7.2, -1.9, 0.4, 0)); o.a('caliza', caja(16.6, 1.2, 7.4, 0, 5.0, 0));
      for (const b of [-1.4, 1.4]) o.col('dorica', 6.9, 0.4, b, 0.78, 4.6, 0); for (const b of [-3.3, 3.3]) o.a('caliza', caja(3.6, 4.6, 0.6, 6.4, 0.4, b));
      friso(o, 8.31, 0, Math.PI / 2, 7.4, 5.55, 0.6, 1.2, 0.2); o.a('teja', dosAguas(17.2, 8.0, 6.2, 15));
      o.a('caliza', caja(2.6, 1.2, 9.0, 27, 0, 0)); o.a('podio', caja(4.0, 0.25, 10.4, 27, 0, 0));                                             // altar (2,60 m de ancho)
      for (const s of [-1, 1]) o.a('mampuesto', caja(46, 1.3, 0.6, 9, 0, s * 15)); o.a('mampuesto', caja(0.6, 1.3, 30.6, -14, 0, 0));                 // cerca del recinto (supuesta)
      o.alto = y + 8; anota('ortia', o); }

    // Gran altar junto al Eurotas: plataforma de 23,60 × 6,60 m y 1,90 m de alto (Dickins, BSA 12). Lugar aproximado, en la orilla.
    { const p = V.CAUCE.getPoint(0.22), t = V.CAUCE.getTangent(0.22), x = p.x - 45, z = p.z, y = V.altura(x, z) - 0.3, o = obra(x, z, Math.atan2(t.x, t.z) + Math.PI / 2, y);
      o.a('caliza', caja(23.6, 1.9, 6.6, 0, 0, 0)); o.a('podio', caja(24.4, 0.5, 7.4, 0, 0, 0)); o.alto = y + 5; anota('altar', o); }

    // Atenea Calcieco, en la acrópolis: existía en el siglo V a. C. (lo cita Tucídides), pero sus restos son mínimos. Solo se señala con un
    // recinto bajo y un edificio pequeño de forma supuesta.
    { let bx = 0, bz = 0, by = -1e9; for (let x = -260; x <= 260; x += 20) for (let z = -260; z <= 260; z += 20) { const h = V.altura(x, z); if (h > by) { by = h; bx = x; bz = z; } }
      const o = obra(bx, bz, 0, by - 0.3); o.a('podio', caja(12.6, 0.6, 7.6, 0, 0, 0)); o.a('caliza', caja(11, 3.8, 6.2, 0, 0.6, 0)); o.a('teja', dosAguas(11.9, 7.0, 4.4, 15)); o.alto = by + 8; anota('calcieco', o);
      E.acropolis = { x: bx - 60, z: bz + 40, y: V.altura(bx - 60, bz + 40) + 6 }; E.teatro = { x: bx - 90, z: bz + 150, y: V.altura(bx - 90, bz + 150) + 6 }; E.agora = { x: bx + 180, z: bz + 330, y: V.altura(bx + 180, bz + 330) + 6 }; }

    // ---------- Mallas ----------
    const junta = {}; OBRAS.forEach(o => { for (const k in o.g) (junta[k] = junta[k] || []).push(...o.g[k]); });
    for (const k in junta) G.add(malla(junta[k], MAT[k]));
    for (const orden of ['dorica', 'jonica']) {
      const L = COL[orden], m = new THREE.InstancedMesh(orden === 'dorica' ? columnaDorica(baja) : columnaJonica(baja), MAT.marmol, L.length), o3 = new THREE.Object3D();
      L.forEach((c, i) => { o3.position.set(c[0], c[1], c[2]); o3.scale.set(c[3], c[4], c[3]); o3.rotation.y = c[5]; o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); });
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m);
    }

    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(FRISO.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(FRISO.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(FRISO.U, 2));
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: texturaFriso(), roughness: 0.8, side: THREE.DoubleSide })); m.receiveShadow = true; G.add(m); }

    // ---------- Casas (hipótesis): aldeas separadas, sin muralla ----------
    { const r = V.semilla(911), libre = [], ALDEAS = [[E.acropolis.x - 330, E.acropolis.z - 230, 250], [E.ortia.x - 230, E.ortia.z + 40, 230], [E.agora.x - 60, E.agora.z + 430, 270], [E.agora.x + 420, E.agora.z + 260, 240]];
      V.ALDEAS = ALDEAS; const cw = 10.5, cl = 9;
      for (const [ax, az, rad] of ALDEAS) { const ang = (V.hash(ax, az) - 0.5) * 1.2, c = Math.cos(ang), s2 = Math.sin(ang);
        for (let i = -28; i < 28; i++) for (let j = -32; j < 32; j++) { const u = r(), v = r(), t = r(); if (((i % 4) + 4) % 4 === 0 || ((j % 4) + 4) % 4 === 0) continue;
          const a = (i + 0.5) * cw, b = (j + 0.5) * cl, px = ax + a * c + b * s2, pz = az - a * s2 + b * c, d = Math.hypot(px - ax, pz - az) + V.fbm(px / 70, pz / 70) * 70; if (d > rad || t < 0.25 + 0.6 * V.paso(rad * 0.35, rad, d)) continue;
          let cerca = false; for (const k in E) if (Math.hypot(px - E[k].x, pz - E[k].z) < 45) cerca = true; if (cerca || V.dRio(px, pz) < 70) continue;
          const y0 = V.altura(px, pz), p1 = Math.abs(V.altura(px + 6, pz) - y0) + Math.abs(V.altura(px, pz + 6) - y0); if (p1 > 3.4) continue;
          libre.push([px, y0 - 1.6, pz, cw * (0.9 + 0.1 * u), 2.6 + v * v * 1.6 + 1.6, cl * (0.86 + 0.14 * v), ang, u]); } }
      const cuerpo = new THREE.BoxGeometry(1, 1, 1); cuerpo.translate(0, 0.5, 0); const cub = dosAguas(1.06, 1.08, 1, 20); cub.scale(1, 1, 1);
      const mc = new THREE.InstancedMesh(cuerpo.toNonIndexed(), MAT.casa, libre.length), mt = new THREE.InstancedMesh(cub, MAT.teja, libre.length), o3 = new THREE.Object3D(), col = new THREE.Color();
      libre.forEach((c, i) => { o3.position.set(c[0], c[1], c[2]); o3.rotation.y = c[6]; o3.scale.set(c[3], c[4], c[5]); o3.updateMatrix(); mc.setMatrixAt(i, o3.matrix); mc.setColorAt(i, col.setScalar(0.82 + 0.36 * c[7]));
        o3.scale.set(c[3], c[5] * 0.55, c[5]); o3.position.y = c[1] + c[4] - c[5] * 0.55; o3.updateMatrix(); mt.setMatrixAt(i, o3.matrix); });
      for (const m of [mc, mt]) { m.castShadow = !baja; m.receiveShadow = true; m.frustumCulled = false; G.add(m); } V.NCASAS = libre.length; }
  };
})(window.ESPARTA);
