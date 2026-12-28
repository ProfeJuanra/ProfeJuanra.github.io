// Edificios de la Atenas de hacia 400 a. C. Cada uno lleva en EDIFICIOS su sitio, sus medidas y de dónde salen.
// Lo que no se conoce (alzados, cubiertas, casas) se resuelve con formas sencillas y se declara en las fichas.
// Coordenadas: las que da Wikipedia en inglés para cada monumento, pasadas a metros con V.geo (±10 m o más).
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
      caliza: V.matSillar({ color: [0.70, 0.62, 0.47], alto: 0.48, ancho: 1.2, junta: 0.012, vario: 0.24, relieve: 1.1, chorreo: 0.22 }),
      podio: V.matSillar({ color: [0.58, 0.52, 0.41], alto: 0.55, ancho: 1.3, junta: 0.018, vario: 0.32, relieve: 1.7, chorreo: 0.3 }),
      muro: V.matSillar({ color: [0.63, 0.56, 0.43], alto: 0.56, ancho: 1.35, junta: 0.02, vario: 0.34, relieve: 1.8, chorreo: 0.34 }),
      teja: V.matTeja(baja),
      tejaMarmol: V.matSillar({ color: [0.84, 0.82, 0.77], alto: 0.75, ancho: 0.62, junta: 0.03, vario: 0.08, relieve: 0.5, rug: 0.6, doble: true, marmol: true }),
      madera: V.matSillar({ color: [0.34, 0.24, 0.15], alto: 0.22, ancho: 3, junta: 0.012, vario: 0.3, relieve: 0.8, doble: true }),
      eleusis: V.matSillar({ color: [0.20, 0.22, 0.27], alto: 0.55, ancho: 1.4, junta: 0.006, vario: 0.08, relieve: 0.3, rug: 0.6 }),
      bronce: new THREE.MeshStandardMaterial({ color: 0x8a6a36, roughness: 0.45, metalness: 0.75 }),
      casa: V.matCasa(baja, false),
      casaFronton: V.matCasa(baja, true),
      tejaCasa: V.matTeja(baja, 4.6),
    };
    const R = V.GIRO_ACRO, A = (u, v) => V.acro(u, v), E = V.EDIFICIOS = {};
    const anota = (id, o, extra) => { E[id] = Object.assign({ x: o.x, z: o.z, y: o.alto || o.y }, extra); return o; };

    // ================= ACRÓPOLIS =================
    // Muro: cinta de unos 5 m de grueso sobre el contorno, desde la ladera hasta el antepecho
    { const C = V.CONTORNO_ACRO, n = C.length, P = [], tri = (a, b, c) => P.push(...a, ...b, ...c), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); }, an = V.ANCHO_MURO - 0.4;
      const fuera = C.map((p, i) => { const a = C[(i + n - 1) % n], b = C[(i + 1) % n], e1 = [p[0] - a[0], p[1] - a[1]], e2 = [b[0] - p[0], b[1] - p[1]], l1 = Math.hypot(...e1), l2 = Math.hypot(...e2), nx = e1[1] / l1 + e2[1] / l2, ny = -e1[0] / l1 - e2[0] / l2, l = Math.hypot(nx, ny); return [p[0] + nx / l * an, p[1] + ny / l * an]; });
      // el contorno va en sentido horario visto desde arriba: se comprueba el lado de fuera con la distancia al contorno
      const signo = V.dAcro(...A(...fuera[0])) > 0 ? 1 : -1; if (signo < 0) fuera.forEach((q, i) => { q[0] = 2 * C[i][0] - q[0]; q[1] = 2 * C[i][1] - q[1]; });
      const sub = 6;
      for (let i = 0; i < n; i++) for (let k = 0; k < sub; k++) {
        const t0 = k / sub, t1 = (k + 1) / sub, j = (i + 1) % n, mez = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const i0 = mez(C[i], C[j], t0), i1 = mez(C[i], C[j], t1), o0 = mez(fuera[i], fuera[j], t0), o1 = mez(fuera[i], fuera[j], t1);
        const W = (q, y) => { const [x, z] = A(q[0], q[1]); return [x, y, z]; }, top = q => V.cotaAcro(q[0]) + 1.3 * V.paso(-172, -150, q[0]), pie = q => V.cotaAcro(q[0]) - V.altoMuro(q[0], q[1]) - 3;
        quad(W(o0, pie(o0)), W(o1, pie(o1)), W(o1, top(o1)), W(o0, top(o0)));          // paramento exterior
        quad(W(o0, top(o0)), W(o1, top(o1)), W(i1, top(i1)), W(i0, top(i0)));          // coronación
        quad(W(i1, V.cotaAcro(i1[0]) - 0.3), W(i0, V.cotaAcro(i0[0]) - 0.3), W(i0, top(i0)), W(i1, top(i1)));  // antepecho hacia dentro
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      // caras hacia fuera: si la primera normal apunta hacia el centro, se invierte el orden
      const nrm = g.attributes.normal, p0 = g.attributes.position; if (nrm.getX(0) * (p0.getX(0)) + nrm.getZ(0) * (p0.getZ(0) + 20) < 0) { const a = p0.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } g.computeVertexNormals(); }
      const m = new THREE.Mesh(g, MAT.muro); m.castShadow = m.receiveShadow = true; G.add(m);
    }
    // Partenón: estilóbato de 69,5 × 30,9 m, 8 × 17 columnas dóricas; 13,72 m hasta lo alto del entablamento
    { const [x, z] = A(0, 0); anota('partenon', templo({ x, z, giro: R, L: 69.5, W: 30.9, nF: 8, nL: 17, D: 1.9, Hc: 10.43, orden: 'dorica', cota: V.cotaAcro(0) - 0.6 })); }
    // Erecteion: templo jónico de planta irregular. Medidas aproximadas (no figuran en la fuente consultada).
    { const [x, z] = A(-12, -64), y = V.cotaAcro(-12) - 0.4, o = obra(x, z, R, y);
      o.a('marmol', caja(22.5, 0.8, 11.8, 0, 0, 0)); o.a('marmol', caja(20.5, 7.4, 10.4, 0, 0.8, 0)); o.a('marmol', caja(21.2, 1.3, 11.2, 0, 8.2, 0)); o.a('eleusis', caja(21.3, 0.55, 11.3, 0, 8.75, 0)); o.a('tejaMarmol', dosAguas(21.8, 11.9, 9.5, 14));
      for (let i = 0; i < 6; i++) o.col('jonica', 11.6, 0.8, -4.6 + i * 1.84, 0.7, 6.6, 0);                                   // pórtico este, de seis columnas
      o.a('marmol', caja(7.4, 0.7, 10.6, -7.6, -3.0, -10.4)); for (let i = 0; i < 4; i++) o.col('jonica', -10.6 + i * 2.0, -2.3, -14.6, 0.82, 7.6, -Math.PI / 2); for (const a of [-10.6, -4.6]) o.col('jonica', a, -2.3, -11.6, 0.82, 7.6, -Math.PI / 2);
      o.a('marmol', caja(7.6, 1.2, 10.4, -7.6, 5.3, -10.4)); o.a('tejaMarmol', poner(dosAguas(10.6, 7.9, 0, 14), -7.6, 6.5, -10.4, Math.PI / 2));   // pórtico norte, más bajo
      o.a('marmol', caja(5.6, 1.8, 3.6, -7.0, 0.8, 7.0)); for (const [a, b] of [[-9.2, 8.4], [-7.7, 8.4], [-6.3, 8.4], [-4.8, 8.4], [-9.2, 6.4], [-4.8, 6.4]]) o.a('marmol', caja(0.62, 2.3, 0.5, a, 2.6, b)); o.a('marmol', caja(5.9, 0.5, 3.9, -7.0, 4.9, 7.0));   // tribuna de las cariátides (seis figuras, aquí simples pilares)
      anota('erecteion', o, { y: y + 10 }); }
    // Propíleos (437-432 a. C.): cuerpo central con seis columnas dóricas a cada lado y dos alas. Medidas aproximadas.
    { const [x, z] = A(-138, -14), y = V.cotaAcro(-150) - 2.2, o = obra(x, z, R, y);
      o.a('podio', caja(26, 3.0, 22, 0, -2.6, 0)); o.a('marmol', caja(25, 0.5, 21.5, 0, 0.4, 0));
      for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) o.col('dorica', s * 11.6, 0.9, -8.9 + i * 3.56, 1.56, 8.6, s > 0 ? 0 : Math.PI); o.a('marmol', caja(1.1, 8.6, 5.2, 4.2, 0.9, s * 8.2)); }
      for (const b of [-8.4, 8.4]) o.a('marmol', caja(23, 8.6, 1.2, 0, 0.9, b)); for (const b of [-3.4, 3.4]) o.a('marmol', caja(1.1, 8.6, 2.4, 4.2, 0.9, b));
      o.a('marmol', caja(24.6, 2.6, 19.4, 0, 9.5, 0)); o.a('tejaMarmol', dosAguas(25.4, 20.2, 12.1, 13.5));
      for (const sg of [-1, 1]) friso(o, sg * 12.3, 0, sg * Math.PI / 2, 19.4, 10.8, 1.2, 1.78, 0.3 - 0.8 / 1.78);
      for (const s of [-1, 1]) { o.a('marmol', caja(12, 6.4, 9.4, -5.5, 0.4, s * 15.6)); o.a('tejaMarmol', poner(piramide(12.6, 10, 0, 1.6, 0), -5.5, 6.8, s * 15.6)); for (let i = 0; i < 3; i++) o.col('dorica', -9.2 + i * 3.6, 0.9, s * 10.3, 1.05, 5.8, s * Math.PI / 2); }
      anota('propileos', o, { y: y + 14 }); }
    // Templo de Atenea Niké: 8 × 5,5 m y 7 m de alto; cuatro columnas jónicas delante y cuatro detrás, sobre su bastión
    { const [x, z] = A(-158, 12), y = V.cotaAcro(-158) + 0.2, o = obra(x, z, R, y); o.a('muro', caja(11.5, 11, 9.5, 0, -10.6, 0));
      o.a('marmol', caja(8.6, 0.5, 6.1, 0, 0.3, 0)); o.a('marmol', caja(5.2, 4.2, 4.6, 0, 0.8, 0)); o.a('marmol', caja(8.1, 1.0, 5.6, 0, 5.0, 0)); o.a('tejaMarmol', dosAguas(8.5, 6.0, 6.0, 14));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) o.col('jonica', s * 3.7, 0.8, -2.25 + i * 1.5, 0.53, 4.2, s > 0 ? 0 : Math.PI);
      anota('nike', o, { y: y + 9 }); }
    // Atenea Prómacos: bronce de Fidias, unos 9 m con su base de 1,5 m. Se representa solo el volumen.
    { const [x, z] = V.geo(37.97167, 23.72583), y = V.altura(x, z), o = obra(x, z, R + Math.PI, y); o.a('marmol', caja(5.26, 1.5, 5.26, 0, 0, 0));
      const cu = new THREE.CylinderGeometry(0.62, 1.05, 5.6, 14); cu.translate(0, 4.3, 0); o.a('bronce', cu); const ca = new THREE.SphereGeometry(0.52, 14, 10); ca.translate(0, 7.55, 0); o.a('bronce', ca);
      const la = new THREE.CylinderGeometry(0.06, 0.07, 8.2, 6); la.translate(1.25, 5.6, 0.2); o.a('bronce', la); const es = new THREE.CylinderGeometry(1.0, 1.0, 0.12, 18); es.rotateZ(Math.PI / 2); es.translate(-1.1, 4.0, 0.2); o.a('bronce', es);
      anota('promacos', o, { y: y + 10 }); }
    // Santuario de Ártemis Brauronia: pórtico de unos 38 × 6,8 m ante el muro sur, con dos alas de 9,3 m
    { const [x0, z0] = V.geo(37.9715, 23.7255), [u] = V.enAcro(x0, z0), [x, z] = A(u, 30); const o = estoa({ x, z, giro: R + Math.PI, L: 38, W: 6.8, n: 10, D: 0.69, Hc: 4.55 }); for (const s of [-1, 1]) o.a('caliza', caja(6.8, 5.4, 9.3, s * 15.6, 0.1, 6.4)); anota('brauronion', o); }

    // ================= LADERA SUR =================
    // Odeón de Pericles (hacia 435 a. C.): cimientos de 62,40 × 68,60 m; cubierta piramidal sobre 90 pilares. Alturas supuestas.
    { const [x, z] = V.geo(37.9706, 23.7287); anota('odeon', sala({ x, z, giro: R, L: 68.6, W: 62.4, H: 8, cuatro: true, cumbre: 13, teja: 'madera' })); }
    // Teatro de Dioniso: en el siglo V a. C., gradas de madera (ikria) en la ladera, orquestra y escena de madera. Forma supuesta.
    { const [x, z] = V.geo(37.97034, 23.727784), c = [x, z + 16], y = V.altura(c[0], c[1]) + 0.3, o = obra(c[0], c[1], 0, y), ring = new THREE.CylinderGeometry(12, 12, 0.3, 40); ring.translate(0, 0, 0); o.a('podio', ring);
      for (let k = 0; k < 16; k++) { const r = 15 + k * 1.9, n = Math.round(r * 1.9); for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) / n * Math.PI, px = Math.cos(a) * r, pz = Math.sin(a) * r, h = V.altura(c[0] + px, c[1] + pz) - y; o.a('madera', poner(caja(Math.PI * r / n * 0.96, 0.42, 0.55, 0, 0, 0), px, Math.max(h, k * 0.55), pz, -a + Math.PI / 2)); } }
      o.a('madera', caja(24, 4.2, 5, 0, 0, 16)); o.a('teja', poner(dosAguas(24.6, 5.8, 0, 14), 0, 4.2, 16)); anota('teatro', o, { y: y + 12 }); }

    // ================= ÁGORA =================
    // Hefestión (449-415 a. C.): 13,71 × 31,78 m, 6 × 13 columnas dóricas
    { const [x, z] = V.geo(37.975617, 23.721392); anota('hefestion', templo({ x, z, giro: 0, L: 31.78, W: 13.71, nF: 6, nL: 13, D: 1.02, Hc: 5.7, orden: 'dorica' })); }
    // Estoa Pecile (años 460 a. C.): 12,6 m de fondo y al menos 46 de largo; columnata dórica y jónica interior. Abierta al sur.
    { const [x, z] = V.geo(37.9763, 23.7230); anota('pecile', estoa({ x, z, giro: Math.PI, L: 46, W: 12.6, n: 22, D: 0.8, Hc: 5.2, interior: 10 })); }
    // Estoa Real o Basileios: 17,72 × 7,18 m, ocho columnas dóricas (fustes de 0,58 m). Abierta al este.
    { const [x, z] = V.geo(37.9761, 23.7223); anota('basileios', estoa({ x, z, giro: -Math.PI / 2, L: 17.72, W: 7.18, n: 8, D: 0.58, Hc: 3.6, interior: 4 })); }
    // Estoa de Zeus Eleuterio (425-410 a. C.): 43,56 × 10,73 m, con dos alas adelantadas. Abierta al este.
    { const [x, z] = V.geo(37.9757, 23.7221), o = estoa({ x, z, giro: -Math.PI / 2, L: 43.56, W: 10.73, n: 14, D: 0.85, Hc: 5.4, interior: 7 });
      for (const s of [-1, 1]) { o.a('caliza', caja(10.5, 1.5, 0.95, s * 16.5, 5.5, -9.9)); for (const q of [-1, 1]) o.a('caliza', caja(0.6, 6.9, 5.2, s * 16.5 + q * 4.95, 0.1, -7.6)); o.a('caliza', caja(10.5, 0.3, 5.4, s * 16.5, -0.2, -7.6)); o.a('teja', poner(dosAguas(7.4, 11.3, 0, 16), s * 16.5, 7.0, -8.0, Math.PI / 2)); for (let i = 0; i < 4; i++) o.col('dorica', s * 16.5 - 4.2 + i * 2.8, 0.1, -9.9, 0.85, 5.4, -Math.PI / 2); friso(o, s * 16.5, -10.4, Math.PI, 10.5, 6.25, 0.7, 1.4, 0.3 - 1.05 / 1.4); }
      anota('zeus', o); }
    // Altar de los Doce Dioses (522/521 a. C.): recinto de unos 9,5 m de lado; desde aquí se medían las distancias
    { const [x, z] = V.geo(37.9758, 23.7228), y = V.altura(x, z), o = obra(x, z, 0, y); for (const s of [-1, 1]) { o.a('caliza', caja(9.5, 1.25, 0.3, 0, 0, s * 4.6)); o.a('caliza', caja(0.3, 1.25, 9.5, s * 4.6, 0, 0)); } o.a('caliza', caja(3.2, 1.1, 1.6, 0, 0, 0)); anota('altar', o, { y: y + 3 }); }
    // Buleuterio Viejo (23,5 × 23,8 m), Buleuterio Nuevo (17,5 × 22,5 m, finales del siglo V) y Tholos. Sitio aproximado, en el lado oeste.
    { const [x, z] = V.geo(37.975214, 23.722077); anota('buleuterio', sala({ x, z, giro: 0, L: 23.5, W: 23.8, H: 7, cuatro: true, cumbre: 4.5 }));
      anota('buleuterioNuevo', sala({ x: x - 27, z: z + 2, giro: Math.PI / 2, L: 22.5, W: 17.5, H: 7.5, pend: 15 })); V.XB = [x, z]; }
    { const x = V.XB[0] - 3, z = V.XB[1] + 30, y = V.altura(x, z), o = obra(x, z, 0, y), r = 9.15, mu = new THREE.CylinderGeometry(r, r, 5.2, 36); mu.translate(0, 2.6, 0); o.a('caliza', mu); const te = new THREE.ConeGeometry(r + 0.5, 4.2, 36); te.translate(0, 7.3, 0); const tq = te.toNonIndexed(); tq.computeVertexNormals(); o.a('teja', tq); o.alto = y + 8; anota('tholos', o); }
    // Estrategeion (identificación dudosa): solo se señala el lugar que da la fuente
    { const [x, z] = V.geo(37.974690, 23.721632); E.estrategeion = { x, z, y: V.altura(x, z) + 6 }; }
    // Estoa Sur I (finales del siglo V): 80,45 × 14,89 m; 45 columnas dóricas delante y quince salas al fondo. Abierta al norte.
    { const [x, z] = V.geo(37.9744, 23.7231); anota('estoaSur', estoa({ x, z, giro: 0, L: 80.45, W: 14.89, n: 45, D: 0.53, Hc: 4.0, interior: 22, fondo: 5.2 })); }

    // ================= PNYX Y AREÓPAGO =================
    // Pnyx, segundo periodo (404/403 a. C., Kourouniotes y Thompson 1932): el auditorio se invierte. Un muro de contención curvo, escalonado,
    // sostiene al norte un terraplén; la asamblea mira ladera arriba, hacia la tribuna. Superficie: unos 2600 m² (radio de unos 41 m si fuera
    // un semicírculo). El alto del muro, la forma exacta y el lugar de la tribuna son supuestos (los excavadores la sitúan «arbitrariamente»).
    { const [x, z] = V.geo(37.971667, 23.719444), y = V.altura(x, z), Rp = 41, P = [], tri = (a, b, c) => P.push(...a, ...b, ...c), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
      // dirección ladera abajo (hacia la ciudad)
      let gx = V.altura(x - 25, z) - V.altura(x + 25, z), gz = V.altura(x, z - 25) - V.altura(x, z + 25); const gl = Math.hypot(gx, gz) || 1; gx /= gl; gz /= gl;
      const n = 28, borde = [], yb = y + 0.6, T = [];
      for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + k / n * Math.PI, dx = Math.cos(a) * gx - Math.sin(a) * gz, dz = Math.sin(a) * gx + Math.cos(a) * gz, px = x + dx * Rp, pz = z + dz * Rp, suelo = V.altura(px, pz); borde.push([px, pz, suelo, Math.max(suelo + 0.6, yb + 1.2 * Math.cos(a)), dx, dz]); }
      for (let k = 0; k < n; k++) { const a = borde[k], b = borde[k + 1];
        T.push(x, yb, z, b[0], b[3], b[1], a[0], a[3], a[1]);                                                   // suelo del auditorio (terraplén)
        for (let e = 0; e < 3; e++) { const r0 = 1 + e * 0.022, r1 = 1 + (e + 1) * 0.022, q = (v, r) => [x + (v[0] - x) * r, z + (v[1] - z) * r], h0 = e => a[2] - 1 + (a[3] - a[2] + 1) * (1 - e / 3), h1 = e => b[2] - 1 + (b[3] - b[2] + 1) * (1 - e / 3);
          const A0 = q(a, r0), B0 = q(b, r0), A1 = q(a, r1), B1 = q(b, r1);
          quad([A0[0], h0(e), A0[1]], [B0[0], h1(e), B0[1]], [B1[0], h1(e), B1[1]], [A1[0], h0(e), A1[1]]);          // huella del escalón
          quad([A1[0], h0(e), A1[1]], [B1[0], h1(e), B1[1]], [B1[0], h1(e + 1) - (e === 2 ? 3 : 0), B1[1]], [A1[0], h0(e + 1) - (e === 2 ? 3 : 0), A1[1]]); } }   // contrahuella
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, V.matSillar({ color: [0.56, 0.53, 0.47], alto: 0.6, ancho: 1.6, junta: 0.016, vario: 0.2, relieve: 1.1, doble: true })); m.castShadow = m.receiveShadow = true; G.add(m);
      { const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); gt.computeVertexNormals(); const mt = new THREE.Mesh(gt, new THREE.MeshStandardMaterial({ color: 0x8f7a58, roughness: 1, side: THREE.DoubleSide })); mt.receiveShadow = true; G.add(mt); }
      const o = obra(x - gx * 6, z - gz * 6, Math.atan2(gx, gz), yb - 0.2); o.a('podio', caja(6, 1.0, 4, 0, 0, 0)); o.a('podio', caja(3, 0.9, 2.4, 0, 1.0, 0)); E.pnyx = { x, z, y: y + 9 }; }
    { const [x, z] = V.geo(37.97222, 23.72361); E.areopago = { x, z, y: V.altura(x, z) + 8 }; }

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

    // ---------- Vía Panatenaica: del Dipilón al pie de la Acrópolis, cruzando el Ágora en diagonal ----------
    { const pts = [V.geo(37.97833, 23.71889), [-520, -640], [-372, -540], [-300, -420], [-250, -330], V.geo(37.97349, 23.72489), [-175, -150], [-196, -66], A(-176, -8)].map(p => new THREE.Vector3(p[0], 0, p[1]));
      const cur = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = 220, P = [], I = [], an = 5, UVv = [], su = baja ? '-p' : '';
      for (let i = 0; i <= n; i++) { const p = cur.getPoint(i / n), t = cur.getTangent(i / n), nx = -t.z, nz = t.x, l = Math.hypot(nx, nz) || 1; for (const s of [-1, 1]) { const x = p.x + nx / l * an * s, z = p.z + nz / l * an * s; P.push(x, V.altura(x, z) + 0.22, z); UVv.push(x / 3.2, z / 3.2); } if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVv, 2)); g.setIndex(I); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xe8dcc4, map: V.textura('assets/texturas/grava' + su + '.webp', { color: true, medio: 'rgb(170,155,130)' }), normalMap: V.textura('assets/texturas/grava-n' + su + '.webp', { medio: 'rgb(128,128,255)' }), roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); m.receiveShadow = true; G.add(m); V.VIA = cur; }

    // ---------- Caserío (hipótesis): casas de adobe con cubierta de teja, donde no hay edificios ni espacios públicos ----------
    { const r = V.semilla(403), libre = [], ocup = (x, z) => {
        if (V.dAcro(x, z) < 55) return true;
        if (x > -440 && x < -250 && z > -560 && z < -300) return true;                                  // plaza del Ágora y sus edificios
        if (Math.hypot(x + 457, z + 457) < 55) return true;                                              // colina del Hefestión
        for (const k in E) if (Math.hypot(x - E[k].x, z - E[k].z) < (k === 'pnyx' ? 95 : k === 'areopago' ? 55 : k === 'odeon' ? 62 : k === 'teatro' ? 60 : 26)) return true;
        const t = V.VIA.getPoint(0); void t; for (let i = 0; i <= 40; i++) { const p = V.VIA.getPoint(i / 40); if (Math.hypot(x - p.x, z - p.z) < 14) return true; }
        return false; };
      // Manzanas: en cada barrio (celdas de 150 m) las casas siguen una misma orientación y se agrupan dejando calles
      const RB = baja ? 620 : 900, cw = 10.5, cl = 9;
      for (let bx = -8; bx < 6; bx++) for (let bz = -8; bz < 6; bz++) {
        const ox = bx * 150 + 30, oz = bz * 150 - 20, ang = (V.hash(bx * 3 + 1, bz * 7 + 2) - 0.5) * 1.1, c = Math.cos(ang), s2 = Math.sin(ang), ni = 3 + (V.hash(bx, bz) * 3 | 0), nj = 3 + (V.hash(bz + 9, bx) * 2 | 0);
        for (let i = -9; i < 9; i++) for (let j = -10; j < 10; j++) {
          const u = r(), v = r(), t = r(); if (((i % ni) + ni) % ni === 0 || ((j % nj) + nj) % nj === 0) continue;
          const a = (i + 0.5) * cw, b = (j + 0.5) * cl; if (Math.abs(a) > 75 || Math.abs(b) > 75) continue;
          const px = ox + a * c + b * s2, pz = oz - a * s2 + b * c, d = Math.hypot(px + 230, pz + 230); if (d > RB || t < 0.06 + 0.8 * V.paso(RB * 0.62, RB, d + (V.fbm(px / 90, pz / 90)) * 160)) continue;
          if (ocup(px, pz)) continue;
          const y0 = V.altura(px, pz), p1 = Math.abs(V.altura(px + 6, pz) - y0) + Math.abs(V.altura(px, pz + 6) - y0); if (p1 > 3.4) continue;
          libre.push([px, y0 - 1.6, pz, cw * (0.9 + 0.1 * u), 2.8 + v * v * 3.4 + 1.6, cl * (0.86 + 0.14 * v), ang + (u < 0.5 ? 0 : Math.PI / 2) * 0, u]); } }
      // Cubierta de casa limpia con espesor real en aleros (sin franjas flotantes) y cumbrera en calidad alta
      function tejadoCasa(conCumbrera, ligero) {
        const a = 0.545, b = 0.56, t = 0.085, P = [];
        const tri = (...v) => P.push(...v);
        const quad = (A, B, C, D) => { tri(...A, ...B, ...C, ...A, ...C, ...D); };
        // Faldones superiores (alero en y=0, cumbrera en y=1)
        quad([-a, 0, b], [a, 0, b], [a, 1, 0], [-a, 1, 0]);
        quad([a, 0, -b], [-a, 0, -b], [-a, 1, 0], [a, 1, 0]);
        // Cara inferior (sofitos); en calidad baja se ahorra, igual que los cantos laterales
        if (!ligero) { quad([a, -t, b], [-a, -t, b], [-a, 1 - t, 0], [a, 1 - t, 0]);
          quad([-a, -t, -b], [a, -t, -b], [a, 1 - t, 0], [-a, 1 - t, 0]); }
        // Cantos frontales del alero
        quad([-a, -t, b], [a, -t, b], [a, 0, b], [-a, 0, b]);
        quad([a, -t, -b], [-a, -t, -b], [-a, 0, -b], [a, 0, -b]);
        // Cantos laterales en hastiales
        if (!ligero) for (const s of [-1, 1]) {
          if (s > 0) {
            quad([a, -t, b], [a, 0, b], [a, 1, 0], [a, 1 - t, 0]);
            quad([a, 1 - t, 0], [a, 1, 0], [a, 0, -b], [a, -t, -b]);
          } else {
            quad([-a, 0, b], [-a, -t, b], [-a, 1 - t, 0], [-a, 1, 0]);
            quad([-a, 1, 0], [-a, 1 - t, 0], [-a, -t, -b], [-a, 0, -b]);
          }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
        if (!conCumbrera) return g;
        const cum = caja(a * 2.01, 0.11, 0.085, 0, 0.96, 0).toNonIndexed();
        return V.unir([g, cum]);
      }
      // Frontones de adobe enlucido (cierran los triángulos laterales bajo la cubierta sin estirar tejas)
      function frontonCasa() {
        const P = [
          0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 1, 0,
          -0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0,
        ];
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
      }

      const cuerpo = new THREE.BoxGeometry(1, 1, 1); cuerpo.translate(0, 0.5, 0);
      const cub = tejadoCasa(false, baja), frt = frontonCasa();   // sin pieza de cumbrera: eran 80 000 triángulos (con sombras) para un detalle que apenas se ve
      const mc = new THREE.InstancedMesh(cuerpo.toNonIndexed(), MAT.casa, libre.length);
      const mg = new THREE.InstancedMesh(frt, MAT.casaFronton, libre.length);
      const mt = new THREE.InstancedMesh(cub, MAT.tejaCasa, libre.length);
      const o3 = new THREE.Object3D(), col = new THREE.Color();
      libre.forEach((c, i) => {
        const hTej = c[5] * 0.22;
        o3.position.set(c[0], c[1], c[2]); o3.rotation.set(0, c[6], 0); o3.scale.set(c[3], c[4], c[5]); o3.updateMatrix();
        mc.setMatrixAt(i, o3.matrix);
        // Variación natural del enlucido y de la teja de barro cocido entre viviendas
        const fC = 0.86 + 0.28 * c[7], h2 = V.hash(i * 1.37, c[0] * 0.11);
        mc.setColorAt(i, col.setRGB(fC * (0.98 + 0.06 * h2), fC * (0.97 + 0.04 * (1 - h2)), fC * (0.94 + 0.06 * (1 - h2))));
        o3.position.set(c[0], c[1] + c[4], c[2]); o3.scale.set(c[3], hTej, c[5]); o3.updateMatrix();
        mg.setMatrixAt(i, o3.matrix); mg.setColorAt(i, col);
        mt.setMatrixAt(i, o3.matrix);
        const ft = 0.78 + 0.36 * h2;
        mt.setColorAt(i, col.setRGB(ft * (1.03 - 0.12 * c[7]), ft * (0.93 + 0.10 * c[7]), ft * (0.86 + 0.10 * c[7])));
      });
      for (const m of [mc, mg, mt]) { m.castShadow = !baja; m.receiveShadow = true; m.frustumCulled = false; G.add(m); }
      V.NCASAS = libre.length;

      // Relieve arquitectónico 3D en las casas cercanas (solo en calidad alta): zócalo saliente, puerta retranqueada
      // con dintel y jambas de madera, alguna rendija alta por ventana y vigas salientes bajo el alero.
      if (!baja) {
        const texMad = (() => {
          const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), rr = V.semilla(617);
          g.fillStyle = '#4c3624'; g.fillRect(0, 0, 128, 128);
          for (let x = 0; x < 128; x += 22) { g.fillStyle = 'rgba(20,12,6,0.55)'; g.fillRect(x, 0, 2, 128); }
          for (let i = 0; i < 160; i++) { g.strokeStyle = rr() < 0.5 ? 'rgba(26,16,9,0.45)' : 'rgba(105,78,54,0.32)'; g.lineWidth = 1 + rr() * 2; g.beginPath(); const x = rr() * 128; g.moveTo(x, 0); g.lineTo(x + (rr() - 0.5) * 4, 128); g.stroke(); }
          const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = V.anisotropia || 4; return t;
        })();
        const matMadC = new THREE.MeshStandardMaterial({ map: texMad, bumpMap: texMad, bumpScale: 0.02, roughness: 0.88 });
        const matOsc = new THREE.MeshStandardMaterial({ color: 0x1a130e, roughness: 1 });
        const unirUV = gs => {
          const L = gs.map(g => g.index ? g.toNonIndexed() : g); let n = 0; L.forEach(g => { n += g.attributes.position.count; });
          const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let k = 0;
          L.forEach(g => { P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; });
          const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return r;
        };
        // Geometrías en metros reales (sin deformación): puerta con marco/dintel, rendija alta, vigas
        const geoPuerta = unirUV([
          caja(0.14, 2.02, 0.16, -0.58, 0, 0.06), caja(0.14, 2.02, 0.16, 0.58, 0, 0.06),   // jambas
          caja(1.50, 0.20, 0.22, 0, 2.00, 0.08),                                             // dintel saliente
          caja(1.04, 1.96, 0.05, 0, 0.04, 0.025),                                            // hoja de madera
          caja(0.96, 0.09, 0.04, 0, 0.52, 0.06), caja(0.96, 0.09, 0.04, 0, 1.52, 0.06),     // travesaños
        ]);
        const geoPuertaOsc = V.unir([caja(1.16, 2.00, 0.03, 0, 0.02, 0.008), caja(1.42, 0.08, 0.12, 0, 1.94, 0.06)]);
        // Ventana: solo una rendija estrecha y alta con su dintel de madera. La fuente (Camp y Dinsmoor 1984) habla de aberturas
        // «muy estrechas y altas», tapadas en invierno con tela aceitada; no menciona contraventanas, así que no se ponen.
        const geoVentMad = unirUV([caja(0.42, 0.09, 0.14, 0, 0.66, 0.05)]);
        const geoVentOsc = caja(0.26, 0.64, 0.04, 0, 0.01, 0.015).toNonIndexed();
        const geoVigas = unirUV((() => {
          const gs = [];
          for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) gs.push(caja(0.020, 0.14, 0.055, k * 0.34, -0.14, s * 0.52));
          return gs;
        })());
        const geoZoc = new THREE.BoxGeometry(1, 1, 1); geoZoc.translate(0, 0.5, 0);

        const NCH = Math.min(libre.length, 240);
        const mkDet = (g, m, n, nom, som) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = som; o.receiveShadow = true; o.name = nom; G.add(o); return o; };
        const mZoc = mkDet(geoZoc.toNonIndexed(), V.matSillar({ color: [0.47, 0.44, 0.38], alto: 60, ancho: 60, junta: 0, vario: 0, relieve: 2.4, rug: 1 }), NCH, 'casas-zocalo', false);   // piedra tosca sin hiladas ni juntas dibujadas
        const mPM = mkDet(geoPuerta, matMadC, NCH, 'casas-puerta-mad', true);
        const mPO = mkDet(geoPuertaOsc, matOsc, NCH, 'casas-puerta-osc', false);
        const mVM = mkDet(geoVentMad, matMadC, NCH * 2, 'casas-vent-mad', false);
        const mVO = mkDet(geoVentOsc, matOsc, NCH * 2, 'casas-vent-osc', false);
        const mVg = mkDet(geoVigas, matMadC, NCH, 'casas-vigas', false);

        // Precalcula datos geométricos de cada casa para ordenar por distancia con mínimo coste
        const casasD = libre.map((c, idx) => ({ c, idx, d: 0, h2: V.hash(idx * 2.13, c[2] * 0.17) }));
        const ultC = new THREE.Vector3(1e9, 0, 0);
        const ponLocal = (c, lx, ly, lz, giroExtra, sx, sy, sz) => {
          const ang = c[6], ca = Math.cos(ang), sa = Math.sin(ang);
          o3.position.set(c[0] + lx * ca + lz * sa, ly, c[2] - lx * sa + lz * ca);
          o3.rotation.set(0, ang + (giroExtra || 0), 0);
          o3.scale.set(sx || 1, sy || 1, sz || 1);
          o3.updateMatrix();
          return o3.matrix;
        };
        ctx.antesDeDibujar.push(() => {
          const cam = ctx.camera.position;
          if (cam.distanceToSquared(ultC) < 400) return;
          ultC.copy(cam);
          const cerc = [];
          for (const it of casasD) {
            const d = Math.hypot(it.c[0] - cam.x, it.c[2] - cam.z);
            if (d < 150) { it.d = d; cerc.push(it); }
          }
          cerc.sort((a, b) => a.d - b.d);
          const nc = Math.min(cerc.length, NCH);
          let nv = 0;
          for (let i = 0; i < nc; i++) {
            const { c, h2 } = cerc[i], Wx = c[3], Htot = c[4], Dz = c[5], yG = c[1] + 1.6, yE = c[1] + Htot;
            // Zócalo de piedra 3D ligeramente saliente (1,6 m enterrado + 0,55 m vistos)
            o3.position.set(c[0], c[1], c[2]); o3.rotation.set(0, c[6], 0); o3.scale.set(Wx + 0.14, 2.15, Dz + 0.14); o3.updateMatrix();
            mZoc.setMatrixAt(i, o3.matrix);
            // Vigas salientes bajo los aleros delantero y trasero
            o3.position.set(c[0], yE, c[2]); o3.scale.set(Wx, 1, Dz); o3.updateMatrix();
            mVg.setMatrixAt(i, o3.matrix);
            // Puerta retranqueada con dintel y jambas en la fachada (+Z), librando el resalte del zócalo
            const az = (c[0] * 0.137 + c[2] * 0.291) % 1;
            const pxP = ((az < 0 ? az + 1 : az) - 0.5) * Wx * 0.45;
            const mP = ponLocal(c, pxP, yG, Dz * 0.5 + 0.06, 0, 1, 1, 1);
            mPM.setMatrixAt(i, mP); mPO.setMatrixAt(i, mP);
            // una rendija alta en algunas casas: las viviendas miraban a un patio interior y apenas tenían huecos a la calle
            const yV = yE - 0.96;
            if (yV > yG + 1.95 && h2 < 0.6) {
              const vx1 = pxP > 0 ? -Wx * 0.27 : Wx * 0.27;
              const mV1 = ponLocal(c, vx1, yV, Dz * 0.5, 0, 1, 1, 1);
              mVM.setMatrixAt(nv, mV1); mVO.setMatrixAt(nv, mV1); nv++;
              if (false) {   // sin segunda ventana
                const vx2 = h2 > 0.5 ? -vx1 * 0.85 : 0;
                const mV2 = ponLocal(c, vx2, yV, -Dz * 0.5, Math.PI, 1, 1, 1);
                mVM.setMatrixAt(nv, mV2); mVO.setMatrixAt(nv, mV2); nv++;
              }
            }
          }
          mZoc.count = mVg.count = mPM.count = mPO.count = nc;
          mVM.count = mVO.count = nv;
          for (const m of [mZoc, mVg, mPM, mPO, mVM, mVO]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
        });
      }
    }
  };
})(window.ATENAS);
