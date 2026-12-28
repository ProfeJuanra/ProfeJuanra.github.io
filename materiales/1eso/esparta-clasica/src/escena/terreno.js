// Terreno de Esparta: relieve real del valle del Eurotas (assets/relieve.bin, ver herramientas/relieve.py).
// El cauce del río se ha deducido del propio relieve (el punto más bajo de cada franja) y es aproximado.
(function (V) {
  'use strict';
  let R = null;
  V.pedirRelieve = () => V.esperar(fetch('assets/relieve.bin').then(r => { if (!r.ok) throw new Error('relieve ' + r.status); return V.descomprimir(r); }).then(buf => {
    const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n;
    const lee16 = g => { const N = g.nx * g.nz, a = new Float32Array(N), d = new DataView(buf, o, N * 2); for (let i = 0; i < N; i++) a[i] = d.getInt16(i * 2, true) / H.escala; o += N * 2; return a; };
    R = { cerca: H.cerca, lejos: H.lejos, c: lee16(H.cerca), l: lee16(H.lejos) };
  })).catch(e => console.warn('Sin relieve', e));
  const lee = (g, a, x, z) => { const u = Math.min(g.nx - 1.001, Math.max(0, (x - g.x0) / g.paso)), v = Math.min(g.nz - 1.001, Math.max(0, (z - g.z0) / g.paso)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * g.nx + i; return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + g.nx] * (1 - fu) + a[k + g.nx + 1] * fu) * fv; };

  // ---------- El Eurotas ----------
  const RIO = V.RIO = [[1060, -1300], [1010, -1200], [983, -1100], [1002, -1000], [1064, -900], [1131, -800], [1168, -700], [1166, -600], [1148, -500], [1155, -400], [1224, -300], [1337, -200], [1448, -100], [1538, 0], [1618, 100], [1693, 200], [1752, 300], [1795, 400], [1846, 500], [1916, 600], [1985, 700], [2039, 800], [2091, 900], [2152, 1000], [2218, 1100], [2265, 1200], [2274, 1300], [2245, 1400], [2200, 1500], [2179, 1600], [2198, 1700], [2251, 1800], [2316, 1900], [2364, 2000], [2368, 2100], [2338, 2200], [2315, 2300], [2325, 2400], [2360, 2500]];
  V.CAUCE = new THREE.CatmullRomCurve3(RIO.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal');
  const MUE = []; for (let i = 0; i <= 400; i++) { const p = V.CAUCE.getPoint(i / 400); MUE.push(p.x, p.z); }
  V.dRio = (x, z) => { let d = 1e9; for (let i = 0; i < MUE.length; i += 2) { const e = (x - MUE[i]) * (x - MUE[i]) + (z - MUE[i + 1]) * (z - MUE[i + 1]); if (e < d) d = e; } return Math.sqrt(d); };

  // Altura del terreno, en metros sobre el nivel del mar
  V.altura = function (x, z) {
    if (!R) return 200;
    const g = R.cerca, dentro = x > g.x0 && z > g.z0 && x < g.x0 + (g.nx - 1) * g.paso && z < g.z0 + (g.nz - 1) * g.paso;
    let h = dentro ? lee(g, R.c, x, z) : lee(R.lejos, R.l, x, z);
    if (dentro && x > 700) { const d = V.dRio(x, z); if (d < 60) h -= 2.6 * (1 - V.paso(10, 60, d)); }   // lecho del río
    return h + 0.5 * V.fbm(x / 23, z / 23) + 0.18 * V.fbm(x / 5.3, z / 5.3);
  };

  function malla(g, a, sub, hueco) {
    const nx = Math.floor((g.nx - 1) / sub) + 1, nz = Math.floor((g.nz - 1) / sub) + 1, P = new Float32Array(nx * nz * 3), I = [], p = g.paso * sub;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, x = g.x0 + i * p, z = g.z0 + j * p; P[k] = x; P[k + 1] = a(x, z); P[k + 2] = z; if (hueco && hueco(x, z, -10)) P[k + 1] -= 6; }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const x = g.x0 + (i + 0.5) * p, z = g.z0 + (j + 0.5) * p; if (hueco && hueco(x, z, p * 0.8)) continue; const k = j * nx + i; I.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
  }

  V.construirTerreno = function (ctx) {
    const baja = ctx.calidad === 'baja', T = 'assets/texturas/', f = v => v.toFixed(3);
    const unif = Object.assign({ tAr: { value: V.textura(T + 'arena.webp', { color: true, medio: 'rgb(172,172,172)' }) }, tArr: { value: V.textura(T + 'arena-r.webp', { medio: 'rgb(128,128,220)' }) } }, V.uPiedra);
    const mat = new THREE.MeshStandardMaterial({ roughness: 1 });
    // Tierra clara y pedregosa del Ática, roca caliza donde hay pendiente y matorral ralo fuera del caserío
    V.parchear(mat, 'terreno', V.MW_V, [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nuniform sampler2D tAr, tArr; vec3 relS;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float lej = vViewPosition.z, a1;
        vec2 gi = mat2(0.80, 0.60, -0.60, 0.80) * vMw.xz; vec3 g0 = texture2D(tRu, vMw.xz / 6.3).rgb, g1 = texture2D(tRu, vMw.xz / 31.0).rgb, g2 = texture2D(tRu, gi / 173.0 + 0.3).rgb, g3 = texture2D(tRu, vMw.xz / 1190.0 + 0.7).rgb;
        vec3 ar = texture2D(tAr, vMw.xz / 2.4).rgb / 0.42, arL = texture2D(tAr, gi / 17.0 + 0.4).rgb / 0.42; ar = mix(ar, arL, smoothstep(12.0, 70.0, lej) * 0.7);
        vec3 ra = texture2D(tArr, vMw.xz / 2.4).rgb; relS = vec3(ra.r - 0.5, 0.0, ra.g - 0.5) * (1.0 - smoothstep(20.0, 90.0, lej));
        vec3 c = vec3(0.46, 0.43, 0.27) * mix(vec3(1.0), ar, 0.8) * (0.66 + 0.34 * ra.b) * (0.82 + 0.20 * g1.r + 0.16 * g2.g);
        // matorral y hierba seca en manchas, lejos del centro
        float campo = smoothstep(520.0, 900.0, length(vMw.xz - vec2(300.0, 100.0)) * 0.55 + (g2.r - 0.5) * 260.0), mata = smoothstep(0.46, 0.66, g1.g * 0.55 + g0.r * 0.45) * (0.35 + 0.65 * campo);
        c = mix(c, mix(vec3(0.20, 0.22, 0.10), vec3(0.33, 0.31, 0.15), g0.b) * (0.6 + 0.8 * g0.g) * ar, mata * 0.9);
        // campos fuera de la ciudad: parcelas de rastrojo, barbecho y olivar (supuesto), en el llano
        vec2 pc = gi / 140.0 + (g2.rg - 0.5) * 0.5, ic = floor(pc), fc = fract(pc); float tp = h2(ic), bd = smoothstep(0.0, 0.05, min(min(fc.x, 1.0 - fc.x), min(fc.y, 1.0 - fc.y)));
        vec3 cp = tp < 0.3 ? vec3(0.56, 0.50, 0.27) : tp < 0.62 ? vec3(0.30, 0.37, 0.15) : vec3(0.27, 0.32, 0.16);
        if (tp >= 0.62) cp = mix(vec3(0.47, 0.40, 0.27), vec3(0.17, 0.21, 0.12), smoothstep(0.55, 0.75, texture2D(tRu, gi / 9.0).r) * (1.0 - smoothstep(500.0, 1400.0, lej)) + 0.35 * smoothstep(500.0, 1400.0, lej));
        c = mix(c, cp * mix(vec3(1.0), ar, 0.6) * (0.8 + 0.4 * g1.r), campo * (0.35 + 0.65 * bd) * smoothstep(0.93, 0.985, nw.y) * 0.85);
        c *= mix(vec3(1.0), vec3(0.93, 0.90, 0.82), smoothstep(0.4, 0.7, g3.g));
        // roca caliza gris azulada donde el terreno se empina
        vec3 rr; vec3 pr = ${baja ? 'piedra1' : 'piedra3'}(vMw, nw, 5.5, rr, a1);
        float ro = smoothstep(0.975, 0.86, nw.y + (g1.g - 0.5) * 0.10 + (g0.r - 0.5) * 0.05);
        vec3 cr = vec3(0.50, 0.47, 0.42) * mix(vec3(1.0), pr, 0.8) * (0.66 + 0.5 * g1.b) * (0.62 + 0.38 * a1); c = mix(c, cr, ro); relS = mix(relS, rr * 1.8, ro * (1.0 - smoothstep(60.0, 260.0, lej)));
        c *= mix(1.0, 0.78 + 0.44 * g3.r, smoothstep(300.0, 2500.0, lej)); diffuseColor.rgb = c * 0.78;`],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.3);'],
    ], unif);
    const C = R ? R.cerca : { x0: -1000, z0: -1000, paso: 50, nx: 41, nz: 41 }, x1 = C.x0 + (C.nx - 1) * C.paso, z1 = C.z0 + (C.nz - 1) * C.paso, g = new THREE.Group();
    // malla de 5 m cerca (en calidad baja, solo alrededor de la Acrópolis; el resto a 10 m) y de 80 m hasta el horizonte
    const fina = { x0: C.x0, z0: C.z0, paso: baja ? 20 : 10, nx: baja ? C.nx : C.nx * 2 - 1, nz: baja ? C.nz : C.nz * 2 - 1 };
    const caja = () => false;
    const a = new THREE.Mesh(malla(fina, V.altura, 1), mat); a.receiveShadow = true; g.add(a);
    if (R) {
      const hueco = (x, z, m) => x > C.x0 + m && x < x1 - m && z > C.z0 + m && z < z1 - m;
      g.add(new THREE.Mesh(malla(R.lejos, V.altura, 1, hueco), mat));
      const L = R.lejos, r = -L.x0, P = [], I = [], n = 48;   // falda hasta el horizonte
      for (let k = 0; k < 4 * n; k++) { const l = k / n | 0, t = (k % n) / n * 2 - 1, p = [[t, -1], [1, t], [-t, 1], [-1, -t]][l], h = V.altura(p[0] * r, p[1] * r); P.push(p[0] * r, h, p[1] * r, p[0] * r * 6, Math.max(h, 40), p[1] * r * 6); const q = (k + 1) % (4 * n); I.push(2 * k, 2 * q, 2 * k + 1, 2 * k + 1, 2 * q, 2 * q + 1); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fg.setIndex(I); fg.computeVertexNormals(); g.add(new THREE.Mesh(fg, mat));
    }
    g.name = 'terreno'; ctx.scene.add(g);
    // El Eurotas: playas de grava a los lados y, encima, el agua (trazado aproximado)
    { const n = 320, su = baja ? '-p' : '';
      const cinta = (an, dy) => { const P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = V.CAUCE.getPoint(i / n), t = V.CAUCE.getTangent(i / n), l = Math.hypot(t.x, t.z) || 1, w = an * (0.8 + 0.4 * V.fbm(i / 9, 3.1)); for (const s of [-1, 1]) { const x = p.x - t.z / l * w * s, z = p.z + t.x / l * w * s; P.push(x, V.altura(p.x, p.z) + dy, z); U.push(s * 0.5 + 0.5, i * 4.5 / 14); } if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
        const gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gr.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gr.setIndex(I); gr.computeVertexNormals(); return gr; };
      const tg = V.textura(T + 'grava' + su + '.webp', { color: true, medio: 'rgb(170,155,130)' }); 
      const playa = new THREE.Mesh(cinta(24, 0.55), V.parchear(new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false }), 'playa', V.MW_V, [
        ['#include <common>', '#include <common>\nvarying vec3 vMw; uniform sampler2D tGr, tRu;'],
        ['#include <color_fragment>', `#include <color_fragment>
          float bo = abs(vUv.x - 0.5) * 2.0, g = texture2D(tRu, vMw.xz / 23.0).r;
          diffuseColor.rgb = texture2D(tGr, vMw.xz / 5.0).rgb * vec3(1.12, 1.08, 1.0) * (0.85 + 0.3 * g); diffuseColor.a = 1.0 - smoothstep(0.55 + 0.3 * g, 1.0, bo);`]], { tGr: { value: tg }, tRu: V.uPiedra.tRu }));
      playa.material.defines = { USE_UV: '' }; playa.receiveShadow = true; playa.renderOrder = 1; ctx.scene.add(playa);
      // Agua: somera y verdosa en las orillas, más oscura en el centro; rizada (relieve de ruido) y con el reflejo del cielo al mirarla de lado
      const agua = new THREE.Mesh(cinta(13, 0.95), V.parchear(new THREE.MeshStandardMaterial({ roughness: 0.16, metalness: 0.0, transparent: true, depthWrite: false }), 'agua', V.MW_V, [
        ['#include <common>', '#include <common>\nvarying vec3 vMw; uniform sampler2D tRu; vec3 relS;'],
        ['#include <color_fragment>', `#include <color_fragment>
          float bo = abs(vUv.x - 0.5) * 2.0; vec2 q = vec2(vUv.x * 3.0, vUv.y);
          vec3 r1 = texture2D(tRu, q * 0.9).rgb, r2 = texture2D(tRu, q * 2.7 + 0.37).rgb; relS = vec3(r1.r + r2.g - 1.0, 0.0, r1.g + r2.r - 1.0);
          float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0), 3.0);
          vec3 hondo = vec3(0.05, 0.16, 0.15), somero = vec3(0.27, 0.34, 0.22), cielo = vec3(0.50, 0.63, 0.74);
          vec3 c = mix(hondo, somero, smoothstep(0.35, 0.95, bo + (r1.b - 0.5) * 0.3)); c *= 0.75 + 0.5 * r2.r; c = mix(c, cielo, 0.04 + 0.45 * fr);
          c += vec3(0.5) * smoothstep(0.74, 0.86, r2.b * r1.g * 1.6) * (0.3 + 0.7 * smoothstep(0.5, 0.9, bo));     // espumas y brillos en los rápidos de la orilla
          diffuseColor.rgb = c; diffuseColor.a = (0.82 + 0.16 * fr) * (1.0 - smoothstep(0.82, 1.0, bo));`],
        ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 0.6);']], { tRu: V.uPiedra.tRu }));
      agua.material.defines = { USE_UV: '' }; agua.renderOrder = 2; ctx.scene.add(agua); }
  };
})(window.ESPARTA);
