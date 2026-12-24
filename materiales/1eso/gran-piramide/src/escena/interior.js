// La pirámide por dentro: se corta por el plano de los pasillos (x = 7,3 m) y se mira hacia el oeste. Todo a su tamaño real.
// Medidas: Petrie (1883), Maragioglio y Rinaldi, Lehner (1997). El Gran Vacío solo se señala: su forma no se conoce.
(function (V) {
  'use strict';
  const { A, H, TAN, H_HOY, EJE: X } = V.M;
  const rect = (z0, z1, y0, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  // pasillo entre dos puntos [z, y] (eje) con altura vertical h
  const tramo = (a, b, h) => [[a[0], a[1] - h / 2], [b[0], b[1] - h / 2], [b[0], b[1] + h / 2], [a[0], a[1] + h / 2]];
  const COL = { pasillo: [0.05, 0.22, 0.85], caliza: [1.0, 0.52, 0.02], granito: [0.85, 0.07, 0.04], roca: [0.42, 0.22, 0.07], nuevo: [0.0, 0.50, 0.26], canal: [0.10, 0.62, 1.0] };
  const sobre = y => -(A - y / TAN), ENT = [sobre(17), 17], FON = [-7.5, -30], CRU = [-76.7, 4.5], G0 = [-41.7, 21.6], G1 = [0.3, 42.1], pen = (G1[1] - G0[1]) / (G1[0] - G0[0]);
  // Cada hueco: polígono convexo [z, y] en sentido antihorario, color y hasta dónde llega hacia el oeste (m)
  const HUECOS = [
    { p: tramo(ENT, FON, 1.33), c: 'pasillo', f: 0.53 }, { p: tramo(FON, [1.6, -30], 0.92), c: 'pasillo', f: 0.42 }, { p: rect(1.45, 9.75, -30.4, -26.5), c: 'roca', f: 13.3 },
    { p: tramo(CRU, G0, 1.33), c: 'pasillo', f: 0.53 }, { p: rect(-41.7, -2.6, 21.2, 22.38), c: 'pasillo', f: 0.53 },
    { p: [[-2.615, 21.2], [2.615, 21.2], [2.615, 25.87], [0, 27.43], [-2.615, 25.87]], c: 'caliza', f: 5.23 },
    { p: [[-41.7, 20.95], [0.3, 41.45], [0.3, 50.05], [-41.7, 29.55]], c: 'caliza', f: 1.05, galeria: true },
    { p: rect(0.3, 5.0, 43.0, 44.1), c: 'pasillo', f: 0.53 }, { p: rect(1.6, 4.55, 43.0, 46.8), c: 'granito', f: 0.83 },
    { p: rect(4.985, 10.215, 43.0, 48.82), c: 'granito', f: 9.75 },
  ];
  for (let i = 0; i < 5; i++) { const y = 50.4 + i * 2.45; HUECOS.push({ p: i < 4 ? rect(4.985, 10.215, y, y + 0.95) : [[4.985, y], [10.215, y], [10.215, y + 1.0], [7.6, y + 2.5], [4.985, y + 1.0]], c: 'granito', f: 9.75 }); }
  HUECOS.push({ p: rect(sobre(24) + 3, sobre(24) + 12, 23, 25), c: 'nuevo', f: 1.05 });
  [[[-40.8, 21.6], [-39.5, 8]], [[-39.5, 8], [-36.5, 1.5]], [[-36.5, 1.5], [-26, -20.8]]].forEach(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * 0.36, ny = (b[0] - a[0]) / l * 0.36; HUECOS.push({ p: [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], c: 'pasillo', f: 0.7 }); });
  // Canales (unos 20 cm de lado): están algo más al oeste; se proyectan sobre el corte
  const canal = (z, y, s, gr, largo) => { const r = gr * Math.PI / 180, d = largo || (A - y / TAN - s * z) / (1 + Math.tan(r) / TAN) / Math.cos(r); return { p: tramo([z, y], [z + s * d * Math.cos(r), y + d * Math.sin(r)], 0.21 / Math.cos(r)), c: 'canal', f: 0.2 }; };
  const CANALES = [canal(4.985, 44, -1, 32.5), canal(10.215, 44, 1, 45), canal(-4.6, 22.6, -1, 39.5, 60), canal(4.6, 22.6, 1, 39.5, 60), { p: rect(-4.7, -2.6, 22.5, 22.71) }, { p: rect(2.6, 4.7, 22.5, 22.71) }];
  const orden = h => { let a = 0; h.p.forEach((q, i) => { const r = h.p[(i + 1) % h.p.length]; a += q[0] * r[1] - r[0] * q[1]; }); if (a < 0) h.p.reverse(); return h; }; HUECOS.concat(CANALES).forEach(orden);

  V.construirInterior = function (ctx) {
    const g = V.gDentro = new THREE.Group(), f = v => (Number.isInteger(v) ? v + '.0' : String(+v.toFixed(4))), uHoy = { value: 0 }; g.visible = false; ctx.scene.add(g);
    // distancia con signo a cada hueco (negativa dentro)
    const planos = L => L.map(h => { const t = h.p.map((q, k) => { const r = h.p[(k + 1) % h.p.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]), n = [(r[1] - q[1]) / l, -(r[0] - q[0]) / l]; return `dot(p, vec2(${f(n[0])}, ${f(n[1])})) - ${f(n[0] * q[0] + n[1] * q[1]).replace('--', '')}`.replace('- -', '+ '); }); const e = t.reduce((a, b) => `max(${a}, ${b})`); return `q = ${e}; if (q < d) { d = q;${h.c && L === HUECOS ? ` col = vec3(${COL[h.c].map(f).join(',')});` : ''} }`; }).join('\n'), glsl = planos(HUECOS);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.95 }); mat.defines = { USE_UV: 1 };
    V.parchear(mat, 'corte', V.MW_V, [
      ['#include <common>', `#include <common>\n${V.GLSL_PIEDRA}\nuniform float uHoy; vec3 relS, brillo; float huecos(vec2 p, out vec3 col) { float d = 1e3, q; col = vec3(0.0);\n${glsl}\n return d; }\n float canales(vec2 p) { float d = 1e3, q;\n${planos(CANALES)}\n return d; }`],
      ['#include <color_fragment>', `#include <color_fragment>
        vec2 p = vMw.zy; float perf = ${f(A)} - max(p.y, 0.0) / ${f(TAN)} - abs(p.x), esc = (floor(p.y / 0.72) + 0.5) * 0.72;
        if (uHoy > 0.5) { perf = ${f(A - 1.25)} - esc / ${f(TAN)} - abs(p.x) + 0.5 * h1(floor(p.y / 0.72)); if (p.y > ${f(H_HOY)}) discard; }
        if (p.y > 0.0 && (perf < 0.0 || p.y > ${f((A - X) * TAN)})) discard;
        vec3 col; float d = huecos(p, col); if (d < 0.0) discard;
        float a1; vec3 p3 = piedra3(vMw, vec3(1.0, 0.0, 0.0), 2.7, relS, a1), p4 = piedra3(vMw + 5.0, vec3(1.0, 0.0, 0.0), 19.0, relS, a1), r1 = texture2D(tRu, p / 13.0).rgb, r2 = texture2D(tRu, p / 61.0).rgb, c;
        float pix = max(fwidth(p.x), fwidth(p.y));
        if (p.y < 0.0) { float es = texture2D(tRu, vec2(p.y / 8.0 + r2.r * 0.12, p.x / 400.0)).r; c = vec3(0.40, 0.31, 0.20) * p3 * p4 * (0.60 + 0.75 * es); c *= 1.0 - 0.5 * smoothstep(0.56, 0.62, texture2D(tRu, vec2(p.y / 3.1 + r1.r * 0.1, p.x / 90.0)).g); }
        else { // relleno de bloques: hiladas irregulares por dentro y buen encaje cerca de los huecos y del revestimiento
          bool reves = uHoy < 0.5 && perf < 2.3, gran = p.x > 3.6 && p.x < 11.6 && p.y > 41.8 && p.y < 60.9; float hh = 0.72, fi = floor(p.y / hh), an = (reves ? 1.5 : 1.1 + 1.0 * h1(fi + 9.0)), u = (p.x + (r1.r - 0.5) * (reves ? 0.0 : 0.25)) / an + h1(fi) * 9.0, id = h2(vec2(floor(u), fi));
          vec2 dj = vec2(min(fract(u), 1.0 - fract(u)) * an, min(fract(p.y / hh + (r1.g - 0.5) * (reves ? 0.0 : 0.13)), 1.0 - fract(p.y / hh + (r1.g - 0.5) * (reves ? 0.0 : 0.13))) * hh); float lj = reves ? 0.008 : 0.016 + 0.030 * r1.b, j = clamp((lj + pix * 0.5 - min(dj.x, dj.y)) / pix, 0.0, 1.0) * min(1.0, 2.0 * lj / pix);
          c = (reves ? vec3(0.655, 0.585, 0.455) : gran ? vec3(0.43, 0.22, 0.16) : vec3(0.53, 0.415, 0.27)) * mix(vec3(1.0), p3, 0.8) * mix(vec3(1.0), p4, 0.5) * (0.80 + 0.36 * mix(id, 0.5, smoothstep(0.3, 1.0, pix)) * (reves ? 0.4 : 1.0)) * (0.9 + 0.2 * r2.g); c *= 1.0 - 0.55 * j; if (!reves && perf < 2.6 && uHoy < 0.5) c *= 0.6; }
        // resplandor de color alrededor de cada hueco, para seguirlos de lejos
        float dc = canales(p), an2 = max(0.09, pix * 2.4), bo = 1.0 - smoothstep(an2 * 0.55, an2, d); c = mix(c, col * 0.9, bo * 0.95); c *= 1.0 - 0.45 * (1.0 - bo) * smoothstep(an2 * 2.2, an2, d); brillo = col * bo * 0.5;
        float lc = 1.0 - smoothstep(pix * 0.6, pix * 1.8, dc); c = mix(c, vec3(0.02, 0.05, 0.09), lc * (1.0 - bo)); lc = smoothstep(pix * 0.6, pix * 1.8, dc) * (1.0 - smoothstep(max(0.10, pix * 2.2), max(0.13, pix * 3.4), dc)) * (1.0 - bo); c = mix(c, vec3(0.10, 0.62, 1.0), lc); brillo += vec3(0.05, 0.30, 0.50) * lc;
        // Gran Vacío: zona aproximada, con trama
        vec2 v = abs(p - vec2(-20.0, 52.0)) - vec2(15.0, 4.5); float dv = max(v.x, v.y), tr = smoothstep(0.35, 0.65, abs(fract((p.x + p.y) / 1.9) - 0.5) * 2.0); if (dv < 0.0) { c = mix(c, vec3(1.0, 0.36, 0.05), 0.28 + 0.34 * tr); brillo += vec3(0.30, 0.10, 0.01) * (0.4 + tr); }
        if (abs(dv) < max(0.16, pix * 1.1) && fract((abs(v.x) > abs(v.y) ? p.y : p.x) / 2.4) < 0.62) { c = vec3(0.65, 0.18, 0.02); brillo = vec3(0.35, 0.09, 0.0); }
        diffuseColor.rgb = c * 0.74;`],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.2 * (1.0 - smoothstep(0.05, 0.4, pix)));'],
      ['#include <emissivemap_fragment>', 'totalEmissiveRadiance += brillo + diffuseColor.rgb * 0.16;'],
    ], Object.assign({ uHoy }, V.uPiedra));
    const pl = new THREE.PlaneGeometry(300, 190); pl.rotateY(Math.PI / 2); pl.translate(X, 53, 0); const cara = new THREE.Mesh(pl, mat); cara.receiveShadow = true; g.add(cara);
    // Hoyo de alrededor, para ver lo que hay bajo la base
    const P = [], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), y0 = -42; q([X, y0, 150], [150, y0, 150], [150, y0, -150], [X, y0, -150]); q([X, y0, -150], [150, y0, -150], [150, 0, -150], [X, 0, -150]); q([150, y0, 150], [X, y0, 150], [X, 0, 150], [150, 0, 150]);
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); hg.computeVertexNormals(); const hoyo = new THREE.Mesh(hg, V.matSillar({ color: [0.36, 0.28, 0.18], alto: 7, ancho: 400, junta: 0.05, doble: true })); hoyo.receiveShadow = true; g.add(hoyo);
    // Los huecos, con su fondo hacia el oeste
    const Q = {}; const mete = (c, ...v) => (Q[c] = Q[c] || []).push(...v);
    HUECOS.forEach(h => {
      const n = h.p.length, xs = [X, X - h.f], c = h.galeria ? 'galeria' : h.c === 'pasillo' || h.c === 'canal' || h.c === 'nuevo' ? 'caliza' : h.c, pt = (k, x) => [x, h.p[k][1], h.p[k][0]];
      if (h.galeria) { // falsa bóveda: siete resaltes que van cerrando la sala, y banquetas junto al suelo
        const alturas = [0, 0.6, 2.3, 3.2, 4.1, 5.0, 5.9, 6.8, 7.7, 8.6], prof = [0.53, 1.03, 0.955, 0.88, 0.805, 0.73, 0.655, 0.58, 0.52]; const [z0, z1] = [-41.7, 0.3], s = (z, hh) => 20.95 + (z - z0) * pen + hh;
        prof.forEach((d, i) => { const a = alturas[i], b = alturas[i + 1], x = X - d; mete(c, [x, s(z0, a), z0], [x, s(z0, b), z0], [x, s(z1, b), z1], [x, s(z0, a), z0], [x, s(z1, b), z1], [x, s(z1, a), z1]); const x2 = X - (prof[i + 1] === undefined ? 0 : prof[i + 1]); mete(c, [x, s(z0, b), z0], [x2, s(z0, b), z0], [x2, s(z1, b), z1], [x, s(z0, b), z0], [x2, s(z1, b), z1], [x, s(z1, b), z1]); });
        for (const z of [z0, z1]) mete(c, [X, s(z, 0), z], [X - 1, s(z, 0), z], [X - 1, s(z, 8.6), z], [X, s(z, 0), z], [X - 1, s(z, 8.6), z], [X, s(z, 8.6), z]); mete(c, [X, s(z0, 0), z0], [X - 0.53, s(z0, 0), z0], [X - 0.53, s(z1, 0), z1], [X, s(z0, 0), z0], [X - 0.53, s(z1, 0), z1], [X, s(z1, 0), z1]); return; }
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; mete(c, pt(k, xs[0]), pt(j, xs[0]), pt(j, xs[1]), pt(k, xs[0]), pt(j, xs[1]), pt(k, xs[1])); }
      for (let k = 1; k < n - 1; k++) mete(c, pt(0, xs[1]), pt(k, xs[1]), pt(k + 1, xs[1]));
    });
    const est = { caliza: { color: [0.62, 0.50, 0.33], alto: 1.2, ancho: 2.2 }, galeria: { color: [0.66, 0.53, 0.35], alto: 1.4, ancho: 2.4 }, granito: { color: [0.46, 0.235, 0.17], alto: 1.16, ancho: 2.6, rug: 0.7 }, roca: { color: [0.36, 0.27, 0.17], alto: 40, ancho: 90, junta: 0, relieve: 1.8 } }, luz = { caliza: 0.20, galeria: 0.30, granito: 0.26, roca: 0.14 };
    for (const c in Q) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(Q[c].flat(), 3)); b.computeVertexNormals(); const m = V.matSillar(Object.assign({ doble: true, junta: 0.012, relieve: 0.7, vario: 0.18 }, est[c])); V.parchear(m, 'luz' + c, null, [['#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.78, 0.50) * ${f(luz[c] * 1.9)};`]]); g.add(new THREE.Mesh(b, m)); }
    // Sarcófago de granito (2,28 × 0,98 × 1,05 m), hacia el oeste de la cámara
    const s = [], cj = (w, h, d, x, y, z) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); s.push(b); }; const sx = -0.9, sz = 7.6; cj(0.98, 0.18, 2.28, sx, 43.09, sz); for (const k of [-1, 1]) { cj(0.15, 0.87, 2.28, sx + k * 0.415, 43.6, sz); cj(0.7, 0.87, 0.15, sx, 43.6, sz + k * 1.065); }
    const sar = new THREE.Mesh(V.unir(s), V.parchear(V.matSillar({ color: [0.20, 0.105, 0.085], alto: 50, ancho: 90, junta: 0, relieve: 0.5, rug: 0.6 }), 'luzs', null, [['#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * 0.5;']])); g.add(sar);
    // Tapones de granito al comienzo del pasillo ascendente
    const tp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.18, 4.6), sar.material); tp.position.set(X - 0.27, CRU[1] + 1.55, CRU[0] + 2.75); tp.rotation.x = -Math.atan(pen); g.add(tp);
    ctx.interior = { poner(si, hoy) { g.visible = si; uHoy.value = hoy ? 1 : 0; V.uCorte.value = si ? 1 : 0; ctx.dentro = si; if (ctx.horaActual) ctx.fijarHora(ctx.horaActual); V.gEste.forEach(o => { if (o.userData.v === undefined) o.userData.v = true; o.visible = !si; }); } };
  };
})(window.KEOPS);
