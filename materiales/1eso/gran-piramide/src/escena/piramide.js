// La pirámide: revestimiento de caliza fina (recién terminada), núcleo de hiladas (hoy y en obras) y cuerpos parecidos (reinas, Kefrén, Micerino).
(function (V) {
  'use strict';
  const { A, H, TAN, H_HOY, EJE } = V.M;

  // Hiladas: gruesas abajo, cada vez más finas y con saltos en los que vuelven a engrosar, como las que midió Petrie (1883).
  // La primera mide 1,49 m; la secuencia exacta de las demás es aproximada y se ajusta a la altura total.
  V.hiladas = function (n, alto, primera, sem) {
    const r = V.semilla(sem || 5), s = [0, 35, 44, 67, 74, 84, 90, 98, 108, 118, 144, 164, 180, 196].map(k => k * n / 203), a = [];
    for (let i = 0; i < n; i++) { let k = 0; while (k < s.length - 1 && s[k + 1] <= i) k++; const t = (i - s[k]) / 14; a.push((0.56 + (k ? 0.36 - k * 0.012 : 0.62) * Math.exp(-t * 1.6)) * (0.96 + 0.08 * r())); }
    a[0] = 0; const f = (alto - primera) / a.reduce((x, y) => x + y, 0); const y = [0, primera]; for (let i = 1; i < n; i++) y.push(y[i] + a[i] * f); return y;   // alturas de los tendeles
  };

  // ---------- Revestimiento ----------
  let mCasing = null;
  function matRevestido() {
    if (mCasing) return mCasing;
    const m = mCasing = new THREE.MeshStandardMaterial({ roughness: 0.52, side: THREE.DoubleSide });
    return V.parchear(m, 'revestido', V.MW_V.concat([['#include <common>', '#include <common>\nattribute vec4 aB; varying vec4 vB;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvB = aB;']]), [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nvarying vec4 vB; vec3 relS; float idB, juB; uniform float uCorte;'],
      ['#include <color_fragment>', `#include <color_fragment>
        if (uCorte > 0.5 && vMw.x > ${EJE.toFixed(2)}) discard;
        float hi = floor(vB.y + 0.5), hh = vB.w, an = (1.15 + 0.95 * h1(hi + 0.5)) * clamp(hh / 0.75, 0.75, 1.7), u = vB.x / an + h1(hi * 1.7) * 11.0; idB = h2(vec2(floor(u), hi)); float idC = h2(vec2(floor(u) + 7.0, hi * 1.3));
        vec2 d = vec2(min(fract(u), 1.0 - fract(u)) * an, min(vB.z, hh - vB.z)), px = vec2(fwidth(vB.x), fwidth(vMw.y)) + 1e-4;
        // juntas finísimas (en la realidad, medio milímetro): se ven solo de cerca
        juB = max(clamp((0.004 + px.x * 0.5 - d.x) / px.x, 0.0, 1.0) * min(1.0, 0.014 / px.x), clamp((0.004 + px.y * 0.5 - d.y) / px.y, 0.0, 1.0) * min(1.0, 0.014 / px.y));
        float lej = smoothstep(0.5, 1.6, max(px.x / 1.4, px.y)); vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); if (!gl_FrontFacing) nw = -nw; float a1; vec3 p3 = piedra3(vMw + idC * 13.0, nw, 3.1, relS, a1);
        vec3 r1 = texture2D(tRu, vMw.zy / 47.0 + vMw.x / 47.0).rgb, r2 = texture2D(tRu, vec2(vB.x / 9.0, vMw.y / 160.0)).rgb;
        vec3 c = mix(vec3(0.655, 0.56, 0.405), vec3(0.59, 0.475, 0.32), idC * 0.55 * (1.0 - lej) + 0.27 * lej); c *= mix(vec3(1.0), p3, 0.20) * (1.0 + 0.13 * (idB - 0.5) * (1.0 - lej)) * (0.90 + 0.13 * r1.g + 0.07 * r2.r);
        c *= mix(vec3(0.90, 0.84, 0.74), vec3(1.0), smoothstep(0.0, 7.0, vMw.y + r1.b * 4.0));   // polvo junto al suelo
        diffuseColor.rgb = c * (1.0 - 0.55 * juB); relS *= 0.35 * (1.0 - smoothstep(0.02, 0.2, px.x)); relS += (vec3(idB, idC, h2(vec2(idB, idC))) - 0.5) * 0.020 * (1.0 - lej);`],
      ['#include <roughnessmap_fragment>', 'float roughnessFactor = roughness + 0.22 * (idB - 0.5) + 0.3 * juB;'],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz);'],
    ], V.uPiedra);
  }
  // Pirámide revestida: cada cara en dos mitades, hundidas «hueco» m en el eje (Keops: 0,95 m)
  V.revestida = function (a, h, y, hueco, desde, hasta) {
    const P = [], N = [], B = [], tan = h / a; desde = desde || 0; hasta = hasta || y.length - 1;
    for (let c = 0; c < 4; c++) { const s = Math.sin(c * Math.PI / 2), k = Math.cos(c * Math.PI / 2);   // c = 0: cara sur (+z)
      for (const m of [-1, 1]) {
        const e1 = [m * a, 0, a], e2 = [0, 0, a - (hueco || 0)], n = new THREE.Vector3(e2[0] - e1[0], 0, e2[2] - e1[2]).cross(new THREE.Vector3(-e1[0], h, -e1[2])).multiplyScalar(m).normalize(); if (n.y < 0) n.negate();
        for (let i = desde; i < hasta; i++) {
          const q = [[0, y[i]], [1, y[i]], [1, y[i + 1]], [0, y[i + 1]]].map(([f, yy]) => { const t = 1 - Math.min(yy, h) / h, x = (e1[0] + (e2[0] - e1[0]) * f) * t, z = (e1[2] + (e2[2] - e1[2]) * f) * t; return [x, yy, z]; });
          for (const j of m < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [x, yy, z] = q[j]; P.push(x * k + z * s, yy, -x * s + z * k); N.push(n.x * k + n.z * s, n.y, -n.x * s + n.z * k); B.push(x + c * 700, i + c * 31, yy - y[i], y[i + 1] - y[i]); }
        }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4));
    const o = new THREE.Mesh(g, matRevestido()); o.castShadow = o.receiveShadow = true; return o;
  };

  // ---------- Núcleo: un bloque por instancia ----------
  const caja = {};
  function geoBloque(baja) {
    if (caja[baja]) return caja[baja];
    const P = [], N = [], I = [], cara = (n, q) => { const b = P.length / 3; q.forEach(p => { P.push(...p); N.push(...n); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    cara([0, 0, 1], [[-0.5, 0, 0], [0.5, 0, 0], [0.5, 1, 0], [-0.5, 1, 0]]); cara([0, 1, 0], [[-0.5, 1, 0], [0.5, 1, 0], [0.5, 1, -1], [-0.5, 1, -1]]);
    if (!baja) { cara([1, 0, 0], [[0.5, 0, 0], [0.5, 0, -1], [0.5, 1, -1], [0.5, 1, 0]]); cara([-1, 0, 0], [[-0.5, 0, -1], [-0.5, 0, 0], [-0.5, 1, 0], [-0.5, 1, -1]]); }
    return caja[baja] = { P, N, I };
  }
  const mats = {};
  function matNucleo(tono, baja) {
    const k = tono.join(); if (mats[k]) return mats[k];
    const m = new THREE.MeshStandardMaterial({ roughness: 0.96 }), f = v => v.toFixed(3);
    return mats[k] = V.parchear(m, 'nucleo' + k + baja, [
      ['#include <common>', `#include <common>
        attribute vec3 iP, iS; attribute vec4 iR; varying vec3 vMw, vL, vS; varying vec2 vI; varying vec3 vNo, vNz;`],
      ['#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal.x * iR.x + normal.z * iR.y, normal.y, normal.z * iR.x - normal.x * iR.y); vNo = normal;'],
      ['#include <begin_vertex>', `vec3 lo = position * iS; vI = iR.zw; vNz = mat3(modelMatrix) * vec3(iR.y, 0.0, iR.x); vL = lo; vS = iS;
        vec3 ra = fract(sin(vec3(iR.z * 91.7 + position.x * 3.1 + position.y * 5.7, iR.z * 47.3 + position.x * 7.9 + position.y * 1.3, iR.z * 17.9 + position.x * 5.3 + position.y * 9.1)) * 43758.5453) - 0.5;
        lo += ra * vec3(0.30, 0.20, 0.42) * min(1.0, iS.y) * (position.z > -0.5 ? 1.0 : 0.0);
        vec3 transformed = vec3(lo.x * iR.x + lo.z * iR.y, lo.y, lo.z * iR.x - lo.x * iR.y) + iP;`],
      ['#include <fog_vertex>', '#include <fog_vertex>\n vMw = (modelMatrix * vec4(transformed, 1.0)).xyz;'],
    ], [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nvarying vec3 vL, vS, vNo, vNz; varying vec2 vI; vec3 relS; float lejN; uniform float uCorte;'],
      ['#include <color_fragment>', `#include <color_fragment>
        if (uCorte > 0.5 && vMw.x > ${f(EJE)}) discard;
        vec3 no = abs(vNo), nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float id = vI.x, a1;
        vec2 px = vec2(length(fwidth(vMw.xz)), fwidth(vMw.y)) + 1e-4; float pix = max(px.x * 0.7, px.y); lejN = smoothstep(0.45, 1.5, pix / vS.y);
        // un bloque ancho se parte en dos con una junta intermedia
        float par = step(1.9, vS.x), cx = vL.x + (id - 0.5) * vS.x * 0.35, lado = par * step(0.0, cx), idb = fract(id * 7.31 + lado * 0.37);
        vec3 p3 = piedra3(vMw + idb * 23.0, nw, 2.3, relS, a1);
        float eh = no.z > 0.5 ? min(vL.y, vS.y - vL.y) : no.y > 0.5 ? -vL.z : min(vL.y, vS.y - vL.y), ev = no.x > 0.5 ? -vL.z : 0.5 * vS.x - abs(vL.x); ev = mix(ev, min(ev, abs(cx)), par);
        vec3 r0 = texture2D(tRu, vMw.xz / 3.7 + vMw.y / 2.9).rgb, r1 = texture2D(tRu, (vMw.xz + vMw.y) / 23.0).rgb, r2 = texture2D(tRu, vec2(vMw.x + vMw.z, vMw.y) / 71.0).rgb;
        float ero = 0.08 + 0.24 * r0.r, e = min(eh, ev), canto = 1.0 - smoothstep(0.0, ero, e), ab = no.y > 0.5 ? smoothstep(vS.z - 1.0, vS.z - 0.2, -vL.z + 0.0) : 0.0;
        vec3 c = vec3(${tono.map(f).join(',')}) * mix(vec3(1.0), p3, 0.85) * (0.70 + 0.42 * mix(idb, 0.5, lejN) + 0.22 * r1.g) * (0.60 + 0.40 * a1);
        c = mix(c, c * vec3(0.70, 0.64, 0.58), smoothstep(0.42, 0.80, r2.g * 0.6 + r1.r * 0.4) * 0.45); c = mix(c, vec3(0.60, 0.52, 0.40) * p3, smoothstep(0.55, 0.9, r2.r * 0.5 + idb * 0.5) * 0.35 * (1.0 - lejN));
        float oc = no.z > 0.5 ? mix(0.55, 1.0, smoothstep(0.0, 0.45, vL.y)) : no.y > 0.5 ? mix(1.0, 0.45, smoothstep(vI.y - 0.55, vI.y + 0.05, -vL.z)) : 0.55;
        float arena = no.y > 0.5 ? smoothstep(0.35, 0.65, r0.g + 0.3 * smoothstep(vI.y - 0.5, vI.y, -vL.z)) : 0.0; c = mix(c, vec3(0.56, 0.44, 0.29) * (0.8 + 0.3 * r0.b), arena * 0.55);
        c *= mix(oc, 0.86, lejN) * (1.0 - 0.45 * canto * (1.0 - smoothstep(0.03, 0.25, pix))); if (ev < 0.03 + 0.03 * r0.b) c *= mix(0.35, 1.0, smoothstep(0.02, 0.2, pix));
        diffuseColor.rgb = c * 0.88; relS *= 2.1 * (1.0 - smoothstep(0.03, 0.4, pix));`],
      ['#include <normal_fragment_maps>', `{ // cantos comidos y, de lejos, la cara entera en vez de escalones
        vec3 b = vec3(0.0); float re = ero * 1.3; if (no.z > 0.5) { b.y = smoothstep(vS.y - re, vS.y, vL.y) * 0.9 - smoothstep(re, 0.0, vL.y) * 0.5; } else if (no.y > 0.5) b.z = smoothstep(re, 0.0, -vL.z) * 0.9;
        if (no.x < 0.5) b.x = (smoothstep(0.5 * vS.x - re, 0.5 * vS.x, vL.x) - smoothstep(0.5 * vS.x - re, 0.5 * vS.x, -vL.x)) * 0.7;
        vec3 fr = normalize(vNormal), nz = normalize(mat3(viewMatrix) * vNz), nx = normalize(cross(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0), nz)), ny = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
        vec3 cerca = normalize(normal + (nx * b.x + ny * b.y + nz * b.z) * (1.0 - lejN) + (viewMatrix * vec4(relS, 0.0)).xyz); normal = normalize(mix(cerca, normalize(nz * 0.786 + ny * 0.618), lejN * 0.85)); }`],
    ].concat([]), V.uPiedra);
  }
  // op: a, h (originales), alto (hasta dónde queda), y (tendeles), meter (m que se ha perdido hacia dentro), w (ancho de bloque), dano, tono, sem, falta(x, y, cara), cima
  V.nucleo = function (op) {
    const baja = V.ctx.calidad === 'baja', o = Object.assign({ meter: 1.5, w: 2.4, dano: 0.09, tono: [0.545, 0.435, 0.295], sem: 3, desde: 0 }, op), g = new THREE.Group(), mat = matNucleo(o.tono, baja), B = geoBloque(baja), tan = o.h / o.a, w0 = baja ? o.w * 2.4 : o.w;
    let n = 0; while (n < o.y.length - 1 && o.y[n + 1] <= o.alto + 0.01) n++;
    const semi = i => o.a - (o.y[i] + o.y[i + 1]) / 2 / tan - o.meter; g.userData.semi = semi; g.userData.n = n;
    g.userData.caras = [];
    for (let c = 0; c < 4; c++) {
      const r = V.semilla(o.sem * 97 + c * 13), iP = [], iS = [], iR = [], s = Math.sin(c * Math.PI / 2), k = Math.cos(c * Math.PI / 2);   // 0 sur, 1 este, 2 norte, 3 oeste
      for (let i = o.desde; i < n; i++) {
        const a = semi(i), hh = o.y[i + 1] - o.y[i], paso = i < n - 1 ? a - semi(i + 1) : 2.2, ancho = w0 * (0.8 + 0.45 * r()), lim = c % 2 ? a - paso * 0.4 : a, nb = Math.max(1, Math.round(2 * lim / ancho));
        let x = -lim;
        for (let b = 0; b < nb; b++) {
          let w = b === nb - 1 ? lim - x : Math.min(lim - x - 0.3 * (nb - 1 - b), 2 * lim / nb * (0.72 + 0.56 * r())); if (w < 0.1) break;
          const xc = x + w / 2; x += w; const esq = Math.min(xc + lim, lim - xc), q = r(), q2 = r();
          let d = (q - 0.5) * 0.46 - (q2 < o.dano ? 0.35 + r() * 0.8 * paso : 0); if (esq < 3.5 && q2 < o.dano * 5) d -= 0.5 * paso; if (o.falta && o.falta(xc, o.y[i], c, w)) continue;
          const z = a + d; iP.push(xc * k + z * s, o.y[i], -xc * s + z * k); iS.push(w - 0.015, hh * (1 + 0.02 * q) - (q2 > 1 - o.dano * 0.6 ? hh * 0.3 * r() : 0), paso + 1.3); iR.push(k, s, r(), paso + d);
        }
      }
      const G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3)); G.setIndex(B.I);
      G.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(iP), 3)); G.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(iS), 3)); G.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(iR), 4)); G.instanceCount = iP.length / 3;
      const m = new THREE.Mesh(G, mat); m.frustumCulled = false; m.receiveShadow = true; m.userData.n = [s, k]; g.add(m); g.userData.caras.push(m);
    }
    // Cuerpo liso interior: cierra los huecos y da la sombra
    const top = semi(n - 1) - 0.4, yt = o.y[n], cu = new THREE.Mesh(V.tronco(o.a - o.meter - 0.9 - o.y[o.desde] / tan, Math.max(0.05, top - 0.7), o.y[o.desde], yt - 0.12), V.matSillar({ color: o.tono.map(v => v * 0.62), corta: true, alto: 0.8, ancho: 1.8, junta: 0.05, boca: !!o.falta }));
    cu.castShadow = cu.receiveShadow = true; g.add(cu);
    // Las caras que no miran a la cámara no se dibujan
    const p = new THREE.Vector3();
    V.ctx.antesDeDibujar.push(() => { if (!V.visible(g)) return; p.copy(V.ctx.camera.position); g.worldToLocal(p); for (const m of g.userData.caras) { const [s, k] = m.userData.n; m.visible = p.x * s + p.z * k > (o.a - o.meter) - Math.max(0, p.y) / tan - 3; } });
    return g;
  };
  V.visible = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  V.tronco = function (a0, a1, y0, y1) {
    const P = [], q = (a, y) => [[-a, y, a], [a, y, a], [a, y, -a], [-a, y, -a]], b = q(a0, y0), t = q(a1, y1);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(...b[i], ...b[j], ...t[j], ...b[i], ...t[j], ...t[i]); }
    P.push(...t[0], ...t[1], ...t[2], ...t[0], ...t[2], ...t[3]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  };

  V.escombro = [];
  V.construirPiramide = function (ctx) {
    const { scene } = ctx, baja = ctx.calidad === 'baja', yk = V.yKeops = V.hiladas(210, H - 2.6, 1.49, 5);
    // --- Recién terminada ---
    const completa = V.gCompleta = new THREE.Group(); completa.add(V.revestida(A, H, yk.concat([H]), 0.95)); scene.add(completa);
    // --- Hoy ---
    const hoy = V.gHoy = new THREE.Group(), tunel = [0.2, 6.6, 1.5, 2.3];   // túnel de al-Mamún, en el eje de la cara
    const yh = V.hiladas(203, H_HOY + 1.2, 1.49, 5);
    const falta = (x, y, c, w) => {
      if (c !== 2) return y > H_HOY - 1.3 && V.hash(x * 3.1, y + c) < 0.45;
      const X = -x;                                              // en la cara norte, x local va hacia el oeste
      if (Math.abs(X - EJE) < 6.2 + w * 0.3 && y > 13.6 && y < 24.5 - Math.abs(X - EJE) * 0.75) return true;      // rebaje de la entrada original
      if (Math.abs(X - tunel[0]) < 1.0 + w * 0.42 && y > 5.2 && y < 8.6) return true;
      return y > H_HOY - 1.3 && V.hash(x * 3.1, y + c) < 0.45;
    };
    hoy.add(V.nucleo({ a: A, h: H, alto: H_HOY + 1.3, y: yh, meter: 1.25, falta, w: 2.35 })); scene.add(hoy);
    entrada(hoy, tunel);
    // Restos del revestimiento al pie de la cara norte
    const r = V.semilla(8), rev = []; for (let x = -15; x < 15;) { const w = 1.1 + r() * 0.9, n = x < -9 || x > 10 ? 0 : 1; for (let j = 0; j <= n; j++) if (r() > 0.12) rev.push([x + w / 2, j, w, r()]); x += w; }
    const g1 = []; rev.forEach(([x, j, w, q]) => { const y0 = j ? 1.49 : 0, h = j ? 1.24 : 1.49, z0 = A - y0 / TAN, b = new THREE.BoxGeometry(w - 0.01, h, 2.2).toNonIndexed(), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i) + h / 2, f = p.getZ(i) > 0; p.setXYZ(i, p.getX(i) + x, y0 + yy, -(f ? z0 - yy / TAN - (q > 0.6 && yy > 0.5 ? 0.25 * q : 0) : z0 - 2.2)); } b.computeVertexNormals(); const a = b.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } b.computeVertexNormals(); g1.push(b); });
    hoy.add(V.sombras(new THREE.Mesh(V.unir(g1), V.matSillar({ color: [0.66, 0.58, 0.45], alto: 30, ancho: 90, vario: 0.1 }))));
    // Piedras caídas y arena al pie
    const L = [[], [], []], rs = V.semilla(21); for (let i = 0; i < (baja ? 260 : 900); i++) { const l = rs() * 4 | 0, t = (rs() - 0.5) * 2 * A, d = A - 1.6 + Math.pow(rs(), 2) * 8, p = [[t, -d], [d, t], [t, d], [-d, t]][l], s = 0.22 + Math.pow(rs(), 3) * 1.3; if (l === 0 && Math.abs(p[0]) < 17) continue; L[i % 3].push({ p: [p[0], -0.12 * s, p[1]], e: [rs() * 0.5, rs() * 6, rs() * 0.4], s: [s, s * 0.8, s] }); }
    L.forEach((l, i) => [l.filter(q => q.p[0] <= EJE), l.filter(q => q.p[0] > EJE)].forEach((m, k) => { const c = V.copiasLOD('sillar' + i, m, baja ? 9 : 24); hoy.add(c); if (k) V.escombro.push(c); }));
    hoy.visible = false;
  };

  // Entrada original (dos pares de losas lisas en V, al fondo de un rebaje) y túnel abierto en la Edad Media
  function entrada(g, tunel) {
    const zc = y => -(A - 1.25 - y / TAN), M = V.matSillar({ color: [0.62, 0.50, 0.35], alto: 0.98, ancho: 2.1, junta: 0.02, relieve: 2.2, corta: true, vario: 0.4 }), Ml = V.matSillar({ color: [0.70, 0.595, 0.43], alto: 60, ancho: 90, junta: 0, relieve: 0.6, corta: true, vario: 0.1 }), osc = new THREE.MeshBasicMaterial({ color: 0x070504 });
    const L = [], S = [], r = V.semilla(14), zf = zc(23.2);
    const losa = (x, y, z, w, h, d, k) => { const b = new THREE.BoxGeometry(w, h, d, 3, 2, 3), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) + x, c = p.getY(i) + y, e = p.getZ(i) + z, n = (k || 0.16) * V.fbm(a * 0.9 + c * 0.7, e * 0.9 - c * 1.3), c2 = Math.abs(p.getX(i)) > w * 0.49 && Math.abs(p.getY(i)) > h * 0.49 ? 0.93 : 1; p.setXYZ(i, x + p.getX(i) * c2 + n, y + p.getY(i) * c2 + n * 0.6, z + p.getZ(i) + n); } const t = b.toNonIndexed(); t.computeVertexNormals(); L.push(t); };
    // losas en V: cuatro piezas con junta vertical en el centro
    [[24.3, 2.25, 4.05, 0], [21.75, 2.05, 3.75, 0.05]].forEach(([y, gr, an, dz]) => { for (const s of [-1, 1]) { const q = new THREE.Shape(), b = 0.80; [[0.02, y], [an, y - an * b], [an - 0.75, y - an * b - gr * 0.62], [0.02, y - gr]].forEach((v, i) => (i ? q.lineTo(s * v[0], v[1]) : q.moveTo(s * v[0], v[1]))); const e = new THREE.ExtrudeGeometry(q, { depth: 2.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }); e.translate(EJE, 0, zf - 0.55 - dz); S.push(e); } });
    for (let y = 15.2; y < 25.6; y += 0.98) { const w0 = 4.6 + 0.5 * Math.sin(y * 2.7), z1 = zc(y), d = zf + 1.6 - z1; for (const s of [-1, 1]) for (let k = 0; k < 1; k++) { const w = 1.3 + r() * 1.3; losa(EJE + s * (w0 + 0.7 + k * 1.75), y + 0.49, z1 + d / 2 + (k ? 0 : 0.5 + r() * 0.9), w, 0.96, d); } }      // costados
    for (let x = -6; x < 6; x += 1.9) { losa(EJE + x + 0.95, 24.3, zf + 0.9, 1.86, 1.1, 1.6); }
    for (let x = -6.2, k = 0; x < 6; k++) { const w = 2.2 + r() * 2.4; losa(EJE + x + w / 2, 14.75, zc(14.7) + 3.2, Math.min(w, 6.4 - x) - 0.05, 1.15, 6.2, 0.07); losa(EJE + x + w / 2, 15.75, zf - 0.6 - r() * 0.5, Math.min(w, 5.4 - x) - 0.05, 0.9, 2.4, 0.07); x += w; }
    for (const s of [-1, 1]) losa(EJE + s * 2.3, 17.3, zf + 0.35, 2.5, 2.3, 2.0, 0.06);
    g.add(V.sombras(new THREE.Mesh(V.unir(L), M)), V.sombras(new THREE.Mesh(V.unir(S), Ml)));
    const fo = new THREE.Mesh(new THREE.BoxGeometry(12, 11, 0.6), V.matSillar({ color: [0.52, 0.42, 0.28], alto: 0.95, ancho: 1.7, junta: 0.03, corta: true })); fo.position.set(EJE, 20, zf + 1.6); fo.receiveShadow = true; g.add(fo);
    const boca = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.4), osc); boca.position.set(EJE, 17.7, zf + 0.75); boca.rotation.y = Math.PI; g.add(boca);
    // túnel: sin puerta ni marco, un boquete en la sillería
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.7, 3), new THREE.MeshBasicMaterial({ color: 0x0a0705, side: THREE.BackSide })); t.position.set(tunel[0], 6.7, zc(6.7) + 2.6); g.add(t);
    L.length = 0; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) losa(tunel[0] + s * (1.55 + 0.2 * r()), 5.75 + i * 0.95, zc(5.7 + i) + 1.2, 1.0, 0.95, 2.4); losa(tunel[0], 8.75, zc(8.6) + 1.2, 3.6, 0.9, 2.6);
    g.add(V.sombras(new THREE.Mesh(V.unir(L), M)));
  }
})(window.KEOPS);
