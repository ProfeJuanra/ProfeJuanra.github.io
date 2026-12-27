// El conjunto funerario de Keops y sus alrededores: muro, templos, calzada, pirámides de las reinas, mastabas, barcas, Kefrén, Micerino y la ciudad actual.
// Plantas y posiciones: Lehner (2020, fig. 11.1) y Lehner (1997). Alzados de templos, calzada, muro y casas: hipótesis.
(function (V) {
  'use strict';
  const { A, TAN, PATIO } = V.M;
  const BLANCA = { color: [0.70, 0.62, 0.48], alto: 0.95, ancho: 1.7, junta: 0.012, vario: 0.10, relieve: 0.5, corta: true }, LOCAL = { color: [0.56, 0.45, 0.30], alto: 0.8, ancho: 1.5, junta: 0.02, vario: 0.24, corta: true };
  const malla = (gs, mat, sombra) => V.sombras(new THREE.Mesh(V.unir(gs), mat), sombra);
  const caja = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return g; };

  // Cinta a lo largo de un trazado: sección [desplazamiento lateral, altura] sobre el suelo o a cota fija
  function cinta(tr, sec, cota) {
    const P = [], pts = []; for (let i = 0; i < tr.length - 1; i++) { const [a, b] = [tr[i], tr[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 9)); for (let k = i ? 1 : 0; k <= n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    const an = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const y = cota(p[0], p[1], i / (pts.length - 1)); return sec(p, y).map(([d, h]) => [p[0] - (b[1] - a[1]) / l * d, h, p[1] + (b[0] - a[0]) / l * d]); });
    for (let i = 0; i < an.length - 1; i++) for (let j = 0; j < an[i].length - 1; j++) { const a = an[i][j], b = an[i + 1][j], c = an[i + 1][j + 1], d = an[i][j + 1]; P.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  }
  V.cinta = cinta;

  V.construirConjunto = function (ctx) {
    const { scene } = ctx, baja = ctx.calidad === 'baja', C = V.gCompleta, HOY = V.gHoy, este = V.gEste = V.escombro.slice(), alEste = (g, p) => { este.push(g); p.add(g); return g; };
    const mB = V.matSillar(BLANCA), mL = V.matSillar(LOCAL), basalto = V.matSillar({ color: [0.125, 0.115, 0.105], alto: 1.4, ancho: 1.5, junta: 0.012, rug: 0.62, vario: 0.7, relieve: 0.6 }), granito = V.matSillar({ color: [0.40, 0.20, 0.145], alto: 60, ancho: 60, junta: 0, rug: 0.62, relieve: 0.5 });
    const suelo = (x, z, ep) => V.altura(x, z, ep || 'antes');

    // ---------- Muro del recinto (a unos 10 m; su altura no se conoce con seguridad) ----------
    const m = A + PATIO + 1.5, hm = 4.6, gm = []; for (const s of [-1, 1]) { gm.push(V.talud(2 * m + 3, 3, hm, 0.07, 0, -0.3, s * m)); gm.push(V.talud(3, 2 * m - 3, hm, 0.07, -m, -0.3, 0)); }
    gm.pop(); gm.splice(gm.findIndex((g, i) => i === 1), 1); gm.length = 0;
    for (const s of [-1, 1]) gm.push(V.talud(2 * m + 3, 3, hm, 0.07, 0, -0.3, s * m)); gm.push(V.talud(3, 2 * m - 3, hm, 0.07, -m, -0.3, 0)); for (const s of [-1, 1]) gm.push(V.talud(3, m - 27.6, hm, 0.07, m, -0.3, s * (27.6 + (m - 27.6) / 2)));
    const cima = []; for (const s of [-1, 1]) cima.push(caja(2 * m + 2.7, 0.35, 2.7, 0, hm - 0.3, s * m)); cima.push(caja(2.7, 0.35, 2 * m - 2, -m, hm - 0.3, 0)); for (const s of [-1, 1]) cima.push(caja(2.7, 0.35, m - 27.6, m, hm - 0.3, s * (27.6 + (m - 27.6) / 2)));
    const muro = malla(gm.concat(cima), mB); C.add(muro);

    // ---------- Templo funerario: patio con pilares de granito y suelo de basalto ----------
    const T = new THREE.Group(), x0 = A + PATIO, W = 40.3, D = 52.4, hT = 6.6, muros = [], pil = [], tech = [];
    const par = (cx, cz, w, d) => muros.push(V.talud(w, d, hT, 0.03, cx, 0.25, cz));
    par(x0 + W / 2, -D / 2 + 1.6, W, 3.2); par(x0 + W / 2, D / 2 - 1.6, W, 3.2); par(x0 + 1.5, 0, 3, D - 6.4); for (const s of [-1, 1]) par(x0 + W - 1.5, s * (D / 4 + 0.6), 3, D / 2 - 5.2);
    const px0 = x0 + 12.5, px1 = x0 + W - 7, pz = D / 2 - 8;
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) pil.push(caja(1.05, 4.7, 1.05, px0 + (px1 - px0) * i / 7, 0.3, s * pz)); for (let i = 1; i < 11; i++) for (const x of [px0, px1]) pil.push(caja(1.05, 4.7, 1.05, x, 0.3, -pz + 2 * pz * i / 11)); for (let i = 0; i < 8; i++) for (const k of [1, 2]) pil.push(caja(1.05, 4.7, 1.05, x0 + 6.3 + (k - 1) * 3, 0.3, (i - 3.5) * 3.6));
    for (const s of [-1, 1]) { tech.push(caja(px1 - px0 + 1.6, 0.9, 1.3, (px0 + px1) / 2, 5, s * pz)); tech.push(caja(W - 3, 0.6, pz > 0 ? D / 2 - pz - 1.2 : 1, x0 + W / 2, 5.9, s * (pz + (D / 2 - pz - 1.2) / 2 - 0.4))); } for (const x of [px0, px1]) tech.push(caja(1.3, 0.9, 2 * pz + 1, x, 5, 0));
    tech.push(caja(px0 - x0 - 0.8, 0.6, 2 * pz + 1, (x0 + px0) / 2 + 0.2, 5.9, 0)); tech.push(caja(x0 + W - px1 - 1, 0.6, 2 * pz, (px1 + x0 + W) / 2, 5.9, 0));
    const piso = new THREE.Mesh(caja(W - 1, 0.55, D - 1, x0 + W / 2, -0.25, 0), basalto); T.add(malla(muros, mB), malla(pil, granito), malla(tech, mB)); V.sombras(piso, false); T.add(piso); alEste(T, C);
    // Hoy: el suelo de basalto, con huecos
    const lo = [], rb = V.semilla(4); for (let i = 0; i < 24; i++) for (let j = 0; j < 30; j++) { const x = x0 + 9 + i * 1.12, z = -20 + j * 1.35; if (V.fbm(x / 7, z / 7) + rb() * 0.25 > 0.05) lo.push(caja(1.08, 0.34, 1.31, x, -0.06 - rb() * 0.05, z)); }
    alEste(malla(lo, basalto), HOY);

    // ---------- Calzada y templo del valle ----------
    const tr = [[A + PATIO + W - 1, 0], [674, -138], [828 - 30, -262]], G1 = new THREE.Group(), y1 = -44.6;
    const cotaC = (x, z, t) => { const s = suelo(x, z), l = -t * 44.4 + 0.3; return Math.max(l, Math.min(s + 0.6, l + 3)); };
    G1.add(malla([cinta(tr, (p, y) => { const b = suelo(p[0], p[1]) - 2, e = (y - b) * 0.12; return [[-9.2 - e, b], [-9.2, y], [9.2, y], [9.2 + e, b]].reverse(); }, cotaC)], mL));
    // muros con talud y techo con una rendija para la luz, como en calzadas posteriores
    for (const s of [-1, 1]) G1.add(malla([cinta(tr, (p, y) => [[s * 4.1 - 2.4, y - 0.2], [s * 4.1 - 1.9, y + 4.6], [s * 4.1 + 1.9, y + 4.6], [s * 4.1 + 2.4, y - 0.2]].reverse(), cotaC), cinta(tr, (p, y) => [[s < 0 ? -3 : 0.3, y + 4.6], [s < 0 ? -3 : 0.3, y + 5.2], [s < 0 ? -0.3 : 3, y + 5.2], [s < 0 ? -0.3 : 3, y + 4.6]].reverse(), cotaC)], mB));
    const VT = new THREE.Group(); VT.position.set(828, y1, -286); const vt = [V.talud(64, 58, 1.6, 0.05, 0, -1.8, 0), V.talud(58, 13, 9, 0.06, 0, -0.2, -20), V.talud(58, 13, 9, 0.06, 0, -0.2, 20), V.talud(30, 28, 9, 0.02, -14, -0.2, 0), caja(16, 0.8, 27, 21, 7.6, 0)], vp = []; for (let i = 0; i < 7; i++) for (const x of [15.5, 21, 26.5]) vp.push(caja(1.3, 7.7, 1.3, x, -0.1, (i - 3) * 3.7));
    VT.add(malla(vt, mB), malla(vp, granito)); const rampa = V.talud(26, 16, 1.4, 0.0, 44, -2.6, 0); VT.add(malla([rampa], mL)); G1.add(VT); C.add(G1); este.push(G1);

    // ---------- Pirámides de las reinas y de culto ----------
    const Q = [[190, 46, 24.6, 30.2], [189, 101, 24.9, 30], [187.5, 155, 23.1, 29.6]];   // ±10 m: plano de Lehner, coordenadas publicadas y fotos del profesor
    Q.forEach(([x, z, a, h], i) => {
      const c = V.revestida(a, h, V.hiladas(40, h - 0.6, 1.1, 30 + i).concat([h]), 0); c.position.set(x, -0.1, z); alEste(c, C);
      const al = h * [0.42, 0.40, 0.86][i], n = V.nucleo({ a, h, alto: al, y: V.hiladas(Math.round(al / 0.62), al, 0.8, 30 + i), meter: 1.4, dano: 0.16, sem: 40 + i, w: 1.7 }); n.position.copy(c.position); alEste(n, HOY);
      // capilla en la cara este
      alEste(malla([V.talud(6, 13, 4, 0.05, x + a + 3.4, -0.1, z)], mB), C);
    });
    const cu = V.revestida(10.9, 13.8, V.hiladas(18, 13.4, 0.9, 77).concat([13.8]), 0); cu.position.set(147, -0.1, 97); alEste(cu, C);
    const cuH = V.nucleo({ a: 10.9, h: 13.8, alto: 1.7, y: [0, 0.6, 1.2, 1.7], meter: 0.4, dano: 0.3, sem: 78, w: 1.4 }); cuH.position.copy(cu.position); alEste(cuH, HOY);

    // ---------- Fosas de las barcas ----------
    // Al este, tres fosas con forma de barca, abiertas; al sur, dos rectangulares que se cerraron con losas
    const fosas = V.gFosas = new THREE.Group(); scene.add(fosas); este.push(fosas);
    const barco = (L, w) => { const s = new THREE.Shape(), n = 22; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; i ? s.lineTo(u * L / 2, w / 2 * Math.pow(1 - Math.abs(u) ** 2.4, 0.8)) : s.moveTo(-L / 2, 0); } for (let i = n; i >= 0; i--) { const u = i / n * 2 - 1; s.lineTo(u * L / 2, -w / 2 * Math.pow(1 - Math.abs(u) ** 2.4, 0.8)); } return s; };
    const borde = V.matSillar(Object.assign({}, LOCAL, { alto: 40 })), mP = V.matSillar({ color: [0.40, 0.315, 0.21], alto: 3.1, ancho: 50, junta: 0.01, relieve: 1.6, doble: true, corta: true }), mF = V.matSillar({ color: [0.27, 0.215, 0.145], alto: 60, ancho: 60, junta: 0, relieve: 1.5, doble: true, corta: true });
    // paredes talladas en la roca, algo inclinadas, y fondo con arena
    const hoyo = (pts, hondo, sub) => { const g = new THREE.Group(), P = [], n = pts.length, y1 = -hondo; for (let i = 0; i < n; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % n], k = 0.80; P.push(a, sub, b, a * k, y1, b * k, c, sub, d, c, sub, d, a * k, y1, b * k, c * k, y1, d * k); } const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); w.computeVertexNormals();
      const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, -b) : s.moveTo(a, -b))); const fo = new THREE.Mesh(new THREE.ShapeGeometry(s), mF); fo.rotation.x = -Math.PI / 2; fo.position.y = -hondo + 0.25; g.add(new THREE.Mesh(w, mP), fo); return V.sombras(g); };
    const fosa = (x, z, giro, L, w) => { const f = new THREE.Group(), s = barco(L, w), an = barco(L + 1.6, w + 1.6); an.holes.push(s); const b = new THREE.Mesh(new THREE.ExtrudeGeometry(an, { depth: 0.36, bevelEnabled: false }), borde); b.rotation.x = -Math.PI / 2; b.position.y = -0.16; V.sombras(b); f.add(hoyo(s.getPoints().slice(0, -1).map(p => [p.x, -p.y]), 7, 0.15), b); f.position.set(x, Math.max(-0.05, suelo(x, z)), z); f.rotation.y = giro; fosas.add(f); };
    fosa(A + 30, -52, Math.PI / 2, 51, 7); fosa(A + 30, 54, Math.PI / 2, 51, 7); fosa(A + 62, -12, 0.12, 40, 6);
    const los = [], rf = V.semilla(9); for (const cx of [-24, 24]) for (let i = 0; i < 40; i++) los.push(caja(0.80, 0.7, 4.4 + rf() * 0.4, cx - 16 + i * 0.82, -0.42 + rf() * 0.05, A + 17.2)); const mlos = malla(los, V.matSillar(Object.assign({}, BLANCA, { alto: 40, ancho: 90 }))); C.add(mlos);
    const pozoS = new THREE.Group(), bs = []; for (const cx of [-24, 24]) { const q = hoyo([[-16.3, -2.5], [-16.3, 2.5], [16.3, 2.5], [16.3, -2.5]], 4.5, 0.2); q.position.set(cx, 0, A + 17.2); pozoS.add(q); } for (const cx of [-24, 24]) for (const s of [-1, 1]) bs.push(caja(33.6, 0.6, 0.9, cx, -0.2, A + 17.2 + s * 2.8)); HOY.add(pozoS, malla(bs, borde));

    // ---------- Mastabas de los cementerios del este y del oeste ----------
    const hacerM = (ep) => { const L = [], K = [], r = V.semilla(31), pon = (x, z, w, d, h) => { const y = Math.min(suelo(x - w / 2, z - d / 2, ep), suelo(x + w / 2, z + d / 2, ep), suelo(x, z, ep)); L.push(V.talud(w, d, h * (ep === 'hoy' ? 0.55 + 0.45 * r() : 1) + 1, 0.10, x, y - 1, z));
        // capilla de ofrendas de adobe adosada a la cara este (su tamaño y su sitio a lo largo de la cara son hipótesis)
        if (ep === 'antes') { const k = Math.min(1.5, w / 12), zc = z + d * (0.22 + 0.12 * V.hash(Math.round(x), Math.round(z))); K.push(V.talud(3.6 * k, 5.4 * k, 2.7 * k, 0.05, x + w / 2 + 1.1 * k, suelo(x + w / 2 + 1.5, zc, ep) - 0.6, zc)); } };
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!(i === 3 && j < 3)) pon(246 + i * 31, 2 + j * 46, 18, 38, 6.2); pon(349, 62, 48, 100, 7.5);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if (V.hash(i, j) > 0.06) pon(-171 - i * 25.5, -84 + j * 33, 11.5, 25.5, 5.2);
      pon(-409, -162, 52, 100, 7.5); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) pon(-270 - i * 26, -192 + j * 31, 11, 24, 5); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) pon(-505 - i * 26, -185 + j * 44, 11, 25, 5);
      if (ep === 'hoy') { for (let i = 0; i < 9; i++) pon(-103 + i * 29.5 + r() * 4, 158 + r() * 4, 15, 28, 5); for (let i = 0; i < 60; i++) pon(-165 - r() * 200, -90 + r() * 200, 5 + r() * 5, 8 + r() * 8, 2.6); for (let i = 0; i < 34; i++) pon(240 + r() * 150, 190 + r() * 130, 6 + r() * 8, 9 + r() * 10, 3); }
      const m = malla(L, ep === 'hoy' ? V.matSillar(Object.assign({}, LOCAL, { vario: 0.4, relieve: 1.4 })) : V.matSillar(Object.assign({}, BLANCA, { color: [0.63, 0.54, 0.40] }))); if (!K.length) return m;
      const g = new THREE.Group(); g.add(m, malla(K, V.matSillar({ color: [0.40, 0.31, 0.215], alto: 0.32, ancho: 0.62, junta: 0.02, rug: 0.95, vario: 0.2, relieve: 0.8 }))); return g; };
    C.add(hacerM('antes')); const mh = hacerM('hoy'); HOY.add(mh); este.push();

    // ---------- Kefrén y Micerino, posteriores ----------
    const post = new THREE.Group(), AK = 215.25 / 2, HK = 143.5, k0 = 10.4, yK = V.hiladas(140, HK, 1.05, 55);
    const nK = V.nucleo({ a: AK, h: HK, alto: 101, y: yK, meter: 1.3, sem: 55, w: 3.4, dano: 0.10 }); nK.position.set(-331, k0, 343); post.add(nK);
    let i0 = 0; while (yK[i0] < 99) i0++; let i1 = i0; while (i1 < yK.length - 1 && yK[i1] < 136.4) i1++;
    const cK = V.revestida(AK, HK, yK, 0, i0, i1), mk = cK.material; cK.position.copy(nK.position); post.add(cK);
    const tapa = V.nucleo({ a: AK, h: HK, alto: yK[i1] + 0.2, y: yK, meter: 0.6, sem: 57, w: 2, desde: i1 - 2, dano: 0.3 }); tapa.position.copy(nK.position); post.add(tapa); void mk;
    const nM = V.nucleo({ a: 52, h: 65, alto: 61, y: V.hiladas(78, 65, 1, 66), meter: 1.3, sem: 66, w: 2.6, dano: 0.10 }); nM.position.set(-564, 12, 726); post.add(nM);
    const gM = V.revestida(52.2, 65, V.hiladas(78, 65, 1, 66), 0, 0, 7); gM.material = V.matSillar({ color: [0.34, 0.175, 0.13], alto: 1, ancho: 1.6, rug: 0.8, junta: 0.03 }); gM.position.copy(nM.position); post.add(gM);
    for (let i = 0; i < 3; i++) { const q = V.nucleo({ a: [22, 15.6, 15.6][i], h: [28, 21, 21][i], alto: [24, 17, 18][i], y: V.hiladas(26, [28, 21, 21][i], 1, 70 + i), meter: 1, sem: 70 + i, w: 2.4, dano: 0.15 }); q.position.set(-564 + [48, 0, -48][i], 9, 726 + 86); post.add(q); }
    HOY.add(post);

    // ---------- La Gran Esfinge (solo en «Hoy»: su fecha se discute entre Keops y Kefrén) ----------
    // Posición: diferencia entre las coordenadas publicadas de la Esfinge (29,97526 N, 31,13758 E) y de la Gran Pirámide
    // (29,97917 N, 31,13417 E): unos 329 m al este y 433 m al sur. Mira al este. Medidas de conjunto: 73 × 19 × 20 m.
    // La figura es una silueta simplificada, sin rasgos en la cara (herramientas/modelos/esfinge.py).
    { const e = V.pieza('esfinge'), ex = 329, ez = 433; let y = 1e9; for (const [a, b] of [[0, 0], [-30, 0], [30, 0], [0, 9], [0, -9]]) y = Math.min(y, suelo(ex + a, ez + b, 'hoy'));
      e.position.set(ex, y - 0.2, ez); e.rotation.y = Math.PI / 2; e.name = 'esfinge'; HOY.add(e); V.ESFINGE = [ex, y, ez]; }
    // En «Recién terminada» también se muestra, pero como DUDA: si es de Keops ya estaría; si es de Kefrén, aún no (ver su ficha, nivel «Hipótesis»).
    // Es la misma figura gastada de hoy: no hay datos para dibujarla recién tallada.
    { const e = V.pieza('esfinge'), ex = 329, ez = 433; let y = 1e9; for (const [a, b] of [[0, 0], [-30, 0], [30, 0], [0, 9], [0, -9]]) y = Math.min(y, suelo(ex + a, ez + b, 'antes'));
      e.position.set(ex, y - 0.2, ez); e.rotation.y = Math.PI / 2; e.name = 'esfinge-duda'; C.add(e); este.push(e); }

    // ---------- Casas de adobe junto a la dársena (hipótesis) y ciudad actual ----------
    const casas = [], rc = V.semilla(61); [[1010, -160], [980, 60], [1420, 20], [1330, -350], [560, 210]].forEach(([cx, cz], k) => { for (let i = 0; i < (k === 3 ? 26 : 34); i++) { const x = cx + (rc() - 0.5) * 190, z = cz + (rc() - 0.5) * 120, y = suelo(x, z); if (y < -45.5) continue; const w = 5 + rc() * 7, d = 5 + rc() * 6, h = 2.7 + rc() * 0.9 + (rc() < 0.15 ? 2.4 : 0), g = [caja(w, h + 1, d, 0, -1, 0)]; for (const s of [-1, 1]) { g.push(caja(w, 0.5, 0.4, 0, h, s * (d / 2 - 0.2))); g.push(caja(0.4, 0.5, d, s * (w / 2 - 0.2), h, 0)); } g.push(caja(w * 0.8, 0.25, 2.0, 0, h - 0.6, d / 2 + 1)); const a = (rc() - 0.5) * 0.3 + (rc() < 0.5 ? 0 : Math.PI / 2), G = V.unir(g); G.rotateY(a); G.translate(x, y, z); casas.push(G); } });
    if (casas.length) C.add(malla(casas, V.matSillar({ color: [0.335, 0.245, 0.155], alto: 60, ancho: 90, junta: 0, relieve: 0.8 })));
    ciudad(ctx, HOY);
  };

  // Barrios de Guiza al pie de la meseta: solo dan idea de lo cerca que está hoy la ciudad (trazado inventado)
  function ciudad(ctx, HOY) {
    const baja = ctx.calidad === 'baja', r = V.semilla(77), g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); g.setIndex(Array.from(g.index.array).filter((v, i) => i < 18 || i >= 24)); const L = [];
    const paso = baja ? 46 : 31; for (let x = -1500; x < 4200; x += paso) for (let z = -4200; z < 3600; z += paso) {
      const px = x + (r() - 0.5) * 9, pz = z + (r() - 0.5) * 9, q = r(), q2 = r(), q3 = r(), d = Math.hypot(px - 600, pz); if (q < 0.10 + 0.5 * V.paso(1400, 5200, d)) continue; if (V.fbm(px / 420, pz / 420) > 0.34) continue;
      const h = V.altura(px, pz, 'hoy'); if (h > -36.5 || px < 430 && pz > -500 || px < 640 && Math.abs(pz) < 420) continue; L.push([px, h - 1, pz, paso * (0.5 + 0.34 * q2), 5 + q3 * q3 * 15 + 9 * V.paso(500, 2200, d) * q3, paso * (0.5 + 0.34 * q), V.fbm(px / 700, pz / 700) * 0.35, q3]); }
    if (!baja) for (let i = 0, n = L.length; i < n; i++) { const l = L[i], k = V.hash(i, 5); if (k < 0.42) L.push([l[0] + (k - 0.2) * l[3] * 0.5, l[1] + l[4], l[2] + (V.hash(i, 9) - 0.5) * l[5] * 0.35, l[3] * (0.45 + k * 0.6), l[4] * (0.18 + 0.5 * V.hash(i, 3)), l[5] * (0.5 + k * 0.5), l[6], V.hash(i, 7)]); else if (k > 0.93) L[i][4] *= 1.7; }
    const m = new THREE.MeshLambertMaterial(); V.parchear(m, 'ciudad', V.MW_V, [['#include <common>', '#include <common>\nvarying vec3 vMw;'], ['#include <color_fragment>', `#include <color_fragment>
      vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); if (abs(nw.y) < 0.5) { vec2 q = vec2(abs(nw.x) > 0.5 ? vMw.z : vMw.x, vMw.y) / vec2(3.1, 3.05), p = fract(q), w = fwidth(q); float v = smoothstep(0.30, 0.34, p.x) * smoothstep(0.74, 0.70, p.x) * smoothstep(0.32, 0.36, p.y) * smoothstep(0.80, 0.76, p.y); diffuseColor.rgb *= 1.0 - mix(v * 0.62, 0.13, smoothstep(0.25, 0.8, max(w.x, w.y))); }`]]);
    const M = new THREE.InstancedMesh(g, m, L.length), o = new THREE.Object3D(), c = new THREE.Color(), pal = [[0.36, 0.285, 0.215], [0.41, 0.35, 0.28], [0.31, 0.215, 0.16], [0.44, 0.395, 0.33], [0.38, 0.32, 0.25]];
    L.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.scale.set(l[3], l[4], l[5]); o.rotation.y = l[6]; o.updateMatrix(); M.setMatrixAt(i, o.matrix); const p = pal[Math.floor(l[7] * 4.99)]; M.setColorAt(i, c.setRGB(p[0], p[1], p[2])); });
    M.frustumCulled = false; M.receiveShadow = false; HOY.add(M);
  }
})(window.KEOPS);
