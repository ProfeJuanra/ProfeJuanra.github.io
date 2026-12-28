// Terreno de Atenas: relieve real (assets/relieve.bin, ver herramientas/relieve.py) y la meseta de la Acrópolis,
// que se allana y se rodea de su muro porque el modelo de elevaciones (unos 30 m por punto) no recoge los cortados.
(function (V) {
  'use strict';
  let R = null;
  V.pedirRelieve = () => V.esperar(fetch('assets/relieve.bin').then(r => { if (!r.ok) throw new Error('relieve ' + r.status); return V.descomprimir(r); }).then(buf => {
    const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n;
    const lee16 = g => { const N = g.nx * g.nz, a = new Float32Array(N), d = new DataView(buf, o, N * 2); for (let i = 0; i < N; i++) a[i] = d.getInt16(i * 2, true) / H.escala; o += N * 2; return a; };
    R = { cerca: H.cerca, lejos: H.lejos, c: lee16(H.cerca), l: lee16(H.lejos) };
  })).catch(e => console.warn('Sin relieve', e));
  const lee = (g, a, x, z) => { const u = Math.min(g.nx - 1.001, Math.max(0, (x - g.x0) / g.paso)), v = Math.min(g.nz - 1.001, Math.max(0, (z - g.z0) / g.paso)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * g.nx + i; return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + g.nx] * (1 - fu) + a[k + g.nx + 1] * fu) * fv; };

  // ---------- La Acrópolis ----------
  // Ejes propios: «u» a lo largo de la roca (hacia el este-nordeste) y «v» hacia el sur. El giro es aproximado (13°).
  const GIRO = V.GIRO_ACRO = 13 * Math.PI / 180, ca = Math.cos(GIRO), sa = Math.sin(GIRO);
  V.acro = (u, v) => [u * ca + v * sa, -u * sa + v * ca];          // (u, v) → (x, z)
  V.enAcro = (x, z) => [x * ca - z * sa, x * sa + z * ca];          // (x, z) → (u, v)
  // Contorno de la meseta (aproximado: unas 3 hectáreas, como da la bibliografía; no es un levantamiento)
  const CONT = V.CONTORNO_ACRO = [[-166, -6], [-152, -52], [-92, -84], [-20, -97], [50, -94], [106, -74], [136, -34], [141, 10], [110, 44], [40, 52], [-40, 50], [-110, 40], [-152, 26]];
  // distancia con signo al contorno (negativa dentro), en metros
  function dAcro(u, v) {
    let d = 1e9, dentro = false; const n = CONT.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [ax, ay] = CONT[j], [bx, by] = CONT[i], ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((u - ax) * ex + (v - ay) * ey) / (ex * ex + ey * ey)));
      d = Math.min(d, Math.hypot(u - ax - ex * t, v - ay - ey * t));
      if ((ay > v) !== (by > v) && u < ax + (v - ay) / (by - ay) * ex) dentro = !dentro;
    }
    return dentro ? -d : d;
  }
  V.dAcro = (x, z) => dAcro(...V.enAcro(x, z));
  // La meseta sube de los Propíleos (unos 143 m) al Partenón (unos 153 m). Cotas redondeadas.
  V.cotaAcro = u => 143 + 10 * V.paso(-150, -25, u);
  const ANCHO_MURO = V.ANCHO_MURO = 8;   // más ancho que la diagonal de la malla (7,1 m): así el terreno nunca asoma por fuera del muro
  // Altura vista del muro: más alto al sur que al norte y casi nada en la subida del oeste, donde están los Propíleos (supuesto)
  V.altoMuro = (u, v) => 1.2 + (7 + 6 * V.paso(-40, 40, v)) * V.paso(-172, -128, u);

  // Altura del terreno, en metros sobre el nivel del mar
  V.altura = function (x, z) {
    if (!R) return 60;
    const g = R.cerca, dentro = x > g.x0 && z > g.z0 && x < g.x0 + (g.nx - 1) * g.paso && z < g.z0 + (g.nz - 1) * g.paso;
    let h = dentro ? lee(g, R.c, x, z) : lee(R.lejos, R.l, x, z);
    if (Math.abs(x) < 260 && Math.abs(z) < 190) {
      const [u, v] = V.enAcro(x, z), d = dAcro(u, v), m = V.cotaAcro(u);
      if (d < 0.5) return m;
      // bajo el muro el terreno baja hasta su pie; fuera, la ladera enlaza con el relieve real (más despacio en la subida del oeste)
      const pie = m - V.altoMuro(u, v), k = V.paso(ANCHO_MURO, 60 + 70 * V.paso(-110, -170, u), d);
      if (d < ANCHO_MURO) return pie;   // bajo el muro, el terreno cae de golpe hasta su pie
      h = pie + (h - pie) * k;
    }
    return h + 0.5 * V.fbm(x / 23, z / 23) + 0.18 * V.fbm(x / 5.3, z / 5.3);
  };

  function malla(g, a, sub, hueco) {
    const nx = Math.floor((g.nx - 1) / sub) + 1, nz = Math.floor((g.nz - 1) / sub) + 1, P = new Float32Array(nx * nz * 3), I = [], p = g.paso * sub;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, x = g.x0 + i * p, z = g.z0 + j * p; P[k] = x; P[k + 1] = a(x, z); P[k + 2] = z; if (hueco && hueco(x, z, -10)) P[k + 1] -= 6; }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const x = g.x0 + (i + 0.5) * p, z = g.z0 + (j + 0.5) * p; if (hueco && hueco(x, z, p * 0.8)) continue; const k = j * nx + i; I.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
  }

  V.construirTerreno = function (ctx) {
    const baja = ctx.calidad === 'baja', T = 'assets/texturas/', su = baja ? '-p' : '';
    const unif = Object.assign({
      tAr: { value: V.textura(T + 'arena.webp', { color: true, medio: 'rgb(172,172,172)' }) },
      tArr: { value: V.textura(T + 'arena-r.webp', { medio: 'rgb(128,128,220)' }) },
      tGr: { value: V.textura(T + 'grava' + su + '.webp', { color: true, medio: 'rgb(170,155,130)' }) },
      tGrn: { value: V.textura(T + 'grava-n' + su + '.webp', { medio: 'rgb(128,128,255)' }) },
    }, V.uPiedra);
    const mat = new THREE.MeshStandardMaterial({ roughness: 1 });
    // Tierra clara y pedregosa del Ática (ocres, grava caliza y tierra rojiza), roca estratificada en pendientes y campos fuera del caserío
    V.parchear(mat, 'terreno', V.MW_V, [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nuniform sampler2D tAr, tArr, tGr, tGrn; vec3 relS; float rugS;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float lej = vViewPosition.z, a1;
        vec2 gi = mat2(0.80, 0.60, -0.60, 0.80) * vMw.xz; vec3 g0 = texture2D(tRu, vMw.xz / 6.3).rgb, g1 = texture2D(tRu, vMw.xz / 31.0).rgb, g2 = texture2D(tRu, gi / 173.0 + 0.3).rgb, g3 = texture2D(tRu, vMw.xz / 1190.0 + 0.7).rgb;
        vec3 ar = texture2D(tAr, vMw.xz / 2.4).rgb / 0.42, arL = texture2D(tAr, gi / 17.0 + 0.4).rgb / 0.42; ar = mix(ar, arL, smoothstep(14.0, 85.0, lej) * 0.68);
        vec3 grC = texture2D(tGr, vMw.xz / 3.4).rgb / 0.56, grN = texture2D(tGrn, vMw.xz / 3.4).rgb * 2.0 - 1.0;
        vec3 ra = texture2D(tArr, vMw.xz / 2.4).rgb;
        float cerca = 1.0 - smoothstep(22.0, 120.0, lej);
        float pedregal = smoothstep(0.30, 0.72, g0.g * 0.6 + g1.r * 0.4);
        relS = mix(vec3(ra.r - 0.5, 0.0, ra.g - 0.5), vec3(grN.x, 0.0, grN.y) * 0.68, pedregal * 0.68) * cerca;
        // Suelo base del Ática: mezcla de tierra caliza clara y tierra ocre-rojiza (terra rossa) con grava fina
        vec3 baseTierra = mix(vec3(0.55, 0.45, 0.31), vec3(0.51, 0.37, 0.25), smoothstep(0.35, 0.78, g2.b * 0.6 + g1.r * 0.4));
        vec3 c = baseTierra * mix(vec3(1.0), ar, 0.72) * mix(vec3(1.0), clamp(grC, 0.65, 1.35), pedregal * 0.58 * cerca) * (0.68 + 0.32 * ra.b) * (0.82 + 0.18 * g1.r + 0.16 * g2.g);
        // Tierra apisonada y más polvorienta dentro del caserío y caminos
        float campo = smoothstep(520.0, 900.0, length(vMw.xz - vec2(-190.0, -260.0)) + (g2.r - 0.5) * 260.0);
        c = mix(c * vec3(1.04, 1.00, 0.94), c, campo);
        // Matorral seco y hierba rala en manchas orgánicas
        float mata = smoothstep(0.47, 0.68, g1.g * 0.52 + g0.r * 0.48) * (0.28 + 0.72 * campo);
        c = mix(c, mix(vec3(0.24, 0.25, 0.13), vec3(0.39, 0.35, 0.19), g0.b) * (0.68 + 0.64 * g0.g) * mix(vec3(1.0), ar, 0.65), mata * 0.60);
        // Campos fuera de la ciudad: parcelas de rastrojo, barbecho labrado y tierra de olivar (supuesto)
        vec2 pc = gi / 140.0 + (g2.rg - 0.5) * 0.5, ic = floor(pc), fc = fract(pc); float tp = h2(ic), bd = smoothstep(0.0, 0.055, min(min(fc.x, 1.0 - fc.x), min(fc.y, 1.0 - fc.y)));
        float surco = 0.94 + 0.06 * sin(gi.x * 2.2 + g0.r * 2.0) * cerca;
        vec3 cp = tp < 0.4 ? vec3(0.59, 0.50, 0.29) * surco : tp < 0.7 ? vec3(0.46, 0.36, 0.24) * surco : vec3(0.46, 0.39, 0.26);
        ${baja ? `if (tp >= 0.7) cp = mix(vec3(0.47, 0.40, 0.27), vec3(0.20, 0.24, 0.14), smoothstep(0.55, 0.75, texture2D(tRu, gi / 9.0).r) * (1.0 - smoothstep(500.0, 1400.0, lej)) + 0.35 * smoothstep(500.0, 1400.0, lej));`
               : `if (tp >= 0.7) { float lejosOliv = smoothstep(1550.0, 2250.0, length(vMw.xz - vec2(-230.0, -230.0))); cp = mix(mix(vec3(0.49, 0.40, 0.27), vec3(0.35, 0.33, 0.20), smoothstep(0.44, 0.78, g0.g * 0.6 + g1.b * 0.4) * 0.48) * surco, vec3(0.25, 0.28, 0.17), lejosOliv * 0.45); }`}
        c = mix(c, cp * mix(vec3(1.0), ar, 0.55) * (0.82 + 0.36 * g1.r), campo * (0.35 + 0.65 * bd) * smoothstep(0.93, 0.985, nw.y) * 0.84);
        c *= mix(vec3(1.0), vec3(0.93, 0.90, 0.82), smoothstep(0.4, 0.7, g3.g));
        // Roca caliza gris azulada y ocre estratificada en escarpes y laderas (Acrópolis, Areópago, colinas)
        vec3 rr; vec3 pr = ${baja ? 'piedra1' : 'piedra3'}(vMw, nw, 5.2, rr, a1);
        float ro = smoothstep(0.972, 0.85, nw.y + (g1.g - 0.5) * 0.11 + (g0.r - 0.5) * 0.06);
        float estrato = 0.85 + 0.15 * sin(vMw.y * 0.95 + g1.r * 4.5 + g0.g * 1.4);
        vec3 tonoRoca = mix(vec3(0.48, 0.45, 0.40), vec3(0.57, 0.50, 0.39), smoothstep(0.35, 0.75, g1.r));
        vec3 cr = tonoRoca * mix(vec3(1.0), pr, 0.85) * estrato * (0.64 + 0.52 * g1.b) * (0.58 + 0.42 * a1);
        c = mix(c, cr, ro);
        relS = mix(relS, rr * 2.15, ro * (1.0 - smoothstep(80.0, 320.0, lej)));
        rugS = mix(0.97, 0.84, ro);
        c *= mix(1.0, 0.78 + 0.44 * g3.r, smoothstep(300.0, 2500.0, lej)); diffuseColor.rgb = c * 0.79;`],
      ['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor *= rugS;'],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.45);'],
    ], unif);
    const C = R ? R.cerca : { x0: -1000, z0: -1000, paso: 50, nx: 41, nz: 41 }, x1 = C.x0 + (C.nx - 1) * C.paso, z1 = C.z0 + (C.nz - 1) * C.paso, g = new THREE.Group();
    // malla de 5 m cerca (en calidad baja, solo alrededor de la Acrópolis; el resto a 10 m) y de 80 m hasta el horizonte
    const fina = { x0: C.x0, z0: C.z0, paso: baja ? 10 : 5, nx: baja ? C.nx : C.nx * 2 - 1, nz: baja ? C.nz : C.nz * 2 - 1 };
    const caja = (x, z, m) => x > -330 + m && x < 330 - m && z > -230 + m && z < 230 - m;
    const a = new THREE.Mesh(malla(fina, V.altura, 1, baja ? caja : null), mat); a.receiveShadow = true; g.add(a);
    if (baja) { const b = new THREE.Mesh(malla({ x0: -330, z0: -230, paso: 5, nx: 133, nz: 93 }, V.altura, 1), mat); b.receiveShadow = true; g.add(b); }
    if (R) {
      const hueco = (x, z, m) => x > C.x0 + m && x < x1 - m && z > C.z0 + m && z < z1 - m;
      g.add(new THREE.Mesh(malla(R.lejos, V.altura, 1, hueco), mat));
      const L = R.lejos, r = -L.x0, P = [], I = [], n = 48;   // falda hasta el horizonte
      for (let k = 0; k < 4 * n; k++) { const l = k / n | 0, t = (k % n) / n * 2 - 1, p = [[t, -1], [1, t], [-t, 1], [-1, -t]][l], h = V.altura(p[0] * r, p[1] * r); P.push(p[0] * r, h, p[1] * r, p[0] * r * 6, Math.max(h, 40), p[1] * r * 6); const q = (k + 1) % (4 * n); I.push(2 * k, 2 * q, 2 * k + 1, 2 * k + 1, 2 * q, 2 * q + 1); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fg.setIndex(I); fg.computeVertexNormals(); g.add(new THREE.Mesh(fg, mat));
    }
    g.name = 'terreno'; ctx.scene.add(g);
    // El mar (golfo Sarónico), al suroeste
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000), new THREE.MeshStandardMaterial({ color: 0x24465c, roughness: 0.35 })); mar.rotation.x = -Math.PI / 2; mar.position.y = 0.2; ctx.scene.add(mar);
  };
})(window.ATENAS);
