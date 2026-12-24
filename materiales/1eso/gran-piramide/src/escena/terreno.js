// Terreno de Giza: meseta, escarpe, dársena y brazo del Nilo (crecida) o llanura actual, a partir de assets/relieve.bin.
// Cotas y trazado del valle antiguo: reconstrucción de M. Lehner (2020); meseta y desierto: elevaciones SRTM (ver herramientas/relieve.py).
(function (V) {
  'use strict';
  let R = null;
  V.pedirRelieve = () => V.esperar(fetch('assets/relieve.bin').then(r => { if (!r.ok) throw new Error('relieve ' + r.status); return V.descomprimir(r); }).then(buf => {
    const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const d = {};
    for (const k of H.orden) {
      const g = k.startsWith('lejos') ? H.lejos : H.cerca, N = g.nx * g.nz, lo = new Uint8Array(buf, o, N), hi = new Uint8Array(buf, o + N, N), a = new Float32Array(N); o += 2 * N;
      const q = new Int16Array(N); let v = 0;
      for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) { const e = j * g.nx + i; let t = (lo[e] | hi[e] << 8) << 16 >> 16; v = i ? v + t : (j ? q[e - g.nx] : 0) + t; q[e] = v; a[e] = v / H.escala; }
      d[k] = a;
    }
    R = { cerca: H.cerca, lejos: H.lejos, d };
  })).catch(e => console.warn('Sin relieve', e));
  const lee = (g, a, x, z) => { const u = Math.min(g.nx - 1.001, Math.max(0, (x - g.x0) / g.paso)), v = Math.min(g.nz - 1.001, Math.max(0, (z - g.z0) / g.paso)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * g.nx + i; return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + g.nx] * (1 - fu) + a[k + g.nx + 1] * fu) * fv; };
  let epoca = 'antes';
  const M = V.M, P0 = M.A + M.PATIO + 4;
  // Altura del terreno (m sobre la base de la pirámide) en la época que se ve o en la que se pida
  V.altura = function (x, z, ep) {
    if (!R) return 0; ep = ep || epoca;
    const g = R.cerca, dentro = x > g.x0 && z > g.z0 && x < g.x0 + (g.nx - 1) * g.paso && z < g.z0 + (g.nz - 1) * g.paso;
    if (!dentro) return lee(R.lejos, R.d[ep === 'hoy' ? 'lejosHoy' : 'lejosAntes'], x, z);
    const b = Math.max(Math.abs(x), Math.abs(z)), k = V.paso(P0, P0 + 40, b), h = lee(g, R.d[ep], x, z);
    return h + k * (0.45 * V.fbm(x / 17, z / 17) + 0.16 * V.fbm(x / 4.1, z / 4.1)) * V.paso(-45.5, -43, h);
  };

  function malla(g, a, sub, hueco) {
    const nx = Math.floor((g.nx - 1) / sub) + 1, nz = Math.floor((g.nz - 1) / sub) + 1, P = new Float32Array(nx * nz * 3), I = [], p = g.paso * sub;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, x = g.x0 + i * p, z = g.z0 + j * p; P[k] = x; P[k + 1] = a ? a(x, z) : 0; P[k + 2] = z; if (hueco && hueco(x, z, -10)) P[k + 1] -= 9; }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const x = g.x0 + (i + 0.5) * p, z = g.z0 + (j + 0.5) * p; if (hueco && hueco(x, z, p * 0.8)) continue; const k = j * nx + i; I.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
  }

  V.construirTerreno = function (ctx) {
    const baja = ctx.calidad === 'baja', T = 'assets/texturas/', uHoy = { value: 0 }, f = v => v.toFixed(3);
    const unif = Object.assign({ tAr: { value: V.textura(T + 'arena.webp', { color: true, medio: 'rgb(172,172,172)' }) }, tArr: { value: V.textura(T + 'arena-r.webp', { medio: 'rgb(128,128,220)' }) }, uHoy, uObra: V.uObra = { value: 0 }, uFosas: V.uFosas = { value: 0 } }, V.uPiedra);
    const mat = new THREE.MeshStandardMaterial({ roughness: 1 });
    V.parchear(mat, 'terreno', V.MW_V, [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nuniform sampler2D tAr, tArr; uniform float uHoy, uObra, uCorte, uFosas; vec3 relS;\n float fosa(vec2 p, float L, float w) { float u = min(1.0, abs(p.x) / L); return w * pow(1.0 - pow(u, 2.4), 0.8) - abs(p.y); }'],
      ['#include <color_fragment>', `#include <color_fragment>
        if (uCorte > 0.5 && vMw.x > ${f(M.EJE)} && vMw.x < 150.0 && abs(vMw.z) < 150.0) discard;
        // hueco de las fosas de las barcas (mismas medidas que en conjunto.js)
        if (uFosas > 0.5 && vMw.x < 220.0 && vMw.x > -45.0 && abs(vMw.z) < 150.0) { vec2 q = vMw.xz - vec2(${f(M.A + 62)}, -12.0); q = mat2(cos(0.12), sin(0.12), -sin(0.12), cos(0.12)) * q;
          if (max(max(fosa(vec2(vMw.z + 52.0, vMw.x - ${f(M.A + 30)}), 25.5, 3.5), fosa(vec2(vMw.z - 54.0, vMw.x - ${f(M.A + 30)}), 25.5, 3.5)), fosa(q, 20.0, 3.0)) > 0.0) discard;
          if (uFosas > 1.5 && abs(abs(vMw.x) - 24.0) < 16.3 && abs(vMw.z - ${f(M.A + 17.2)}) < 2.5) discard; }
        vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float lej = vViewPosition.z, y = vMw.y, bx = max(abs(vMw.x), abs(vMw.z)), a1;
        vec2 gi = mat2(0.80, 0.60, -0.60, 0.80) * vMw.xz; vec3 g1 = texture2D(tRu, vMw.xz / 31.0).rgb, g2 = texture2D(tRu, vMw.xz / 173.0 + 0.3).rgb, g3 = texture2D(tRu, vMw.xz / 1190.0 + 0.7).rgb, g0 = texture2D(tRu, vMw.xz / 6.3).rgb, g4 = texture2D(tRu, gi / 97.0 + 0.2).rgb; g1 = mix(g1, g4, 0.35 + 0.45 * smoothstep(80.0, 500.0, lej));${baja ? '' : ' g2 = mix(g2, texture2D(tRu, gi / 610.0).rgb, 0.5);'}
        vec3 ar = texture2D(tAr, vMw.xz / 2.4).rgb / 0.42, arL = texture2D(tAr, gi / 17.0 + 0.4).rgb / 0.42; ar = mix(ar, arL, smoothstep(12.0, 70.0, lej) * 0.7);
        vec3 ra = texture2D(tArr, vMw.xz / 2.4).rgb; relS = vec3(ra.r - 0.5, 0.0, ra.g - 0.5) * (1.0 - smoothstep(20.0, 90.0, lej));
        // arena y guijarro del desierto
        vec3 c = vec3(0.50, 0.375, 0.235) * mix(vec3(1.0), ar, 0.8) * (0.62 + 0.38 * ra.b) * (0.80 + 0.22 * g1.r + 0.18 * g2.g) ; c = mix(c, vec3(0.44, 0.35, 0.25) * ar, smoothstep(0.45, 0.75, g2.r) * 0.6);
        c *= mix(vec3(1.0), vec3(0.93, 0.88, 0.80), smoothstep(0.4, 0.7, g3.g));
        // roca: aflora donde hay pendiente; estratos casi horizontales en el escarpe
        vec3 rr; vec3 pr = ${baja ? 'piedra1' : 'piedra3'}(vMw, nw, 5.5, rr, a1), pr2 = texture2D(tCa, plano(vMw / 31.0 + 0.3, nw)).rgb / 0.42;
        float est = texture2D(tRu, vec2(y / 9.0 + g2.r * 0.25, g3.r * 0.4)).r, ro = smoothstep(0.985, 0.86, nw.y + (g1.g - 0.5) * 0.10 + (g0.r - 0.5) * 0.04);
        ro = max(ro, smoothstep(0.60, 0.74, g1.r * 0.55 + g2.b * 0.45) * 0.75 * smoothstep(-40.0, -30.0, y));
        vec3 cr = vec3(0.47, 0.37, 0.25) * mix(vec3(1.0), pr, 0.7) * mix(vec3(1.0), pr2, 0.6) * (0.70 + 0.55 * est) * (0.62 + 0.38 * a1); c = mix(c, cr, ro); relS = mix(relS, rr * 1.8, ro * (1.0 - smoothstep(60.0, 260.0, lej)));
        // valle: limo oscuro, huertas y herbazal junto al agua; hoy, suelo urbano
        float va = smoothstep(-39.0, -43.5, y + (g1.r - 0.5) * 3.0), ve = smoothstep(0.38, 0.62, g2.g * 0.6 + g1.b * 0.4) * smoothstep(-46.0, -45.0, y);
        vec3 limo = vec3(0.235, 0.175, 0.115) * mix(vec3(1.0), ar, 0.7), verde = mix(vec3(0.10, 0.145, 0.045), vec3(0.21, 0.225, 0.075), g1.g) * (0.45 + 0.9 * g0.g) * ar * (0.35 + 1.1 * ${baja ? 'g0.b' : 'texture2D(tRu, vMw.xz / 1.3).g'});
        vec3 cv = mix(limo, verde, ve * 0.9); cv *= mix(1.0, 0.55, smoothstep(-45.4, -46.1, y)); cv = mix(cv, vec3(0.37, 0.325, 0.27) * (0.75 + 0.5 * g1.r), uHoy);
        c = mix(c, cv, va); relS *= 1.0 - 0.5 * va;
        // patio enlosado alrededor de la pirámide y arena acumulada
        float pa = step(bx, ${f(M.A + M.PATIO + 1.2)}), ar2 = smoothstep(0.42, 0.62, g1.r * 0.6 + g0.g * 0.4 + uHoy * 0.10 - (1.0 - uHoy) * 0.30);
        if (pa > 0.5 && uObra < 0.5) { vec2 q = vMw.xz, w = vec2(1.9, 1.35); float fi = floor(q.y / w.y), u = q.x / w.x + h1(fi) * 5.0, id = h2(vec2(floor(u), fi)); vec2 d = min(fract(vec2(u, q.y / w.y)), 1.0 - fract(vec2(u, q.y / w.y))) * w, px = fwidth(q) + 1e-4;
          float j = max(clamp((0.012 + px.x * 0.5 - d.x) / px.x, 0.0, 1.0) * min(1.0, 0.024 / px.x), clamp((0.012 + px.y * 0.5 - d.y) / px.y, 0.0, 1.0) * min(1.0, 0.024 / px.y));
          vec3 lo = mix(vec3(0.60, 0.53, 0.41), vec3(0.50, 0.40, 0.27), uHoy) * mix(vec3(1.0), pr, 0.45) * (0.90 + 0.20 * id * (1.0 - smoothstep(0.5, 1.5, px.x))) * (1.0 - 0.6 * j); lo = mix(lo, c, ar2); c = lo; relS = mix(rr * 0.6 * (1.0 - smoothstep(20.0, 80.0, lej)), relS, ar2); }
        c *= mix(1.0, 0.74 + 0.52 * g3.r, smoothstep(300.0, 2500.0, lej)); relS += vec3(nw.x, 0.0, nw.z) * 2.2 * smoothstep(300.0, 1500.0, lej) * (1.0 - va); diffuseColor.rgb = c * 0.74;`],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.3);'],
    ], unif);
    const G = { antes: new THREE.Group(), hoy: new THREE.Group() }, C = R ? R.cerca : { x0: -1500, z0: -1500, paso: 50, nx: 61, nz: 61 }, x1 = C.x0 + (C.nx - 1) * C.paso, z1 = C.z0 + (C.nz - 1) * C.paso;
    const hueco = (x, z, m) => x > C.x0 + m && x < x1 - m && z > C.z0 + m && z < z1 - m;
    const hacer = ep => {
      const g = G[ep]; if (g.children.length) return;
      const a = new THREE.Mesh(malla(C, (x, z) => V.altura(x, z, ep), baja ? 2 : 1), mat); a.receiveShadow = true; g.add(a);
      if (R) {
        const b = new THREE.Mesh(malla(R.lejos, (x, z) => lee(R.lejos, R.d[ep === 'hoy' ? 'lejosHoy' : 'lejosAntes'], x, z), 1, hueco), mat); g.add(b);
        // Falda hasta el horizonte
        const L = R.lejos, r = -L.x0, P = [], I = [], n = 48; for (let k = 0; k < 4 * n; k++) { const l = k / n | 0, t = (k % n) / n * 2 - 1, p = [[t, -1], [1, t], [-t, 1], [-1, -t]][l], h = lee(L, R.d[ep === 'hoy' ? 'lejosHoy' : 'lejosAntes'], p[0] * r, p[1] * r); P.push(p[0] * r, h, p[1] * r, p[0] * r * 5, h, p[1] * r * 5); const q = (k + 1) % (4 * n); I.push(2 * k, 2 * q, 2 * k + 1, 2 * k + 1, 2 * q, 2 * q + 1); }
        const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.setIndex(I); s.computeVertexNormals(); const nn = s.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
        const ms = new THREE.Mesh(s, mat); ms.material = mat; g.add(ms);
      }
    };
    ctx.scene.add(G.antes, G.hoy);

    // ---------- Agua de la crecida ----------
    const tA = V.tAgua = { value: 0 }, uA = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]);
    Object.assign(uA, { tRu: { value: V.textura(T + 'ruido.webp') }, uT: tA, dirSol: ctx.uCielo.sunDir, colSol: ctx.uCielo.sunCol, top: ctx.uCielo.top, hor: ctx.uCielo.hor, dia: { value: 1 } });
    // En anillos: con dos triángulos enormes se pierde precisión de profundidad y asoma el fondo del río
    const disco = (R, n) => { const P = [], N = [], I = []; for (const r of R) for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2; P.push(Math.cos(t) * r, Math.sin(t) * r, 0); N.push(0, 0, 1); } for (let j = 0; j < R.length - 1; j++) for (let k = 0; k < n; k++) { const a = j * n + k, b = j * n + (k + 1) % n; I.push(a, a + n, b, b, a + n, b + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
    const agua = new THREE.Mesh(disco([0, 400, 900, 1600, 2600, 4200, 7000, 12000, 22000, 42000], 48), new THREE.ShaderMaterial({ uniforms: uA, fog: true,
      vertexShader: 'varying vec3 vW; varying float vFogDepth; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 m = viewMatrix * w; vFogDepth = -m.z; gl_Position = projectionMatrix * m; }',
      fragmentShader: `uniform sampler2D tRu; uniform float uT, dia; uniform vec3 dirSol, colSol, top, hor, fogColor; uniform float fogDensity; varying vec3 vW; varying float vFogDepth;
        void main() {
          vec3 v = normalize(cameraPosition - vW); vec2 p = vW.xz; float d = length(cameraPosition - vW), f1 = 1.0 - smoothstep(15.0, 170.0, d), f2 = 1.0 - smoothstep(150.0, 1500.0, d);
          vec2 a = texture2D(tRu, p / 11.0 + vec2(uT * 0.012, uT * 0.004)).rg * 0.6 + texture2D(tRu, p / 4.3 - vec2(uT * 0.015, uT * 0.021)).gr * 0.6 - 0.6, b = (texture2D(tRu, p / 67.0 + uT * 0.003).rg + texture2D(tRu, mat2(0.8, 0.6, -0.6, 0.8) * p / 149.0 - uT * 0.002).gr - 1.0) * 0.8; float vi = texture2D(tRu, p / 900.0).r;
          vec3 n = normalize(vec3(a.x * 0.075 * f1 + b.x * 0.075 * f2, 1.0, a.y * 0.075 * f1 + b.y * 0.075 * f2)); float fr = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0); fr = min(fr, 0.72);
          vec3 r = reflect(-v, n), ci = mix(hor, top, pow(max(r.y, 0.0), 0.56)) * 0.86;
          vec3 agua = mix(vec3(0.150, 0.118, 0.062), vec3(0.105, 0.098, 0.058), vi) * (0.25 + 0.85 * dia);
          vec3 c = mix(agua, ci, fr) + colSol * pow(max(dot(r, dirSol), 0.0), 320.0) * 0.9 * dia;
          gl_FragColor = vec4(mix(c, fogColor, 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth)), 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` }));
    agua.rotation.x = -Math.PI / 2; agua.position.y = M.AGUA; agua.name = 'agua'; ctx.scene.add(agua);
    (ctx.alCambiarHora = ctx.alCambiarHora || []).push(() => { uA.dia.value = ctx.dia; });

    ctx.terreno = { poner(ep) { epoca = ep; hacer(ep); G.antes.visible = ep === 'antes'; G.hoy.visible = ep === 'hoy'; agua.visible = ep === 'antes'; uHoy.value = ep === 'hoy' ? 1 : 0; }, agua };
  };
})(window.KEOPS);
