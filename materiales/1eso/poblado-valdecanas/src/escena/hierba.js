// Hierba, cereal, legumbres y guijarros. Cerca de la cámara cada brizna es geometría; más lejos, láminas
// dibujadas (campo.webp). Todo se recoloca alrededor de quien mira: así cabe en equipos modestos.
(function (V) {
  'use strict';
  const N = V.NIVEL;
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // Una mata: briznas finas, curvas y afiladas, más oscuras en la base
  function mata(briznas) {
    let sd = 33; const q = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
    const P = [], NN = [], C = [];
    for (let b = 0; b < briznas; b++) {
      const a = q() * 6.28, r = q() * 0.2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.55 + q() * 0.45, g = q() * 6.28, lx = Math.cos(g), lz = Math.sin(g), inc = 0.18 + q() * 0.45, w = 0.006 + q() * 0.007, S = 2, pt = [];
      for (let i = 0; i <= S; i++) { const t = i / S, ww = w * (1 - t * 0.92), y = h * t * (1 - 0.18 * t); pt.push([[x + lx * inc * t * t - lz * ww, y, z + lz * inc * t * t + lx * ww], [x + lx * inc * t * t + lz * ww, y, z + lz * inc * t * t - lx * ww], t]); }
      const tn = 0.8 + q() * 0.4;
      for (let i = 0; i < S; i++) {
        const [a0, b0, t0] = pt[i], [a1, b1, t1] = pt[i + 1];
        for (const [p, t] of i === S - 1 ? [[a0, t0], [b0, t0], [a1, t1]] : [[a0, t0], [b0, t0], [b1, t1], [a0, t0], [b1, t1], [a1, t1]]) { P.push(p[0], p[1], p[2]); NN.push(lx * 0.25, 0.95, lz * 0.25); const k = (0.42 + 0.7 * t) * tn; C.push(k, k, k); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  }
  // Láminas cruzadas con una casilla de campo.webp (0 trigo, 1 cebada, 2 legumbre, 3 pasto); la base, más oscura
  function laminas(cas, n, ancho, alto, v1) {
    const P = [], NN = [], U = [], C = [], I = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI + 0.3, c = Math.cos(a), s = Math.sin(a), d = (k - (n - 1) / 2) * 0.12 * ancho, b = P.length / 3;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = (i - 0.5) * ancho; P.push(x * c - s * d, j * alto, x * s + c * d); NN.push(0, 1, 0); U.push((cas + 0.01 + i * 0.98) / 4, 0.004 + j * (v1 || 0.99)); const l = j ? 1.12 : (v1 ? 1.3 : cas === 3 ? 1.0 : 0.6); C.push(l, l, l); }
      I.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    return g;
  }
  // Las plantas reciben la luz como el prado, no como planos sueltos (si no, media mata sale negra)
  const LUZ = [['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;']];

  // Paja suelta de las cubiertas: flecos en el alero y manojos a caballo sobre la cumbrera
  V.pajaCubierta = function (ctx, cb, cima, alero) {
    const c = cb.c, g = c.giro * Math.PI / 180, ux = Math.sin(g), uy = Math.cos(g), P = [], NN = [], C = [], I = [];
    let sd = 77; const q = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; }, denso = ctx.calidad === 'baja' ? 0.4 : 1;
    const paja = (pts, w, nx, ny, nz, wx, wz) => {
      const b = P.length / 3, t = 0.55 + q() * 0.75, n = pts.length;
      pts.forEach(([x, y, h], i) => { const e = w * (i === n - 1 ? 0.35 : 1), l = t * (0.75 + 0.25 * i / n); for (const s of [-1, 1]) { P.push(x + wx * e * s, h, -(y + wz * e * s)); NN.push(nx, ny, nz); C.push(0.40 * l, 0.265 * l, 0.105 * l); } if (i < n - 1) { const k = b + i * 2; I.push(k, k + 1, k + 3, k, k + 3, k + 2); } });
    };
    const L = cima.largo / 2 + 0.12;
    for (let i = 0; i < L * 2 * 260 * denso; i++) {        // cumbrera
      const al = (q() * 2 - 1) * L, d = (q() - 0.5) * 0.35, x0 = c.x + ux * al, y0 = c.y + uy * al, w = 0.30 + q() * 0.26, al2 = cima.y + 0.02 + q() * 0.05, pts = [];
      for (let k = 0; k <= 6; k++) { const s = (k / 6 * 2 - 1) * w, sx = uy * s + ux * d * s, sy = -ux * s + uy * d * s; pts.push([x0 + sx, y0 + sy, al2 - Math.pow(Math.abs(s), 1.35) * cima.cae + (k === 0 || k === 6 ? q() * 0.05 : 0)]); }
      paja(pts, 0.003 + q() * 0.004, 0, 1, 0, ux, uy);
    }
    for (let i = 0; i < 5200 * denso; i++) {                 // alero
      const th = q() * 6.283, a = c.largo / 2 + alero.vuelo, b = c.ancho / 2 + alero.vuelo, A = a * Math.cos(th), B = b * Math.sin(th), x = c.x + A * ux + B * uy, y = c.y + A * uy - B * ux, nx = (A / a / a * ux + B / b / b * uy), ny = (A / a / a * uy - B / b / b * ux), nl = Math.hypot(nx, ny), ex = nx / nl, ey = ny / nl, l = 0.10 + q() * 0.16, h = alero.y + 0.05 + q() * 0.09, j = (q() - 0.5) * 0.08;
      paja([[x - ex * 0.06, y - ey * 0.06, h + 0.05], [x + ex * l * 0.45 - ey * j, y + ey * l * 0.45 + ex * j, h - l * 0.32], [x + ex * l * 0.62 - ey * j * 2, y + ey * l * 0.62 + ex * j * 2, h - l]], 0.0022 + q() * 0.003, ex * 0.5, 0.75, -ey * 0.5, -ey, ex);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
    const m = new THREE.Mesh(geo, V._matPaja || (V._matPaja = V.parchear(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), 'mata', null, LUZ)));
    m.castShadow = m.receiveShadow = true; return V.marcar(m, N.HIP, 'Cubierta vegetal');
  };

  V.construirHierba = function (ctx) {
    const baja = ctx.calidad === 'baja', sel = [], cam = ctx.camera, dir = new THREE.Vector3(), escena = ctx.scene;
    const inst = (g, m, n, nivel, et, nom) => { const o = new THREE.InstancedMesh(g, m, n); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.userData.col = o.instanceColor; o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.name = nom; escena.add(V.marcar(o, nivel, et)); return o; };
    const pon = (o, n, x, y, z, a, e, ey, r, g, b) => { const m = o.instanceMatrix.array, k = n * 16, s = Math.sin(a) * e, c = Math.cos(a) * e; m[k] = c; m[k + 1] = 0; m[k + 2] = -s; m[k + 3] = 0; m[k + 4] = 0; m[k + 5] = ey; m[k + 6] = 0; m[k + 7] = 0; m[k + 8] = s; m[k + 9] = 0; m[k + 10] = c; m[k + 11] = 0; m[k + 12] = x; m[k + 13] = y; m[k + 14] = z; m[k + 15] = 1; const q = o.userData.col.array; q[n * 3] = r; q[n * 3 + 1] = g; q[n * 3 + 2] = b; };
    const listo = o => { o.instanceMatrix.needsUpdate = o.userData.col.needsUpdate = true; };
    const tCampo = V.textura('assets/texturas/campo.webp', { color: true, repite: false, medio: '' });
    const mLam = V.parchear(new THREE.MeshLambertMaterial({ map: tCampo, alphaTest: 0.36, side: THREE.DoubleSide, vertexColors: true }), 'lamCampo', [['#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);']], null);
    // Lambert calcula la luz en los vértices: las dos caras deben verse igual
    V.parchear(mLam, 'dos', null, [['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;']]);

    // --- Cultivos: plantas sembradas una vez en cada parcela ---
    const DEF = { trigo: [0, 0.95, 1.02, 0.36], cebada: [1, 0.95, 0.92, 0.36], legumbre: [2, 0.75, 0.52, 0.55] }, porTipo = { trigo: [], cebada: [], legumbre: [], rastrojo: [] };
    for (const c of ctx.campos) {
      const paso = DEF[c.cultivo][3] * (baja ? 1.7 : 1), ca = Math.cos(c.giro), sa = Math.sin(c.giro);
      for (let ly = -c.largo / 2 + 0.2, j = 0; ly < c.largo / 2 - 0.2; ly += paso, j++) for (let lx = -c.ancho / 2 + 0.2, i = 0; lx < c.ancho / 2 - 0.2; lx += paso, i++) {
        const a = hash(i + c.cx, j), b = hash(i, j + c.cy), x0 = lx + (a - 0.5) * paso, y0 = ly + (b - 0.5) * paso, x = c.cx + x0 * ca - y0 * sa, y = c.cy + x0 * sa + y0 * ca;
        // frente de siega del campo norte: detrás de los segadores solo queda rastrojo
        const segado = c.cx === -10 && y < 59.3 + 0.5 * V.fbm(x / 2, 3) - (x > -4 ? 1.6 : 0);
        if (V.fbm(x / 5 + 9, y / 5) < -0.62) continue;
        porTipo[segado ? 'rastrojo' : c.cultivo].push([x, y, a, b, c]);
      }
    }
    for (const k in porTipo) {
      const l = porTipo[k]; if (!l.length) continue;
      const D = DEF[k] || [0, 0.95, 0.135, 0.36], g = laminas(D[0], baja ? 2 : 3, D[1], D[2], k === 'rastrojo' ? 0.13 : 0);
      const o = inst(g, mLam, l.length, l[0][4].nivel, k === 'rastrojo' ? 'Rastrojo de trigo' : l[0][4].tipo, 'cultivo');
      l.forEach(([x, y, a, b], i) => { const t = (k === 'rastrojo' ? 1.9 : 1) * (0.88 + 0.24 * hash(i, 5) + 0.10 * V.fbm(x / 6, y / 6)), e = 0.86 + b * 0.3; pon(o, i, x, V.altura(x, y) + 0.02, -y, a * 6.28, e, e * (0.9 + 0.16 * V.fbm(x / 7, y / 7 + 3)), t * 1.02, t, t * 0.94); });
      o.count = l.length; o.castShadow = !baja && k !== 'rastrojo'; listo(o);
      if (o.castShadow) o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tCampo, alphaTest: 0.36 });
    }

    // --- Pasto: láminas en un radio amplio y, junto a la cámara, matas de briznas y guijarros ---
    const RL = baja ? 40 : 78, pasoL = baja ? 1.2 : 0.62, lam = inst(laminas(3, 2, 0.80, 0.34), mLam, Math.ceil(3.3 * RL * RL / pasoL / pasoL), N.DED, 'Pasto seco', 'hierba');
    const RB = baja ? 9 : 19, pasoB = baja ? 0.38 : 0.235, bri = inst(mata(baja ? 7 : 11), V.parchear(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), 'mata', null, LUZ), Math.ceil(3.3 * RB * RB / pasoB / pasoB), N.DED, 'Pasto seco', 'hierba');
    const gui = [0, 1, 2].map(i => { const g = V.modelos.geo['canto' + i + '.piedra']; return g && inst(g, V.matModelo('piedra'), baja ? 120 : 420, N.DED, 'Guijarros del terreno', 'guijarros'); }).filter(Boolean);
    // Lo que hay en cada celda no cambia: se guarda y al avanzar solo se calculan las celdas nuevas
    const memoria = calc => { let m = new Map(); return (i, j) => { const k = (i + 40000) * 80000 + j + 40000; let v = m.get(k); if (v === undefined) { if (m.size > 160000) m = new Map(); v = calc(i, j); m.set(k, v); } return v; }; };
    const celdaL = memoria((i, j) => {
      const a = hash(i, j), b = hash(i + 91, j - 37), x = (i + a) * pasoL, z = (j + b) * pasoL, v = V.hierbaEn(x, -z), c = hash(i - 53, j + 61);
      if (c > (v - 0.28) * 1.5 || V.enCampo(ctx, x, -z, 0.3) || V.distRio(x, -z) < 30) return null;
      const man = 0.5 + 0.5 * V.fbm(x / 7, z / 7);
      return [x, V.alturaSitioOGeneral(x, -z) - 0.03, z, a, (0.40 + 0.40 * b * b + 0.45 * man) * Math.min(1, v + 0.15), 1.12 + 0.36 * a, 0.22 * V.paso(0.45, 0.8, 0.5 + 0.5 * V.fbm(x / 19, z / 19 + 5))];
    });
    const celdaB = memoria((i, j) => {
      const a = hash(i, j), b = hash(i + 911, j - 377), x = (i + a) * pasoB, z = (j + b) * pasoB, v = V.hierbaEn(x, -z), c = hash(i - 53, j + 619), man = 0.5 + 0.5 * V.fbm(x / 4, z / 4);
      if (c < (v - 0.16) * (0.35 + 1.1 * man)) return V.enCampo(ctx, x, -z, 0.2) ? null : [x, V.alturaSitioOGeneral(x, -z) - 0.015, z, a, (0.15 + 0.20 * b + 0.22 * man) * (0.35 + 0.75 * v), V.paso(0.2, 0.62, 0.5 + 0.5 * V.fbm(x / 9, z / 9 + 7)) * 0.7 + a * 0.4, -1];
      if (c > 0.962) return [x, V.alturaSitioOGeneral(x, -z), z, a, 0.012 + 0.05 * b * b * b, 0.6 + 0.6 * hash(i, j + 77), i & 1 ? 0 : j & 1 ? 1 : 2];
      return null;
    });
    let ux = 1e9, uz = 1e9, bx = 1e9, bz = 1e9, uy = 0;
    ctx.antesDeDibujar.push(function () {
      // centro del detalle: a los pies de quien pasea o, desde lo alto, donde mira la cámara
      cam.getWorldDirection(dir); const alto = Math.max(0, cam.position.y - V.alturaSuelo(cam.position.x, -cam.position.z)), dh = Math.hypot(dir.x, dir.z) || 1, av = Math.min(70, Math.max(0, alto - 3) * dh / Math.max(0.12, -dir.y));
      const cx = cam.position.x + dir.x / dh * av, cz = cam.position.z + dir.z / dh * av, lejos = alto > 60, ver = !ctx.evidenciaActiva;   // con la capa de evidencia, sin hierba suelta: se lee mejor
      lam.visible = !lejos && ver; bri.visible = alto < 14 && ver; gui.forEach(o => { o.visible = alto < 14 && ver; });
      if (!lejos && (Math.hypot(cx - ux, cz - uz) > 9 || Math.abs(alto - uy) > 6)) {
        ux = cx; uz = cz; uy = alto; let n = 0; const M = lam.instanceMatrix.count, cerca = alto < 14 ? RB * 0.62 : 0;
        for (let j = Math.floor((cz - RL) / pasoL); j < (cz + RL) / pasoL; j++) for (let i = Math.floor((cx - RL) / pasoL); i < (cx + RL) / pasoL; i++) {
          if (Math.hypot(i * pasoL - cx, j * pasoL - cz) > RL + 1.5 || n >= M) continue;
          const q = celdaL(i, j); if (!q) continue;
          const d = Math.hypot(q[0] - cx, q[2] - cz); if (d > RL || d < cerca && q[3] > 0.3) continue;
          const e = q[4] * (1 - V.paso(0.6, 1, d / RL)) * (d < cerca + 3 ? 0.8 : 1), t = q[5], vd = q[6];
          pon(lam, n++, q[0], q[1], q[2], q[3] * 6.28, e * 1.35, e, t * (0.98 - vd), t * 0.94, t * (1.10 - vd));
        }
        lam.count = n; listo(lam);
      }
      if (alto < 14 && Math.hypot(cx - bx, cz - bz) > (baja ? 2.5 : 4)) {
        bx = cx; bz = cz; let n = 0; const M = bri.instanceMatrix.count, ng = gui.map(() => 0);
        for (let j = Math.floor((cz - RB) / pasoB); j < (cz + RB) / pasoB; j++) for (let i = Math.floor((cx - RB) / pasoB); i < (cx + RB) / pasoB; i++) {
          if (Math.hypot(i * pasoB - cx, j * pasoB - cz) > RB + 0.5) continue;
          const q = celdaB(i, j); if (!q) continue;
          const d = Math.hypot(q[0] - cx, q[2] - cz); if (d > RB) continue;
          if (q[6] < 0) {
            if (n >= M) continue;
            const e = q[4] * (1 - V.paso(0.72, 1, d / RB)), se = q[5];
            pon(bri, n++, q[0], q[1], q[2], q[3] * 6.28, e * 1.25, e, 0.30 + 0.34 * se, 0.30 + 0.17 * se, 0.10 + 0.11 * se);
          } else {
            const k = q[6], o = gui[k]; if (!o || ng[k] >= o.instanceMatrix.count) continue;
            const e = q[4] * (1 - V.paso(0.75, 1, d / RB)), t = q[5];
            pon(o, ng[k]++, q[0], q[1] + e * 0.2, q[2], q[3] * 6.28, e, e * 0.8, t, t * 0.95, t * 0.86);
          }
        }
        bri.count = n; listo(bri); gui.forEach((o, k) => { o.count = ng[k]; listo(o); });
      }
    });
  };
})(window.VALDE);
