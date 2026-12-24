// El dolmen de La Moína II: túmulo, cámara, cubierta, corredor, vestíbulo, ajuar y clausura,
// en cuatro momentos: construcción, uso, clausura (hoguera y relleno) y hoy.
(function (V) {
  'use strict';
  const N = V.NIVEL;
  const D = V.datos;
  const CO = D.corredor, VE = D.vestibulo, CA = D.camara, TU = D.tumulo;

  // ---------- Geometría del túmulo ----------
  const centroT = () => V.desdeEje(-TU.desplazamiento, 0);   // la cámara queda al sureste del centro del túmulo
  function eTumulo(x, y) {
    const c = centroT(), dx = x - c.x, dy = y - c.y;
    const a = TU.rumboEjeLargo * Math.PI / 180;
    const largo = dx * Math.sin(a) + dy * Math.cos(a), corto = dx * Math.cos(a) - dy * Math.sin(a);
    return Math.hypot(largo / (TU.ejeLargo / 2), corto / (TU.ejeCorto / 2)) + 0.025 * V.fbm(x / 4, y / 4);
  }
  function hLleno(x, y) {
    const e = eTumulo(x, y);
    if (e >= 1) return null;
    return TU.altura * Math.pow(1 - e * e, 0.72) + 0.07 * V.fbm(x / 1.6, y / 1.6) * V.paso(1, 0.85, e);
  }
  const semiVest = s => VE.anchoInicio / 2 + (VE.anchoFin - VE.anchoInicio) / 2 * Math.min(1, Math.max(0, (s - VE.desde) / (VE.hasta - VE.desde)));
  const altoCorr = s => CO.altoInicio + (CO.altoFin - CO.altoInicio) * Math.min(1, Math.max(0, (s - CO.desde) / (CO.hasta - CO.desde)));
  // ¿Dentro del hueco abierto del vestíbulo (y su salida hasta el borde del túmulo)?
  const enVestibulo = (s, t, margen) => s > CO.hasta - 0.05 && s < 12 && Math.abs(t) < semiVest(s) + (margen || 0);

  // Altura de la superficie del túmulo en cada momento (null = no hay túmulo).
  function hMomento(x, y, m) {
    const h = hLleno(x, y);
    if (h === null) return null;
    const { s, t } = V.enEje(x, y), r = Math.hypot(x, y);
    if (m === 'construccion') {
      // Se levanta por anillos: el interior hasta ~1,25 m y el anillo exterior, más bajo [HIP]
      const e = eTumulo(x, y);
      let hc = Math.min(h, e < 0.56 ? 1.25 : 0.45 + 0.8 * V.paso(0.62, 0.56, e));
      if (r < CA.radioLosas + 0.1) hc = Math.min(hc, -0.05 + 1.3 * V.paso(1.95, 2.45, r));
      if (s > 1.6 && s < CO.hasta + 0.1 && Math.abs(t) < 0.5) hc = -0.05;
      if (enVestibulo(s, t, 0.2)) hc = -0.05;
      return hc;
    }
    if (m === 'hoy') {
      // Túmulo rebajado y excavado: cámara abierta, corredor vaciado bajo sus losas, vestíbulo vacío [DOC, fotos]
      let hh = 0.6 * h;
      const crater = 0.95 + (hh - 0.95) * V.paso(3.0, 5.5, r);
      if (r < 5.5) hh = Math.min(hh, crater);
      if (r < CA.radioLosas + 0.2) hh = Math.min(hh, -0.05 + 1.0 * V.paso(1.9, 2.5, r));
      if (s > 1.6 && s < CO.hasta + 0.3) {
        const lat = Math.abs(t);
        if (lat < 2.6) hh = Math.min(hh, lat < 0.5 ? -0.05 : 0.75 + 0.6 * V.paso(0.9, 2.6, lat));
      }
      if (enVestibulo(s, t, 0.25)) hh = -0.05;
      else if (s > CO.hasta && Math.abs(t) < semiVest(s) + 1.6) hh = Math.min(hh, 0.3 + 0.5 * V.paso(semiVest(s) + 0.25, semiVest(s) + 1.6, Math.abs(t)));
      return hh;
    }
    return h;   // uso y clausura: túmulo completo (el hueco del vestíbulo se recorta aparte)
  }
  // Hueco del vestíbulo con el túmulo completo: el relleno de piedra se sostiene en talud detrás de los ortostatos [DED]
  const TALUD = 0.30, S0 = CO.hasta + 0.1, SEP = 0.24;
  const zDintel = () => altoCorr(CO.hasta) + 0.24;
  function hTalud(x, y) {      // altura máxima del relleno junto al hueco (infinita lejos de él)
    const { s, t } = V.enEje(x, y); if (s > 12.2 || s < S0 - 1.4 || Math.abs(t) > 4) return 1e9;
    if (s > S0) return (Math.abs(t) - semiVest(s) - SEP) / TALUD;
    const ds = S0 - s, dt = Math.max(0, Math.abs(t) - semiVest(S0) - SEP);
    return Math.hypot(ds, dt) / TALUD + zDintel() * (1 - V.paso(0, 0.45, dt));
  }
  // Perfil interior de la falsa cúpula y del relleno que la rodea
  const RD = 2.46, domo = r => 2.72 - 1.02 * Math.pow(Math.min(1, r / RD), 2.2);
  const vestibuloAbierto = m => m === 'uso' || m === 'sellado-fuego';

  // Colores de las piedras del túmulo: granito (90 %), cuarcita rojiza y cuarzo blanco [DOC]
  function colorPiedra(q) {
    const c = q(), b = 0.80 + q() * 0.34;
    return c < 0.9 ? new THREE.Color(b * (1 + 0.05 * q()), b * 0.98, b * (0.95 - 0.09 * q())) : c < 0.95 ? new THREE.Color(b * 0.80, b * 0.545, b * 0.46) : new THREE.Color(b * 1.5, b * 1.46, b * 1.38);
  }

  V.construirDolmen = function (ctx) {
    const { scene } = ctx;
    const r = V.semilla(812);
    const baja = ctx.calidad === 'baja';
    const raiz = new THREE.Group(); raiz.name = 'dolmen';
    scene.add(raiz);
    const plano = new THREE.Plane(new THREE.Vector3(), 0);
    { const d = V.dir(D.rumboAcceso); plano.normal.set(d.y, 0, d.x); }   // deja la mitad suroeste
    const grupos = {};
    function grupo(nombre, nivel, etiqueta) {
      const g = new THREE.Group(); g.name = nombre; raiz.add(g); grupos[nombre] = g;
      if (nivel) V.marcar(g, nivel, etiqueta);
      return g;
    }
    const sombra = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = !baja; c.receiveShadow = true; } }); return o; };
    const blanco = g => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; };
    const RUMBO = -D.rumboAcceso * Math.PI / 180;

    // ---------- Materiales ----------
    const matGranito = V.matGranito(), matLaja = V.matGranito({ tierra: 0, tinte: [0.96, 0.97, 0.99] });
    const matFuera = V.matGranito({ tierra: 0, tinte: [0.96, 0.97, 0.99], sinCorte: true });     // piedras de la obra: el corte no las toca
    const matMonzo = V.matGranito({ tinte: [1.16, 0.97, 0.86], liquen: 0.05, tierra: 0.3 });
    const matSuelta = V.matGranito({ tierra: 0 });
    const matTumulo = V.matCascajo(-0.05, { ejes: true }), matSeccion = V.matCascajo(0.12, { sinCorte: true });
    matSeccion.polygonOffset = true; matSeccion.polygonOffsetFactor = matSeccion.polygonOffsetUnits = 2; matSeccion.userData.doble = true; matSeccion.side = THREE.DoubleSide;

    // ---------- Superficie del túmulo (una malla que cambia con el momento) ----------
    const P0 = baja ? 0.5 : 0.3, X0 = -20, X1 = 16, Y0 = -16, Y1 = 20;
    const nx = Math.round((X1 - X0) / P0), ny = Math.round((Y1 - Y0) / P0);
    const gT = new THREE.BufferGeometry();
    const posT = new Float32Array((nx + 1) * (ny + 1) * 3), colT = new Float32Array(posT.length), uvT = new Float32Array((nx + 1) * (ny + 1) * 2);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const k = j * (nx + 1) + i, x = X0 + i * P0, y = Y0 + j * P0;
      posT[k * 3] = x; posT[k * 3 + 2] = -y; uvT[k * 2] = x; uvT[k * 2 + 1] = y;
    }
    gT.setAttribute('position', new THREE.BufferAttribute(posT, 3));
    gT.setAttribute('color', new THREE.BufferAttribute(colT, 3));
    gT.setAttribute('uv', new THREE.BufferAttribute(uvT, 2));
    const tumulo = new THREE.Mesh(gT, matTumulo);
    tumulo.name = 'tumulo'; tumulo.renderOrder = 1;
    const gTum = grupo('tumulo', N.DOC, 'Túmulo de piedras y tierra (forma y medidas del informe)');
    gTum.add(tumulo);
    const gPiedras = V.piedras(ctx, 'bloque', 5, matSuelta, 13); gTum.add(gPiedras);
    const indicesTumulo = (m) => {
      const idx = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
        const x = X0 + (i + 0.5) * P0, y = Y0 + (j + 0.5) * P0;
        if (eTumulo(x, y) > 1.04) continue;
        if (vestibuloAbierto(m)) { const { s, t } = V.enEje(x, y); if (enVestibulo(s, t, 0.1)) continue; }
        idx.push(a, b, c, b, d, c);
      }
      return idx;
    };

    // Piedras sueltas de la superficie: posiciones fijas; la altura cambia con el momento
    const sueltas = [];
    {
      const q = V.semilla(61), paso = baja ? 0.62 : 0.36;
      for (let y = Y0; y < Y1; y += paso) for (let x = X0; x < X1; x += paso) {
        const px = x + (q() - 0.5) * paso, py = y + (q() - 0.5) * paso, k = (baja ? 0.17 : 0.105) + 0.15 * Math.pow(q(), 2.2), e = [q() * 6, q() * 6, q() * 6], f = [0.95 + q() * 0.25, 0.9 + q() * 0.25, 1], c = colorPiedra(q), h = q();
        if (eTumulo(px, py) < 1.03) sueltas.push({ x: px, y: py, k, e, f, c, h });
      }
    }
    function listaSueltas(m) {
      const l = [];
      for (const p of sueltas) {
        let h = hMomento(p.x, p.y, m); const n = V.alturaNatural(p.x, p.y), { s, t } = V.enEje(p.x, p.y);
        if (h === null) { if (p.h > 0.35) continue; h = n; }      // al borde, algunas piedras rodadas
        if (m !== 'sellado-relleno' && (enVestibulo(s, t, 0.34) || (vestibuloAbierto(m) && hTalud(p.x, p.y) < h + 0.05))) continue;
        if ((m === 'hoy' || m === 'construccion') && (Math.hypot(p.x, p.y) < 2.62 || (s > 0 && s < CO.hasta + 0.3 && Math.abs(t) < 0.95))) continue;
        h = Math.max(h, n); l.push({ p: [p.x, h - p.k * (0.10 + 0.35 * p.h), -p.y], e: p.e, s: [p.k * p.f[0], p.k * p.f[1], p.k], c: p.c });
      }
      return l;
    }

    // Paredes del hueco del vestíbulo: relleno de piedra en talud detrás de los ortostatos, solo cuando está abierto
    const gParedes = grupo('paredes-vestibulo', N.DED, 'Relleno de piedra a los lados del vestíbulo');
    {
      const via = [], W = semiVest(S0) + SEP;
      for (let i = 0; i <= 26; i++) { const s = 11.6 - (11.6 - S0) * i / 26; via.push([s, semiVest(s) + SEP, 0, 1, 0]); }
      for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI / 2; via.push([S0, W, -Math.sin(a), Math.cos(a), zDintel() * V.paso(0.1, 0.9, i / 6)]); }
      for (let i = 0; i <= 8; i++) via.push([S0, W * (1 - i / 4), -1, 0, zDintel()]);
      for (let i = 5; i > 0; i--) { const a = i / 6 * Math.PI / 2; via.push([S0, -W, -Math.sin(a), -Math.cos(a), zDintel() * V.paso(0.1, 0.9, i / 6)]); }
      for (let i = 26; i >= 0; i--) { const s = 11.6 - (11.6 - S0) * i / 26; via.push([s, -semiVest(s) - SEP, 0, -1, 0]); }
      const FI = 9, pts = [], uv = [], idx = [], piedras = [], q = V.semilla(77); let largo = 0;
      const en = ([s, t, ns, nt, h0], h) => { const d = (h - h0) * TALUD; return V.desdeEje(s + ns * d, t + nt * d); };
      const cima = v => { let h = v[4] + 0.05; for (let k = 0; k < 14; k++) { const p = en(v, h), g = hLleno(p.x, p.y); h = h * 0.4 + 0.6 * Math.max(v[4] - 0.05, g === null ? -0.1 : g + 0.03); } return h; };
      via.forEach((v, i) => {
        const c = cima(v), ant = via[i - 1]; if (ant) largo += Math.hypot(v[0] - ant[0], v[1] - ant[1]) + 0.12 * (v[2] !== ant[2]);
        v.c = c; v.l = largo;
        for (let j = 0; j <= FI + 1; j++) {
          let h = v[4] - 0.08 + (c - v[4] + 0.08) * Math.min(1, j / FI), p = en(v, h); const b = 0.05 * V.fbm(largo * 2.2, h * 2.2);
          if (j > FI) { const d = (h - v[4]) * TALUD + 0.5, g = hLleno((p = V.desdeEje(v[0] + v[2] * d, v[1] + v[3] * d)).x, p.y); h = g === null ? -0.1 : g + 0.015; }   // reborde que se apoya en el túmulo
          pts.push(p.x + b, h, -p.y + b); uv.push(largo, h + (j > FI ? 0.5 : 0)); if (i && j <= FI && c > 0.02 && ant.c > 0.02) { const a = (i - 1) * (FI + 2) + j, d = a + FI + 2; idx.push(a, d, a + 1, d, d + 1, a + 1); } }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); blanco(g);
      g.setIndex(idx); g.computeVertexNormals();
      const m = V.matCascajo(-0.1); m.userData.doble = true; m.side = THREE.DoubleSide;
      gParedes.add(new THREE.Mesh(g, m));
      // piedras a la vista en el talud, por tongadas
      const pl = baja ? 0.42 : 0.27, ph = baja ? 0.34 : 0.21;
      for (let i = 1; i < via.length; i++) {
        const a = via[i - 1], b = via[i], n = Math.max(1, Math.round((b.l - a.l) / pl));
        for (let k = 0; k < n; k++) for (let h = Math.min(a[4], b[4]) + 0.1; h < Math.max(a.c, b.c); h += ph) {
          const u = (k + q()) / n, v = [0, 1, 2, 3, 4].map(z => a[z] + (b[z] - a[z]) * u), hh = h + (q() - 0.5) * 0.08; if (hh > a.c + (b.c - a.c) * u - 0.02) continue;
          const p = en(v, hh), z = (baja ? 0.17 : 0.11) + q() * 0.07, w = V.dir(D.rumboAcceso), nX = w.x * v[2] - w.y * v[3], nY = w.y * v[2] + w.x * v[3];
          piedras.push({ p: [p.x, hh, -p.y], e: [(q() - 0.5) * 0.5, Math.atan2(nX, -nY) + (q() - 0.5) * 0.7, (q() - 0.5) * 0.4], s: [z * (1.0 + q() * 0.3), z * (0.85 + q() * 0.3), z], c: colorPiedra(q) });
        }
      }
      const gp = V.piedras(ctx, 'bloque', 5, matSuelta, 13); gp.userData.fijar(piedras); gParedes.add(gp);
    }
    // Relleno que se ve entre las losas de la cámara, sobre la cúpula y a los lados del corredor
    const gRell = grupo('relleno-interior', N.DED, 'Relleno de piedra y tierra tras las losas');
    {
      const m = V.matCascajo(0.02); m.userData.doble = true; m.side = THREE.DoubleSide;
      const superficie = (nu, nv, f) => {
        const p = [], uv = [], idx = [];
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, h, y, a, b] = f(i / nu, j / nv); p.push(x, h, -y); uv.push(a, b); if (i < nu && j < nv) { const k = i * (nv + 1) + j, l = k + nv + 1; idx.push(k, l, k + 1, l, l + 1, k + 1); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); blanco(g); g.setIndex(idx); g.computeVertexNormals();
        const o = new THREE.Mesh(g, m); gRell.add(o);
      };
      const arco = 17;   // medio hueco de la puerta, en grados
      superficie(40, 6, (u, v) => { const rb = D.rumboAcceso + arco + (360 - 2 * arco) * u, d = V.dir(rb); return [d.x * RD, -0.1 + 1.85 * v, d.y * RD, u * 15, v * 1.8]; });
      superficie(40, 8, (u, v) => { const d = V.dir(360 * u), a = RD * (1 - v); return [d.x * a, domo(a) + 0.02, d.y * a, u * 15 * (1 - v), 2 + v * 2.5]; });
      superficie(6, 3, (u, v) => { const d = V.dir(D.rumboAcceso - arco + 2 * arco * u); return [d.x * RD, 1.32 + 0.45 * v, d.y * RD, u * 1.5, v * 0.5]; });
      for (const l of [1, -1]) superficie(12, 3, (u, v) => { const s = 1.95 + (CO.hasta + 0.05 - 1.95) * u, p = V.desdeEje(s, l * (CO.ancho / 2 + 0.30)); return [p.x, -0.1 + (altoCorr(s) + 0.35) * v, p.y, s, v]; });
      superficie(12, 4, (u, v) => { const s = 1.95 + (CO.hasta + 0.05 - 1.95) * u, p = V.desdeEje(s, (v * 2 - 1) * 0.85); return [p.x, altoCorr(s) + 0.27, p.y, s, v * 1.7]; });
      const q = V.semilla(31), l = [];
      for (let i = 0; i < (baja ? 70 : 170); i++) { const rb = D.rumboAcceso + arco + 2 + (356 - 2 * arco) * q(), d = V.dir(rb), a = 2.31 + q() * 0.1, k = 0.075 + q() * 0.06; l.push({ p: [d.x * a, 0.05 + q() * 1.62, -d.y * a], e: [q() * 6, q() * 6, q() * 6], s: [k * 1.2, k, k], c: colorPiedra(q) }); }
      const gp = V.piedras(ctx, 'bloque', 5, matSuelta, 13); gp.userData.fijar(l); gRell.add(gp);
    }

    // Tapa de la sección para el modo «ver por dentro»
    const gTapa = new THREE.BufferGeometry();
    const tapa = new THREE.Mesh(gTapa, matSeccion);
    tapa.name = 'tapa-corte'; tapa.visible = false;
    V.marcar(tapa, N.HIP, 'Corte didáctico del túmulo');
    raiz.add(tapa);
    function construirTapa(m) {
      const d = V.dir(D.rumboAcceso);
      const pts = [], uvs = [];
      const cav = s => {   // altura de los huecos (cámara, corredor) en la línea del eje
        const a = Math.abs(s);
        if (a < RD) return (m === 'uso' || m === 'sellado-fuego' || m === 'sellado-relleno') ? domo(a) : 9;
        if (s >= RD && s <= CO.hasta + 0.35) return altoCorr(s) + 0.27;
        return 0;
      };
      const n = 220;
      for (let i = 0; i < n; i++) {
        const sa = -16 + 28 * i / n, sb = -16 + 28 * (i + 1) / n;
        const pa = V.desdeEje(sa, 0), pb = V.desdeEje(sb, 0);
        let ha = hMomento(pa.x, pa.y, m), hb = hMomento(pb.x, pb.y, m);
        if (ha === null || hb === null) continue;
        const abierta = vestibuloAbierto(m) && sa > S0;
        if (abierta) continue;
        if (vestibuloAbierto(m)) { ha = Math.min(ha, hTalud(pa.x, pa.y)); hb = Math.min(hb, Math.max(zDintel(), hTalud(pb.x, pb.y))); }
        const ba = Math.min(ha, cav(sa)), bb = Math.min(hb, cav(sb));
        if (ha - ba < 0.02 && hb - bb < 0.02) continue;
        const A = [d.x * sa, ba, -d.y * sa], B = [d.x * sb, bb, -d.y * sb], C = [d.x * sa, ha, -d.y * sa], Dd = [d.x * sb, hb, -d.y * sb];
        pts.push(...A, ...B, ...C, ...B, ...Dd, ...C);
        uvs.push(sa, ba, sb, bb, sa, ha, sb, bb, sb, hb, sa, ha);
      }
      gTapa.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      gTapa.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      blanco(gTapa); gTapa.computeVertexNormals(); gTapa.computeBoundingSphere();
    }

    // ---------- Cámara: 13 ortostatos de granito [DOC] ----------
    const gCam = grupo('camara', N.DOC, 'Ortostato de la cámara (granito)');
    const ortostatos = {};
    const matGrabada = (id, ancho, alto) => V.matGranito({ surcos: V.surcosOrtostato(id, ancho, alto, ctx.calidad), tam: [ancho, alto] });
    CA.losas.forEach((l, i) => {
      const alto = l.alto + 0.25;                             // 0,25 m hincados en la zanja
      const o = new THREE.Mesh(V.losa(l.ancho + 0.03, alto, CA.grueso, i * 3.7 + 1, 0.10), V.grabados[l.id] ? matGrabada(l.id, l.ancho, alto) : matGranito);
      const d = V.dir(l.rumbo);
      o.position.set(d.x * CA.radioLosas, -0.25, -d.y * CA.radioLosas);
      o.rotation.order = 'YXZ';
      o.rotation.set(0.05 + 0.03 * (r() - 0.5), -l.rumbo * Math.PI / 180 + (r() - 0.5) * 0.12, (r() - 0.5) * 0.04);
      o.userData.losa = l;
      gCam.add(o);
      ortostatos[l.id] = o;
      if (V.grabados[l.id]) V.marcar(o, N.DOC, 'Ortostato grabado U.E. ' + l.id);
    });
    // Calzos de granito en la base de los ortostatos [DOC]
    const gCalzos = grupo('calzos', N.DOC, 'Calzos y cuñas de granito');
    {
      const l = [], q = V.semilla(15);
      CA.losas.forEach(o => { for (let k = 0; k < 7; k++) { const fuera = k < 5, d = V.dir(o.rumbo + (q() - 0.5) * 24), rr = fuera ? CA.radioLosas + 0.26 + q() * 0.22 : CA.radioLosas - 0.22 - q() * 0.06, z = fuera ? 0.09 + q() * 0.09 : 0.05 + q() * 0.035; l.push({ p: [d.x * rr, 0.02 + z * 0.3, -d.y * rr], e: [q() * 6, q() * 6, q() * 6], s: [z * 1.25, z * 0.9, z], c: colorPiedra(() => 0.3 + q() * 0.4) }); } });
      const g = V.piedras(ctx, 'bloque', 5, matGranito, 13); g.userData.fijar(l); gCalzos.add(g);
    }
    // Suelo de uso anaranjado sobre el relleno blanquecino [DOC]
    const gSuelo = grupo('suelo-camara', N.DOC, 'Superficie de uso anaranjada de la cámara');
    const suelo = (material, nu, nv, f, color) => {
      const p = [], uv = [], c = [], idx = [];
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const q = f(i / nu, j / nv); p.push(q.x, q.h + 0.016 * V.fbm(q.x * 2.6, q.y * 2.6) + 0.006 * V.fbm(q.x * 11, q.y * 11), -q.y); uv.push(q.x, q.y);
        const k = color ? color(i / nu, j / nv, q) : 1; c.push(k, k, k); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
      return new THREE.Mesh(g, material);
    };
    const matUso = V.matTierra([0.40, 0.200, 0.098], 'uso'); matUso.userData.doble = true; matUso.side = THREE.DoubleSide;
    const contacto = d => 0.55 + 0.45 * V.paso(0, 0.28, d);      // más oscuro junto a las losas
    gSuelo.add(suelo(matUso, 48, 12, (u, v) => { const d = V.dir(-360 * u), a = 2.12 * v; return { x: d.x * a, y: d.y * a, h: 0.03 }; }, (u, v, q) => { const e = V.enEje(q.x, q.y); return e.s > 1.4 && Math.abs(e.t) < 0.5 ? 1 : contacto(1.92 - Math.hypot(q.x, q.y)); }));
    { const m = suelo(matUso, 24, 8, (u, v) => { const s = 1.7 + (CO.hasta + 0.5 - 1.7) * u, p = V.desdeEje(s, (0.5 - v) * 1.1); return { x: p.x, y: p.y, h: 0.026 - 0.05 * V.paso(CO.hasta, CO.hasta + 0.5, s) }; }, (u, v) => contacto(0.5 - Math.abs(v - 0.5) * 1.1)); m.name = 'suelo-corredor'; gSuelo.add(m); }

    // ---------- Cubierta de la cámara: falsa cúpula de lajas por aproximación [HIP del equipo de excavación] ----------
    const gCub = grupo('cubierta', N.HIP, 'Falsa cúpula de lajas (propuesta del informe)');
    const hilera = (radio, altura, n, ancho, giro, estado) => {
      for (let i = 0; i < n; i++) {
        const rb = (i / n) * 360 + giro + (r() - 0.5) * 5, d = V.dir(rb), an = ancho * (0.92 + r() * 0.2);
        const laja = new THREE.Mesh(V.laja(an, 0.15 + r() * 0.035, 0.92 + r() * 0.24, 50 + i + radio * 10), matLaja);
        laja.rotation.order = 'YXZ';
        laja.rotation.set(0.05 + (r() - 0.5) * 0.04, -rb * Math.PI / 180, (r() - 0.5) * 0.07);
        const a = radio + (r() - 0.5) * 0.08; laja.position.set(d.x * a, altura + (r() - 0.5) * 0.03, -d.y * a);
        laja.userData.estado = estado;
        gCub.add(laja);
      }
    };
    hilera(1.96, 1.62, 11, 1.28, 8, 0);     // primera hilada, sobre las cabezas de los ortostatos
    hilera(1.72, 1.77, 11, 1.10, 24, 0);
    hilera(1.46, 1.92, 9, 1.12, 4, 1);
    hilera(1.18, 2.07, 8, 1.02, 30, 2);
    hilera(0.90, 2.22, 6, 1.02, 12, 2);
    hilera(0.64, 2.36, 4, 1.00, 40, 2);
    const cierre = new THREE.Mesh(V.laja(1.25, 0.18, 1.15, 99), matLaja);
    cierre.position.set(0, 2.50, 0); cierre.userData.estado = 3;
    gCub.add(cierre);

    // ---------- Corredor: 9 ortostatos y losas planas de cubierta [DOC] ----------
    const gCorr = grupo('corredor', N.DOC, 'Ortostato del corredor');
    function linea(lado, n, s0, s1, alto, ancho, nombre, destino, ultimo) {
      const piezas = [];
      for (let i = 0; i < n; i++) {
        const sa = s0 + (s1 - s0) * i / n, sb = s0 + (s1 - s0) * (i + 1) / n, sm = (sa + sb) / 2;
        const tt = lado * (ancho(sm) + 0.13);
        const p = V.desdeEje(sm, tt);
        const pa = V.desdeEje(sa, lado * (ancho(sa) + 0.13)), pb = V.desdeEje(sb, lado * (ancho(sb) + 0.13));
        const largo = Math.hypot(pb.x - pa.x, pb.y - pa.y) + 0.08;
        let h = alto(sm) + (r() - 0.5) * 0.08, l = largo;
        let id = null;
        if (ultimo && i === n - 1) { h = 0.455; l = 0.74; id = 'acceso'; }    // el ortostato del acceso con 3 cazoletas [DOC]
        const o = new THREE.Mesh(V.losa(l + 0.02, h + 0.2, 0.26, 200 + i * 7 + lado * 3 + s0, 0.07), id ? matGrabada(id, l, h + 0.2) : matGranito);
        // la cara +z mira al interior del pasillo: normal de la línea que apunta hacia el eje
        const ax = V.dir(D.rumboAcceso), haciaEje = lado > 0 ? { x: ax.y, y: -ax.x } : { x: -ax.y, y: ax.x };
        const Lx = pb.x - pa.x, Ly = pb.y - pa.y, Ll = Math.hypot(Lx, Ly);
        let nX = -Ly / Ll, nY = Lx / Ll;
        if (nX * haciaEje.x + nY * haciaEje.y < 0) { nX = -nX; nY = -nY; }
        o.rotation.order = 'YXZ';
        o.rotation.set(0.04, Math.atan2(nX, -nY), 0);
        o.position.set(p.x, -0.2, -p.y);
        if (id) { ortostatos[id] = o; V.marcar(o, N.DOC, 'Ortostato del acceso con cazoletas'); }
        destino.add(o);
        piezas.push(o);
      }
      return piezas;
    }
    const anchoCorr = () => CO.ancho / 2;
    linea(1, CO.norte, CO.desde, CO.hasta, altoCorr, anchoCorr, 'corredor', gCorr);
    linea(-1, CO.sur, CO.desde, CO.hasta, altoCorr, anchoCorr, 'corredor', gCorr);
    const gCubCorr = grupo('cubierta-corredor', N.DOC, 'Losas planas de cubierta del corredor');
    const losasCubCorr = [];
    for (let i = 0; i < 4; i++) {
      const sa = CO.desde - 0.1 + i * (CO.hasta - CO.desde + 0.1) / 4, sm = sa + (CO.hasta - CO.desde + 0.1) / 8;
      const p = V.desdeEje(sm, 0);
      const losa = new THREE.Mesh(V.laja(1.7, 0.2, 0.95, 300 + i), matLaja);
      losa.rotation.order = 'YXZ';
      losa.rotation.set((r() - 0.5) * 0.04, RUMBO + (r() - 0.5) * 0.06, (r() - 0.5) * 0.05);
      losa.position.set(p.x, altoCorr(sm) + 0.02, -p.y);
      losa.userData.orden = i;
      gCubCorr.add(losa);
      losasCubCorr.push(losa);
    }
    // Dintel del acceso al corredor
    {
      const p = V.desdeEje(CO.hasta + 0.1, 0);
      const dintel = new THREE.Mesh(V.laja(2.1, 0.25, 0.5, 333), matGranito);
      dintel.rotation.order = 'YXZ'; dintel.rotation.set(0, -D.rumboAcceso * Math.PI / 180, 0);
      dintel.position.set(p.x, altoCorr(CO.hasta) + 0.02, -p.y);
      gCubCorr.add(V.marcar(dintel, N.DOC, 'Dintel del corredor'));
    }

    // ---------- Vestíbulo abocinado: 11 ortostatos [DOC] ----------
    const gVest = grupo('vestibulo', N.DOC, 'Ortostato del vestíbulo');
    const altoVest = s => VE.altoInicio + (VE.altoFin - VE.altoInicio) * Math.min(1, Math.max(0, (s - VE.desde) / (VE.hasta - VE.desde)));
    linea(1, VE.norte, VE.desde, VE.hasta, altoVest, semiVest, 'vestibulo', gVest);
    linea(-1, VE.sur, VE.desde, VE.hasta, altoVest, semiVest, 'vestibulo', gVest, true);

    // ---------- Anillos de piedra del túmulo [DOC: «refuerzos y anillos de piedra»; posición: HIP] ----------
    const gAnillos = grupo('anillos', N.HIP, 'Anillos de contención del túmulo (posición hipotética)');
    const anillos = [];
    {
      const c = centroT(), a = TU.rumboEjeLargo * Math.PI / 180, q = V.semilla(9);
      for (const [e, alto, cuantos] of [[0.56, 1.2, 130], [0.985, 0.45, 230]]) for (let i = 0; i < cuantos; i++) {
        const th = (i / cuantos) * Math.PI * 2, L = Math.cos(th) * TU.ejeLargo / 2 * e, S = Math.sin(th) * TU.ejeCorto / 2 * e;
        const x = c.x + L * Math.sin(a) + S * Math.cos(a), y = c.y + L * Math.cos(a) - S * Math.sin(a), { s, t } = V.enEje(x, y);
        if (enVestibulo(s, t, 0.45)) continue;
        const giro = Math.atan2(x - c.x, -(y - c.y));
        for (let k = 0; k < Math.round(alto / 0.3); k++) { const z = 0.19 + q() * 0.09; anillos.push({ x: x + (q() - 0.5) * 0.12, y: y + (q() - 0.5) * 0.12, h: 0.10 + k * 0.27, ext: e > 0.9, e: [(q() - 0.5) * 0.5, giro + (q() - 0.5) * 0.5, (q() - 0.5) * 0.4], s: [z * 1.4, z * 0.85, z], c: colorPiedra(() => q() * 0.85) }); }
      }
    }
    const gAn = V.piedras(ctx, 'bloque', 5, matSuelta, 16); gAnillos.add(gAn);

    // ---------- Molinos barquiformes reutilizados en el túmulo [DOC] ----------
    const gMol = grupo('molinos', N.DOC, 'Molinos barquiformes reutilizados en el túmulo');
    const molinos = [];
    for (const [s, t, roto] of [[-4, 4.5, 1], [-6.5, -3.2, 1], [1.5, -5.5, 0], [-2, 7.8, 1]]) {
      const m = V.pieza(roto ? 'molino_roto' : 'molino', true);   // aparecieron rotos: ya no servían para moler
      m.userData.xy = V.desdeEje(s, t); m.rotation.set((r() - 0.5) * 0.7, r() * 3, 0.5 + r() * 0.8);
      gMol.add(m); molinos.push(m);
    }

    // ---------- Ajuar [DOC: tipos de piezas] ----------
    const AJUAR = ['punta0', 'lamina', 'hacha_pulida', 'cuenta', 'azuela', 'punta1', 'cuenta', 'lamina'];
    function ofrenda(destino, x, y, h, cuantas, semilla, ancho) {
      const q = V.semilla(semilla);
      for (let i = 0; i < cuantas; i++) {
        const n = AJUAR[(i + semilla) % AJUAR.length], o = V.pieza(n, true), d = ancho || 0.34;
        o.position.set(x + (q() - 0.5) * d, h + (n === 'hacha_pulida' ? 0.017 : n === 'azuela' ? 0.012 : 0.005), -(y + (q() - 0.5) * d));
        if (/punta/.test(n)) o.rotation.set(-Math.PI / 2, 0, q() * 6); else o.rotation.set(0, q() * 6, 0);
        destino.add(o);
        if (n === 'cuenta') for (let k = 0; k < 4; k++) { const b = V.pieza('cuenta', true); b.position.copy(o.position).add(new THREE.Vector3((q() - 0.5) * 0.07, 0, (q() - 0.5) * 0.07)); b.rotation.set(q() * 0.6, q() * 6, 0); destino.add(b); }
      }
    }
    // Agrupaciones de piedras con material lítico sobre el suelo de la cámara (U.E. 80, 82, 83, 84 y 124) [DOC; posición: croquis]
    const gAgr = grupo('agrupaciones', N.DOC, 'Agrupaciones de piedras con ofrendas (U.E. 80-84 y 124)');
    {
      const q = V.semilla(44), l = [];
      [[-0.85, 0.9], [0.2, 0.75], [-0.8, -0.6], [0.75, -0.15], [0.1, -0.95]].forEach(([x, y], j) => {
        for (let k = 0; k < 15; k++) {
          const dentro = k > 9, a = k / (dentro ? 5 : 10) * 6.28 + q() * 0.4, rr = dentro ? 0.09 + q() * 0.05 : 0.21 + q() * 0.07, z = dentro ? 0.055 + q() * 0.025 : 0.05 + q() * 0.05;
          l.push({ p: [x + Math.cos(a) * rr, 0.025 + z * 0.45, -(y + Math.sin(a) * rr)], e: [(q() - 0.5) * 0.7, q() * 6, (q() - 0.5) * 0.7], s: [z * 1.35, z * 0.75, z], c: colorPiedra(() => q() * 0.93) });
        }
        ofrenda(gAgr, x, y, 0.115, 4, 40 + j, 0.2); ofrenda(gAgr, x + 0.02, y + 0.03, 0.037, 5, 50 + j, 0.78);
      });
      const g = V.piedras(ctx, 'bloque', 5, matSuelta, 13); g.userData.fijar(l); gAgr.add(g);
    }
    // Depósito de cuencos pintados junto al corredor (U.E. 61) [DOC]
    const gCuencos = grupo('cuencos', N.DOC, 'Depósito de cuencos pintados en negro, puntas y cuentas (U.E. 61)');
    {
      [[0.38, -0.12, 0], [0.55, 0.06, 1], [0.37, 0.17, 2], [0.60, -0.17, 3]].forEach(([ds, t, k]) => {
        const p = V.desdeEje(CO.hasta + ds, t), c = V.pieza('cuenco_pintado', true); c.position.set(p.x, 0.012, -p.y); c.rotation.set((k % 2) * 0.10, k * 1.7, 0.05 * k); c.scale.setScalar(0.92 + 0.06 * k); gCuencos.add(c);
      });
      const p = V.desdeEje(CO.hasta + 0.62, 0.30); ofrenda(gCuencos, p.x, p.y, 0.02, 9, 90, 0.4);
    }

    // ---------- Clausura: losa de cierre, hoguera en el corredor y cierre de madera ----------
    const gCierre = grupo('losa-cierre', N.DOC, 'Ortostato de cierre de monzogranito (U.E. 77)');
    {
      const p = V.desdeEje(2.05, 0), losa = new THREE.Mesh(V.losa(1.04, 1.22, 0.28, 77, 0.02, { oval: true }), matMonzo);
      losa.rotation.y = RUMBO; losa.position.set(p.x, 0.0, -p.y); gCierre.add(losa);
    }
    // Ceniza y carbones bajo la hoguera [DOC]
    const gCeniza = grupo('ceniza', N.DOC, 'Cenizas y carbones de la gran hoguera');
    {
      const m = suelo(V.matTierra([0.155, 0.145, 0.132], 'ceniza'), 26, 8, (u, v) => { const s = 2.2 + (CO.hasta - 2.15) * u, p = V.desdeEje(s, (0.5 - v) * 0.96); return { x: p.x, y: p.y, h: 0.052 + 0.03 * Math.sin(Math.PI * v) * (1 - u * 0.7) }; }, (u, v) => 0.86 + 0.14 * V.paso(0, 0.25, 1 - u));
      gCeniza.add(m);
      const q = V.semilla(3);
      for (let i = 0; i < 12; i++) { const p = V.desdeEje(2.4 + q() * 2.3, (q() - 0.5) * 0.6), c = V.pieza('leno' + i % 3, true), k = 0.35 + q() * 0.55; c.scale.setScalar(k); c.position.set(p.x, 0.075 + 0.02 * k, -p.y); c.rotation.set(0, q() * 6, (q() - 0.5) * 0.3); gCeniza.add(c); }
      const p = V.desdeEje(3.0, 0.1); ofrenda(gCeniza, p.x, p.y, 0.085, 9, 77, 0.5);
    }
    // Fuego: llamas, humo y luz [la hoguera está DOC; su aspecto, HIP]
    const luz = ctx.luzPunto = new THREE.PointLight(0xffc084, 0, 9, 1.5); scene.add(luz);     // la misma luz sirve de antorcha en el paseo
    const gFuego = grupo('fuego', N.HIP, 'Hoguera ritual (aspecto hipotético)');
    const fuego = V.crearFuego(ctx); gFuego.add(fuego);
    // Cierre de madera de la boca del corredor antes de rellenar el vestíbulo [DED en el informe]
    const gMadera = grupo('cierre-madera', N.DED, 'Cierre de madera de la boca del corredor');
    for (let i = 0; i < 6; i++) {
      const p = V.desdeEje(CO.hasta + 0.27 + (i % 2) * 0.02, -0.46 + i * 0.185), o = V.pieza('madero' + i % 3, true);
      o.rotation.set(0.02, i * 1.9, (r() - 0.5) * 0.05); o.scale.set(0.95, 0.80 + r() * 0.08, 0.95); o.position.set(p.x, 0, -p.y); gMadera.add(o);
    }
    { const p = V.desdeEje(CO.hasta + 0.42, 0.02), o = V.pieza('palanca', true); o.scale.set(0.9, 0.9, 0.40); o.rotation.order = 'YXZ'; o.rotation.set(0.05, RUMBO + Math.PI / 2, 0); o.position.set(p.x, 0.52, -p.y); gMadera.add(o); }

    // ---------- Obra en marcha (construcción) [HIP: técnicas deducidas de otros megalitos] ----------
    const gObra = grupo('obra', N.HIP, 'Trineo, rodillos y palancas (técnica hipotética)');
    {
      // Trineo de madera sobre rodillos con una laja de cubierta, junto al vestíbulo; avanza hacia la cámara
      const base = V.desdeEje(13.4, 2.6), d = V.dir(D.rumboAcceso), trineo = V.pieza('trineo');
      trineo.position.set(base.x, V.alturaNatural(base.x, base.y) + 0.165, -base.y); trineo.rotation.y = Math.atan2(-d.x, d.y);
      const laja = new THREE.Mesh(V.laja(1.15, 0.24, 1.8, 404), matFuera); laja.position.set(0, 0.245, -0.05); laja.rotation.y = 0.04; trineo.add(laja);
      gObra.add(trineo); ctx.trineo = trineo;
      for (const [ds, k] of [[-0.95, 0], [-0.3, 1], [0.38, 2], [1.02, 0], [2.3, 1], [3.1, 2]]) { const p = V.desdeEje(13.4 + ds, 2.6 + (k - 1) * 0.06), o = V.pieza('rodillo' + k); o.position.set(p.x, V.alturaNatural(p.x, p.y) + 0.085, -p.y); o.rotation.order = 'YXZ'; o.rotation.set(k * 2, RUMBO + (k - 1) * 0.05 * (ds > 2 ? 4 : 1), 0); gObra.add(o); }
      // Palancas apoyadas en la cámara y montón de lajas preparadas
      for (const [rb, inc] of [[200, -0.62], [318, -0.7]]) {
        const e = V.dir(rb), pa = V.pieza('palanca');
        pa.position.set(e.x * 3.05, 1.98, -e.y * 3.05); pa.rotation.order = 'YXZ'; pa.rotation.set(-inc, Math.atan2(-e.x, e.y), 0);
        gObra.add(pa);
      }
      const monton = V.desdeEje(-1, -7.5);
      for (let i = 0; i < 6; i++) {
        const l = new THREE.Mesh(V.laja(1.05 + r() * 0.4, 0.17 + r() * 0.05, 1.0 + r() * 0.3, 500 + i), matFuera);
        l.position.set(monton.x + (r() - 0.5) * 0.3, 1.2 + 0.19 * i, -monton.y + (r() - 0.5) * 0.3);
        l.rotation.set((r() - 0.5) * 0.06, r() * 3, (r() - 0.5) * 0.06);
        gObra.add(l);
      }
      // Bloques recién partidos en la lancha de granito cercana (posible cantera) [DED]
      for (let i = 0; i < 5; i++) {
        const x = -15.5 + i * 1.35, y = 15.6 + (i % 2) * 1.5, b = new THREE.Mesh(V.laja(1.0 + r() * 0.4, 0.28 + r() * 0.12, 1.3, 600 + i), matFuera);
        b.position.set(x, V.alturaNatural(x, y) + 0.10, -y); b.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); gObra.add(b);
      }
    }
    [raiz].forEach(sombra); luz.castShadow = false;

    // ---------- Momentos ----------
    const estado = { momento: 'uso', corte: false, resaltar: false };
    const visibles = {
      construccion: ['tumulo', 'camara', 'calzos', 'suelo-camara', 'cubierta', 'corredor', 'cubierta-corredor', 'vestibulo', 'anillos', 'molinos', 'obra'],
      uso: ['tumulo', 'paredes-vestibulo', 'relleno-interior', 'camara', 'calzos', 'suelo-camara', 'cubierta', 'corredor', 'cubierta-corredor', 'vestibulo', 'agrupaciones'],
      'sellado-fuego': ['tumulo', 'paredes-vestibulo', 'relleno-interior', 'camara', 'calzos', 'suelo-camara', 'cubierta', 'corredor', 'cubierta-corredor', 'vestibulo', 'agrupaciones', 'losa-cierre', 'ceniza', 'fuego', 'cuencos'],
      'sellado-relleno': ['tumulo', 'relleno-interior', 'camara', 'calzos', 'suelo-camara', 'cubierta', 'corredor', 'cubierta-corredor', 'vestibulo', 'agrupaciones', 'losa-cierre', 'ceniza', 'cuencos', 'cierre-madera'],
      hoy: ['tumulo', 'camara', 'calzos', 'suelo-camara', 'corredor', 'cubierta-corredor', 'vestibulo', 'anillos', 'molinos'],
    };

    function actualizarTumulo(m) {
      const abierto = vestibuloAbierto(m);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const k = j * (nx + 1) + i, x = X0 + i * P0, y = Y0 + j * P0, n = V.alturaNatural(x, y);
        let h = hMomento(x, y, m);
        if (h !== null && abierto) { const t = hTalud(x, y); if (t < h + 0.25) h = Math.max(-0.1, Math.min(h, t - 0.22)); }
        posT[k * 3 + 1] = h === null ? n - 0.3 : abierto && h < 0.05 ? h : Math.max(h, n - 0.06);
        // tono: más anaranjado en el relleno nuevo del vestíbulo; polvoriento hoy
        let cr = 1, cg = 1, cb = 1;
        const { s, t } = V.enEje(x, y);
        if (m === 'sellado-relleno' && enVestibulo(s, t, 0.3)) { cr = 1.16; cg = 0.94; cb = 0.74; }
        if (m === 'hoy') { cr = 1.10; cg = 1.03; cb = 0.92; }
        if (m === 'construccion' && eTumulo(x, y) > 0.56) { cr = 0.92; cg = 0.88; cb = 0.82; }
        colT[k * 3] = cr; colT[k * 3 + 1] = cg; colT[k * 3 + 2] = cb;
      }
      gT.setIndex(indicesTumulo(m));
      gT.attributes.position.needsUpdate = true; gT.attributes.color.needsUpdate = true;
      gT.computeVertexNormals();
      gT.computeBoundingSphere();
      gPiedras.userData.fijar(listaSueltas(m));
      gAn.userData.fijar(anillos.filter(a => m === 'construccion' || (m === 'hoy' && a.ext && a.h < 0.3)).map(a => ({ p: [a.x, (m === 'hoy' ? 0.6 * (hLleno(a.x, a.y) || 0) - 0.05 : V.alturaNatural(a.x, a.y)) + a.h, -a.y], e: a.e, s: a.s, c: a.c })));
      molinos.forEach(o => { const h = hMomento(o.userData.xy.x, o.userData.xy.y, m); o.position.set(o.userData.xy.x, (h || 0) + 0.03, -o.userData.xy.y); });
    }

    function verGrabados() {
      const hondo = estado.momento === 'hoy' ? 0.5 : 0.95;      // hoy, muy erosionados («mala visibilidad»)
      for (const id in ortostatos) { const u = ortostatos[id].material.userData.surcos || (ortostatos[id].userData.matOrig || {}).userData && ortostatos[id].userData.matOrig.userData.surcos; if (u) { u.uHon.value = hondo; u.uRes.value = estado.resaltar ? 0.9 : 0; } }
    }
    // Penumbra: con techo, solo entra luz por el corredor; en el corte se aclara para que se vea bien
    function penumbra() {
      const m = estado.momento, techo = m === 'uso' || m === 'sellado-fuego' || m === 'sellado-relleno', k = estado.corte ? 0.62 : 1;
      V.unif.uCor.value = estado.corte ? 0.30 : 0;
      V.unif.uTecho.value.set(techo ? k : 0, (techo || m === 'hoy') ? k : m === 'construccion' ? k * 0.4 : 0);
    }

    function aplicar() {
      const m = estado.momento;
      for (const n in grupos) grupos[n].visible = visibles[m].includes(n);
      // cubierta de la cámara: en construcción solo las primeras hiladas; hoy, derrumbada y retirada
      gCub.children.forEach(o => { o.visible = m !== 'construccion' || o.userData.estado <= 0; });
      losasCubCorr.forEach(o => { o.visible = m !== 'construccion' || o.userData.orden < 2; });
      ctx.fuegoEncendido = m === 'sellado-fuego'; luz.intensity = 0; if (ctx.fuegoEncendido) fuego.userData.mover(0.6);
      actualizarTumulo(m);
      if (estado.corte) construirTapa(m);
      tapa.visible = estado.corte;
      verGrabados(); penumbra();
      ctx.paisaje.fijarMomento(m);
      if (ctx.vida) ctx.vida.fijarMomento(m);
      ctx.pedirRender();
    }

    ctx.dolmen = {
      fijarMomento(m) { estado.momento = m; aplicar(); },
      momento: () => estado.momento,
      corte(on) {
        estado.corte = on;
        V.cortarMateriales(on ? plano : null);
        if (on) construirTapa(estado.momento);
        tapa.visible = on; penumbra(); if (ctx.rehacerHierba) ctx.rehacerHierba();
        ctx.pedirRender();
      },
      resaltarGrabados(on) { estado.resaltar = on; verGrabados(); ctx.pedirRender(); },
      grabadoDe: id => ortostatos[id],
    };
    ctx.materialCorte = m => V.registrarCorte(m);

    // Animación del fuego (solo si se ve)
    let tiempo = 0.6;
    ctx.animadores.push(dt => {
      if (!gFuego.visible || ctx.animando === false) return false;
      tiempo += dt; fuego.userData.mover(tiempo);
      return true;
    });

    // ---------- Paseo: suelo, zonas y altura de los ojos ----------
    function zona(x, y) {
      const m = estado.momento, { s, t } = V.enEje(x, y), rr = Math.hypot(x, y);
      const camaraAbierta = m !== 'sellado-fuego' && m !== 'sellado-relleno';
      const corredorAbierto = m === 'uso' || m === 'hoy' || m === 'construccion';
      const vestAbierto = m !== 'sellado-relleno';
      if (camaraAbierta && rr < 1.72) return 'camara';
      if (corredorAbierto && s > 1.55 && s < CO.hasta + 0.1 && Math.abs(t) < 0.34) return 'corredor';
      if (vestAbierto && s > CO.hasta - 0.05 && s < 12 && Math.abs(t) < semiVest(s) - 0.12 && eTumulo(x, y) < 1) return 'vestibulo';
      if (eTumulo(x, y) < 1) return 'tumulo';
      return 'fuera';
    }
    const INTERIOR = ['camara', 'corredor', 'vestibulo'];
    V.puedePasar = function (x0, y0, x1, y1) {
      const a = zona(x0, y0), b = zona(x1, y1);
      if (a === b) return true;
      const ia = INTERIOR.includes(a), ib = INTERIOR.includes(b);
      if (ia && ib) return !((a === 'camara' && b === 'vestibulo') || (a === 'vestibulo' && b === 'camara'));
      if (ia || ib) return (a === 'vestibulo' && b === 'fuera') || (a === 'fuera' && b === 'vestibulo');
      return true;
    };
    V.sueloPaseo = function (x, y) {
      const z = zona(x, y);
      if (INTERIOR.includes(z)) return 0.03;
      if (z === 'tumulo') { const h = hMomento(x, y, estado.momento); return h === null ? V.alturaNatural(x, y) : Math.max(h, 0); }
      return V.alturaNatural(x, y);
    };
    V.ojosPaseo = function (x, y) {
      const z = zona(x, y), m = estado.momento, { s } = V.enEje(x, y);
      if (z === 'corredor') return Math.min(1.6, altoCorr(s) - 0.16);
      if (z === 'camara' && (m === 'uso')) return 1.45;
      return 1.6;
    };
    V.cubierto = function (x, y) {   // ¿bajo techo de piedra? (para la antorcha)
      const z = zona(x, y), m = estado.momento;
      return (z === 'camara' && m === 'uso') || (z === 'corredor' && m !== 'construccion');
    };

    // Para la hierba: altura de la superficie, o null donde no crece nada
    V.sobreTumulo = (x, y) => eTumulo(x, y) < 0.99;
    V.alturaPlanta = function (x, y) {
      const n = V.alturaNatural(x, y); if (eTumulo(x, y) >= 1) return n;
      if (estado.corte && plano.normal.x * x - plano.normal.z * y < 0.12) return null;   // mitad retirada en el corte
      const m = estado.momento, { s, t } = V.enEje(x, y), h = hMomento(x, y, m);
      if (m !== 'sellado-relleno' && enVestibulo(s, t, 0.3)) return s > 7 && m !== 'hoy' && Math.abs(t) < semiVest(s) - 0.15 ? n : null;
      if (vestibuloAbierto(m) && hTalud(x, y) < h + 0.1) return null;
      if ((m === 'hoy' || m === 'construccion') && (Math.hypot(x, y) < 3.2 || (s > 0 && s < 6 && Math.abs(t) < 1.4))) return null;
      return Math.max(h, n);
    };

    aplicar();
  };
})(window.MOINA);
