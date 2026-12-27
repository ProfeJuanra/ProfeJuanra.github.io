// Hierba, helechos y guijarros. Cerca de la cámara cada brizna es geometría; más lejos, láminas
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
  // Láminas cruzadas con una casilla de campo.webp (0 hierba verde, 1 helecho, 2 hierba con flores, 3 pasto seco); la base, más oscura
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

  V.construirHierba = function (ctx) {
    const baja = ctx.calidad === 'baja', sel = [], cam = ctx.camera, dir = new THREE.Vector3(), escena = ctx.scene;
    const inst = (g, m, n, nivel, et, nom) => { const o = new THREE.InstancedMesh(g, m, n); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.userData.col = o.instanceColor; o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.name = nom; escena.add(V.marcar(o, nivel, et)); return o; };
    const pon = (o, n, x, y, z, a, e, ey, r, g, b) => { const m = o.instanceMatrix.array, k = n * 16, s = Math.sin(a) * e, c = Math.cos(a) * e; m[k] = c; m[k + 1] = 0; m[k + 2] = -s; m[k + 3] = 0; m[k + 4] = 0; m[k + 5] = ey; m[k + 6] = 0; m[k + 7] = 0; m[k + 8] = s; m[k + 9] = 0; m[k + 10] = c; m[k + 11] = 0; m[k + 12] = x; m[k + 13] = y; m[k + 14] = z; m[k + 15] = 1; const q = o.userData.col.array; q[n * 3] = r; q[n * 3 + 1] = g; q[n * 3 + 2] = b; };
    const listo = o => { o.instanceMatrix.needsUpdate = o.userData.col.needsUpdate = true; };
    const tCampo = V.textura('assets/texturas/campo.webp', { color: true, repite: false, medio: '' });
    const mLam = V.parchear(new THREE.MeshLambertMaterial({ map: tCampo, alphaTest: 0.36, side: THREE.DoubleSide, vertexColors: true }), 'lamCampo', [['#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);']], null);
    mLam.color.setRGB(1.24, 0.93, 0.84);   // hierba de dehesa: verde apagado, tirando a oliva, no césped
    // Lambert calcula la luz en los vértices: las dos caras deben verse igual
    V.parchear(mLam, 'dos', null, [['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;']]);

    // --- Pasto: láminas en un radio amplio y, junto a la cámara, matas de briznas y guijarros ---
    const RL = baja ? 40 : 78, pasoL = baja ? 1.2 : 0.62, GL = [0, 3, 1, 2].map(k => k === 1 ? laminas(1, 3, 0.95, 0.80) : laminas(k, 2, 0.80, 0.40)), lam = inst(GL[0], mLam, Math.ceil(3.3 * RL * RL / pasoL / pasoL), N.DED, 'Hierba', 'hierba');
    // salpicados entre la hierba, solo entonces: helechos bajo los robles y matas con flores
    const hel = inst(GL[2], mLam, baja ? 260 : 900, N.DED, 'Helechos', 'hierba'), flo = inst(GL[3], mLam, baja ? 260 : 900, N.DED, 'Hierba con flores', 'hierba');
    const RB = baja ? 9 : 19, pasoB = baja ? 0.38 : 0.235, bri = inst(mata(baja ? 7 : 11), V.parchear(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), 'mata', null, LUZ), Math.ceil(3.3 * RB * RB / pasoB / pasoB), N.DED, 'Hierba', 'hierba');
    const gui = [0, 1, 2].map(i => { const g = V.modelos.geo['bloque' + i + 'b.granito']; return g && inst(g, V.matGranito({ tierra: 0, liquen: 0.2 }), baja ? 120 : 420, N.DED, 'Guijarros del terreno', 'guijarros'); }).filter(Boolean);
    // Lo que hay en cada celda no cambia: se guarda y al avanzar solo se calculan las celdas nuevas
    const memorias = [], memoria = calc => { let m = new Map(); memorias.push(() => { m = new Map(); }); return (i, j) => { const k = (i + 40000) * 80000 + j + 40000; let v = m.get(k); if (v === undefined) { if (m.size > 160000) m = new Map(); v = calc(i, j); m.set(k, v); } return v; }; };
    const tipo = (x, z, k) => { const d = Math.hypot(x, z), f = V.fbm(x / 13 + 2, z / 13); return d > 31 && f > 0.05 && k < 0.34 ? 1 : d > 17 && V.fbm(x / 8, z / 8 + 6) > 0.12 && k > 0.62 ? 2 : 0; };
    const celdaL = memoria((i, j) => {
      const a = hash(i, j), b = hash(i + 91, j - 37), x = (i + a) * pasoL, z = (j + b) * pasoL, v = V.hierbaEn(x, -z), c = hash(i - 53, j + 61);
      if (c > (v - 0.28) * 1.5) return null;
      const alt = V.alturaPlanta(x, -z); if (alt === null) return null;
      const man = 0.5 + 0.5 * V.fbm(x / 7, z / 7);
      return [x, alt - 0.03, z, a, (0.40 + 0.40 * b * b + 0.45 * man) * Math.min(1, v + 0.15), ctx.esHoy ? 1.12 + 0.36 * a : 1.05 + 0.42 * a, 0.22 * V.paso(0.45, 0.8, 0.5 + 0.5 * V.fbm(x / 19, z / 19 + 5)), ctx.esHoy ? 0 : tipo(x, z, hash(i + 7, j + 3))];
    });
    const celdaB = memoria((i, j) => {
      const a = hash(i, j), b = hash(i + 911, j - 377), x = (i + a) * pasoB, z = (j + b) * pasoB, v = V.hierbaEn(x, -z), c = hash(i - 53, j + 619), man = 0.5 + 0.5 * V.fbm(x / 4, z / 4), alt = V.alturaPlanta(x, -z);
      if (alt === null) return null;
      if (c < (v - 0.16) * (0.35 + 1.1 * man)) return [x, alt - 0.015, z, a, (0.15 + 0.20 * b + 0.22 * man) * (0.35 + 0.75 * v), V.paso(0.2, 0.62, 0.5 + 0.5 * V.fbm(x / 9, z / 9 + 7)) * 0.7 + a * 0.4, -1];
      if (c > 0.962) return [x, alt, z, a, 0.012 + 0.05 * b * b * b, 0.6 + 0.6 * hash(i, j + 77), i & 1 ? 0 : j & 1 ? 1 : 2];
      return null;
    });
    let ux = 1e9, uz = 1e9, bx = 1e9, bz = 1e9, uy = 0;
    ctx.antesDeDibujar.push(function () {
      // centro del detalle: a los pies de quien pasea o, desde lo alto, donde mira la cámara
      cam.getWorldDirection(dir); const alto = Math.max(0, cam.position.y - Math.max(V.alturaNatural(cam.position.x, -cam.position.z), V.alturaPlanta(cam.position.x, -cam.position.z) || 0)), dh = Math.hypot(dir.x, dir.z) || 1, av = Math.min(70, Math.max(0, alto - 3) * dh / Math.max(0.12, -dir.y));
      const cx = cam.position.x + dir.x / dh * av, cz = cam.position.z + dir.z / dh * av, lejos = alto > 60, ver = !ctx.evidenciaActiva;   // con la capa de evidencia, sin hierba suelta: se lee mejor
      lam.visible = hel.visible = flo.visible = !lejos && ver; bri.visible = alto < 14 && ver; gui.forEach(o => { o.visible = alto < 14 && ver; });
      if (!lejos && (Math.hypot(cx - ux, cz - uz) > 9 || Math.abs(alto - uy) > 6)) {
        ux = cx; uz = cz; uy = alto; let n = 0, nh = 0, nf = 0; const M = lam.instanceMatrix.count, cerca = alto < 14 ? RB * 0.62 : 0;
        for (let j = Math.floor((cz - RL) / pasoL); j < (cz + RL) / pasoL; j++) for (let i = Math.floor((cx - RL) / pasoL); i < (cx + RL) / pasoL; i++) {
          if (Math.hypot(i * pasoL - cx, j * pasoL - cz) > RL + 1.5 || n >= M) continue;
          const q = celdaL(i, j); if (!q) continue;
          const d = Math.hypot(q[0] - cx, q[2] - cz); if (d > RL || d < cerca && q[3] > 0.3) continue;
          const e = q[4] * (1 - V.paso(0.6, 1, d / RL)) * (d < cerca + 3 ? 0.8 : 1) * (1 - 0.7 * V.paso(4, 14, alto)), t = q[5], vd = q[6];
          if (q[7] === 1 && nh < hel.instanceMatrix.count) pon(hel, nh++, q[0], q[1], q[2], q[3] * 6.28, 0.6 + e * 0.7, 0.55 + e * 0.75, t, t, t);
          else if (q[7] === 2 && nf < flo.instanceMatrix.count) pon(flo, nf++, q[0], q[1], q[2], q[3] * 6.28, e * 1.5, e * 0.9, t * 0.93, t * 0.95, t * 0.9);
          else if (ctx.esHoy) pon(lam, n++, q[0], q[1], q[2], q[3] * 6.28, e * 1.35, e, t * (0.98 - vd), t * 0.94, t * (1.10 - vd));
          else pon(lam, n++, q[0], q[1], q[2], q[3] * 6.28, e * 1.55, e * 0.80, t * (0.90 + vd), t * 0.93, t * 0.88);
        }
        lam.count = n; hel.count = nh; flo.count = nf; [lam, hel, flo].forEach(listo);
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
            if (ctx.esHoy) pon(bri, n++, q[0], q[1], q[2], q[3] * 6.28, e * 1.25, e, 0.30 + 0.34 * se, 0.30 + 0.17 * se, 0.10 + 0.11 * se);
            else pon(bri, n++, q[0], q[1], q[2], q[3] * 6.28, e * 1.25, e, 0.115 + 0.13 * se, 0.215 + 0.095 * se, 0.045 + 0.035 * se);
          } else {
            const k = q[6], o = gui[k]; if (!o || ng[k] >= o.instanceMatrix.count) continue;
            const e = q[4] * (1 - V.paso(0.75, 1, d / RB)), t = q[5];
            pon(o, ng[k]++, q[0], q[1] + e * 0.2, q[2], q[3] * 6.28, e, e * 0.8, t, t * 0.95, t * 0.86);
          }
        }
        bri.count = n; listo(bri); gui.forEach((o, k) => { o.count = ng[k]; listo(o); });
      }
    });
    ctx.rehacerHierba = () => { memorias.forEach(f => f()); ux = uz = bx = bz = 1e9; lam.geometry = GL[ctx.esHoy ? 1 : 0]; };
    ctx.rehacerHierba();
  };
})(window.MOINA);
