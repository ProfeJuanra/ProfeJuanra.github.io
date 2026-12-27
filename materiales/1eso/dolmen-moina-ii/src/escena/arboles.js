/*
  Árboles y matorral orgánicos (robledal y encinar de La Vera).
  - Tronco y ramas fractales: CatmullRomCurve3 con radio variable y corteza irregular.
  - Copa: varias matas de ramitas dobladas con ruido Simplex; las hojas reciben la luz según la
    forma de la copa y las de dentro quedan en sombra.
  - Tres niveles según la distancia a la cámara: árbol completo, árbol ligero (menos ramitas y más
    grandes) y lámina con la imagen del propio árbol, que el equipo dibuja al arrancar.
  Especies probables en la época (melojo, encina, brezo y jara): «Deducido». Hoy: árboles dispersos.
  Cada grupo puede verse siempre o solo en un momento («entonces» u «hoy»).
*/
(function (V) {
  'use strict';
  const N = V.NIVEL;
  // copa: radio y semialtura; lob: matas de la copa; cel: ramita de hojas.webp
  const ESPECIES = {
    encina: { alto: 1.9, r: 0.27, copa: [3.1, 1.9], lob: 15, rl: 1.15, hojas: 1700, tam: 0.62, cel: 0, corteza: [[70, 60, 48], [112, 100, 84]], tono: [1, 1, 1], et: 'Encinas' },
    roble: { alto: 3.3, r: 0.26, copa: [2.7, 3.3], lob: 17, rl: 1.2, hojas: 2400, tam: 0.64, cel: 1, corteza: [[78, 70, 60], [128, 120, 106]], tono: [0.66, 0.575, 0.72], et: 'Robles melojos' },
    jara: { alto: 0.1, r: 0.035, copa: [0.8, 0.5], lob: 7, rl: 0.42, hojas: 230, tam: 0.42, cel: 3, mata: true, corteza: [[70, 52, 38], [100, 80, 60]], tono: [0.92, 1, 0.9], et: 'Matorral (jara, brezo y retama)' },
    retama: { alto: 0.12, r: 0.03, copa: [0.75, 0.75], lob: 6, rl: 0.45, hojas: 230, tam: 0.5, cel: 3, mata: true, corteza: [[84, 80, 50], [112, 110, 74]], tono: [1.35, 1.32, 0.85], et: 'Matorral (jara, brezo y retama)' },
  };

  let rnd = null;
  function semilla(s) { let x = s >>> 0; rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
  const simplex = THREE.SimplexNoise ? new THREE.SimplexNoise({ random: () => 0.37 }) : null;
  const ruido = (x, y, z) => simplex ? simplex.noise3d(x, y, z) : Math.sin(x * 3.1 + y * 1.7 + z * 2.3);
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // Acumulador de geometría: posición, normal, uv y claridad
  const saco = () => ({ p: [], n: [], u: [], c: [], i: [] });
  function geometria(s) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(s.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3));
    g.setIndex(s.i); return g;
  }
  function tubo(s, pts, r0, r1, segs, lados) {
    const curva = new THREE.CatmullRomCurve3(pts), m = curva.computeFrenetFrames(segs, false), c = v3(), base = s.p.length / 3, n = v3();
    let largo = 0; const ant = v3().copy(pts[0]);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs; curva.getPointAt(t, c); largo += c.distanceTo(ant); ant.copy(c);
      const r = r0 + (r1 - r0) * Math.pow(t, 0.8);
      for (let j = 0; j <= lados; j++) {
        const a = j / lados * Math.PI * 2;
        n.copy(m.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(m.binormals[i], Math.sin(a));
        const k = r * (1 + 0.16 * ruido(n.x * 1.6 + c.x, n.y * 1.6 + c.y * 1.4, n.z * 1.6 + c.z));
        s.p.push(c.x + n.x * k, c.y + n.y * k, c.z + n.z * k); s.n.push(n.x, n.y, n.z);
        s.u.push(j / lados * Math.max(1, Math.round(r0 * 8)), largo * 0.8); s.c.push(1, 1, 1);
        if (i < segs && j < lados) { const q = base + i * (lados + 1) + j, w = q + lados + 1; s.i.push(q, q + 1, w, q + 1, w + 1, w); }
      }
    }
  }

  // Esqueleto de un árbol: ramas y matas de la copa, comunes a los dos niveles de detalle
  function esqueleto(nombre, E) {
    semilla(nombre.length * 977 + E.cel * 31);
    const [rx, ry] = E.copa, cy = E.alto + ry * (E.mata ? 0.75 : 0.62), ramas = [], lob = [];
    if (E.mata) {
      for (let i = 0; i < E.lob; i++) { const a = i * 2.4 + rnd(), d = i ? rx * (0.35 + 0.5 * rnd()) : 0; lob.push({ c: v3(Math.cos(a) * d, cy * (i ? 0.55 + rnd() * 0.5 : 1.15), Math.sin(a) * d), r: E.rl * (0.8 + rnd() * 0.4) }); }
      lob.forEach(l => ramas.push({ pts: [v3((rnd() - 0.5) * 0.08, -0.05, (rnd() - 0.5) * 0.08), l.c.clone().multiplyScalar(0.5).add(v3(0, 0.05, 0)), l.c.clone()], r0: E.r, r1: E.r * 0.4, n: 1 }));
      return { ramas, lob, cy };
    }
    const pt = [v3(0, -0.25, 0)]; let dx = 0, dz = 0;
    for (let i = 1; i <= 4; i++) { dx += (rnd() - 0.5) * 0.22; dz += (rnd() - 0.5) * 0.22; pt.push(v3(dx, E.alto * i / 4, dz)); }
    ramas.push({ pts: pt, r0: E.r * 1.25, r1: E.r * 0.82, n: 0 });
    const top = pt[4];
    for (let i = 0; i < E.lob; i++) {       // matas repartidas por la copa (espiral de Fibonacci con desorden)
      const t = (i + 0.5) / E.lob, y = 1 - 1.62 * t, k = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))), a = i * 2.39996 + rnd() * 0.5, d = 0.70 + rnd() * 0.16;
      const c = v3(Math.cos(a) * k * rx * d, cy + y * ry * d, Math.sin(a) * k * rx * d);
      lob.push({ c, r: E.rl * (0.78 + rnd() * 0.45) });
    }
    lob.push({ c: v3(0, cy + ry * 0.62, 0), r: E.rl * 1.05 }, { c: v3(0, cy + ry * 0.1, 0), r: E.rl * 1.2 });
    const M = 5, med = [];
    for (let i = 0; i < M; i++) { const a = i / M * 6.28 + rnd() * 0.7, d = rx * (0.30 + rnd() * 0.16), m = v3(top.x + Math.cos(a) * d, E.alto + ry * (0.30 + rnd() * 0.35), top.z + Math.sin(a) * d); med.push(m); const g = top.clone().lerp(m, 0.5).add(v3((rnd() - 0.5) * 0.3, -0.12, (rnd() - 0.5) * 0.3)); ramas.push({ pts: [top.clone().add(v3(0, -0.15, 0)), g, m], r0: E.r * 0.62, r1: E.r * 0.36, n: 1 }); }
    lob.forEach(l => { let b = med[0]; med.forEach(m => { if (m.distanceTo(l.c) < b.distanceTo(l.c)) b = m; }); const g = b.clone().lerp(l.c, 0.55).add(v3((rnd() - 0.5) * 0.4, (rnd() - 0.2) * 0.3, (rnd() - 0.5) * 0.4)); ramas.push({ pts: [b, g, l.c.clone()], r0: E.r * 0.32, r1: E.r * 0.1, n: 2 }); });
    return { ramas, lob, cy };
  }
  function madera(E, X, fino) {
    const s = saco();
    X.ramas.forEach(r => { if (!fino && r.n > 1 && !E.mata) return; tubo(s, r.pts, r.r0, r.r1, fino ? (r.n ? 6 : 9) : 3, fino ? (r.n ? 5 : 9) : (r.n ? 3 : 5)); });
    return geometria(s);
  }
  // Ramitas sobre la superficie de cada mata; la normal sigue a la mata y a la copa
  function follaje(nombre, E, X, n, tam, segs) {
    semilla(nombre.length * 31 + 7);
    const s = saco(), q = new THREE.Quaternion(), giro = new THREE.Quaternion(), Y = v3(0, 1, 0), c0 = v3(0, X.cy - E.copa[1] * 0.35, 0);
    const p = v3(), d = v3(), w = v3(), no = v3(), al = E.copa[1] + E.rl, pesos = X.lob.map(l => l.r * l.r); let sum = 0; pesos.forEach(k => { sum += k; });
    X.lob.forEach((l, li) => {
      const m = Math.round(n * pesos[li] / sum);
      for (let i = 0; i < m; i++) {
        const y = 1 - 2 * (i + rnd()) / m, a = i * 2.39996 + rnd(), k = Math.sqrt(Math.max(0, 1 - y * y));
        d.set(Math.cos(a) * k, y, Math.sin(a) * k);
        if (y < -0.35 && rnd() < 0.55) continue;
        const rr = l.r * (0.52 + 0.42 * Math.sqrt(rnd()));
        p.copy(l.c).addScaledVector(d, rr);
        // orientación: la ramita sale hacia fuera con desorden
        w.copy(d).add(v3((rnd() - 0.5) * 1.5, (rnd() - 0.35) * 1.1, (rnd() - 0.5) * 1.5)).normalize();
        q.setFromUnitVectors(Y, w).multiply(giro.setFromAxisAngle(Y, rnd() * 6.28));
        const e = tam * (0.75 + rnd() * 0.5), b = s.p.length / 3;
        no.copy(p).sub(c0); no.y *= 1.15; no.normalize().multiplyScalar(0.62).addScaledVector(d, 0.6).normalize();
        // sombra propia: oscuras las de dentro y las de abajo
        const fuera = Math.min(1, Math.hypot((p.x) / (E.copa[0] + E.rl * 0.5), (p.y - X.cy) / al, p.z / (E.copa[0] + E.rl * 0.5)));
        const luz = (0.62 + 1.0 * Math.pow(fuera, 1.6)) * (0.90 + 0.22 * (p.y - X.cy) / al) * (0.86 + rnd() * 0.28);
        const cal = 0.95 + rnd() * 0.14;
        for (let j = 0; j <= segs; j++) for (let x = 0; x < 2; x++) {
          const v = j / segs; w.set((x - 0.5) * e, (v - 0.12) * e, 0.22 * e * v * v * ruido(li, i * 0.7, 0.5) * 2).applyQuaternion(q).add(p);
          s.p.push(w.x, w.y, w.z); s.n.push(no.x, no.y, no.z); s.u.push((E.cel + 0.02 + x * 0.96) / 4, 0.01 + v * 0.98); s.c.push(luz * cal * E.tono[0], luz * E.tono[1], luz * E.tono[2]);
          if (j < segs && !x) { const t = b + j * 2; s.i.push(t, t + 1, t + 3, t, t + 3, t + 2); }
        }
      }
    });
    return geometria(s);
  }

  let tHojas = null;
  function materialHoja() {
    tHojas = V.textura('assets/texturas/hojas.webp', { color: true, repite: false, medio: '' });
    const m = new THREE.MeshStandardMaterial({ map: tHojas, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 1, vertexColors: true });
    // Hoja: la misma normal por las dos caras y algo de luz a través
    return V.parchear(m, 'hoja', null, [
      ['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;'],
      ['#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.85, 1.0, 0.45) * directionalLights[0].color * (0.03 + 0.07 * pow(max(-dot(normalize(vViewPosition), directionalLights[0].direction), 0.0), 3.0));
        #endif`]]);
  }
  function corteza(cols) {
    const [a, b] = cols, t = V.texturaCanvas(128, 256, (g, w, h) => {
      g.fillStyle = `rgb(${a})`; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, l = 12 + rnd() * 46, k = rnd(); g.strokeStyle = k < 0.45 ? 'rgba(16,11,7,.5)' : `rgba(${b},${0.25 + rnd() * 0.5})`; g.lineWidth = 1 + rnd() * 3.4; for (const o of [0, w, -w]) { g.beginPath(); g.moveTo(x + o, y); g.bezierCurveTo(x + o + (rnd() - 0.5) * 9, y + l / 3, x + o + (rnd() - 0.5) * 9, y + l * 0.66, x + o + (rnd() - 0.5) * 6, y + l); g.stroke(); } }
    }, [1, 1]);
    return t;
  }

  // Lámina con la imagen del árbol: se dibuja una vez en una textura y se orienta hacia la cámara
  function lamina(ctx, geos, mats, ancho, alto, y0) {
    const T = ctx.calidad === 'baja' ? 128 : 256, r = ctx.renderer, rt = new THREE.WebGLRenderTarget(T, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, encoding: THREE.sRGBEncoding });
    const es = new THREE.Scene(), cam = new THREE.OrthographicCamera(-ancho / 2, ancho / 2, y0 + alto, y0, 0.1, 60); cam.position.set(0, 0, 25);
    const [gm, gh] = geos, [mm, mh] = mats;
    es.add(new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ map: mm.map })), new THREE.Mesh(gh, new THREE.MeshBasicMaterial({ map: mh.map, vertexColors: true, alphaTest: 0.35, side: THREE.DoubleSide })));
    const col = r.getClearColor(new THREE.Color()).clone(), al = r.getClearAlpha();
    const pinta = () => { r.setRenderTarget(rt); r.setClearColor(0x4c5636, 0); r.clear(); r.render(es, cam); r.setRenderTarget(null); r.setClearColor(col, al); ctx.pedirRender(); };
    // La imagen se rehace cuando llega la textura de las hojas
    if (mh.map.lista) pinta(); else { const id = setInterval(() => { if (mh.map.lista) { clearInterval(id); pinta(); } }, 60); }
    const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
    const m = new THREE.MeshLambertMaterial({ map: rt.texture, alphaTest: 0.38, color: new THREE.Color(0.74, 0.78, 0.90) });
    V.parchear(m, 'lamina' + [ancho, alto, y0].map(v => v.toFixed(2)), [
      ['#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);'],
      ['#include <defaultnormal_vertex>', 'vec3 iz = instanceMatrix[3].xyz; vec3 ac = cameraPosition - iz; ac.y = 0.0; ac = normalize(ac + vec3(1e-4, 0.0, 0.0)); vec3 der = vec3(ac.z, 0.0, -ac.x); vec3 transformedNormal = normalize((viewMatrix * vec4(normalize(der * position.x * 1.5 + vec3(0.0, position.y * 1.3 + 0.15, 0.0) + ac * 0.45), 0.0)).xyz);'],
      ['#include <project_vertex>', `float esc = length(instanceMatrix[1].xyz); vec4 mvPosition = viewMatrix * vec4(iz + der * position.x * esc * ${ancho.toFixed(2)} + vec3(0.0, (position.y * ${alto.toFixed(2)} + ${y0.toFixed(2)}) * esc, 0.0), 1.0); gl_Position = projectionMatrix * mvPosition;`],
      ['#include <worldpos_vertex>', ''], ['#include <shadowmap_vertex>', '']],
      // el fondo de la lámina es negro transparente: se deshace la mezcla para que no quede un borde oscuro
      [['#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb /= max(diffuseColor.a, 0.3);']]);
    return [g, m];
  }

  // Apunta los árboles de una lista; se reparten por niveles en cada movimiento de cámara
  V.plantar = function (ctx, especie, puntos, nivel, etiqueta, cuando) {
    (ctx.bosque = ctx.bosque || []).push({ especie, puntos, nivel: nivel || N.DED, etiqueta, cuando });
  };
  V.construirBosque = function (ctx) {
    const baja = ctx.calidad === 'baja', mh = materialHoja(), grupos = {}, tipos = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = v3(), p3 = v3(), Y = v3(0, 1, 0), col = new THREE.Color();
    // Una encina suelta puede tener otro nivel de evidencia: va en su propio grupo
    (ctx.bosque || []).forEach(b => { const k = b.especie + '|' + b.nivel + '|' + b.cuando; (grupos[k] = grupos[k] || { b, l: [] }).l.push(...b.puntos); });
    const hechos = {};
    Object.keys(grupos).forEach(k => {
      const { b, l } = grupos[k], E = ESPECIES[b.especie];
      if (!hechos[b.especie]) {
        const X = esqueleto(b.especie, E), t = corteza(E.corteza), mm = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.02, roughness: 0.95 });
        const lig = [madera(E, X, false), follaje(b.especie, E, X, E.mata ? 60 : 230, E.tam * (E.mata ? 1.75 : 2.3), 1)];
        const fin = baja ? lig : [madera(E, X, true), follaje(b.especie, E, X, E.hojas, E.tam, 2)];
        const an = (E.copa[0] + E.rl) * 2.15, y0 = -0.15, al = X.cy + E.copa[1] + E.rl * 0.9 - y0;
        hechos[b.especie] = { fin, lig, mm, lam: lamina(ctx, fin, [mm, mh], an, al, y0) };
      }
      const H = hechos[b.especie], et = b.etiqueta || E.et;
      const inst = (g, m, n, sombra) => { const o = new THREE.InstancedMesh(g, m, Math.max(1, n)); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3).fill(1), 3); o.userData.col = o.instanceColor; o.count = 0; o.frustumCulled = false; o.castShadow = sombra; o.receiveShadow = true; o.name = 'arbol'; ctx.scene.add(V.marcar(o, b.nivel, et)); return o; };
      const n0 = baja ? 0 : Math.min(l.length, E.mata ? 60 : 34), n1 = Math.min(l.length, baja ? 60 : 260);
      const T = { l, E, cuando: b.cuando, m: [n0 ? [inst(H.fin[0], H.mm, n0, true), inst(H.fin[1], mh, n0, true)] : [], [inst(H.lig[0], H.mm, n1, true), inst(H.lig[1], mh, n1, true)], [inst(H.lam[0], H.lam[1], l.length, false)]] };
      if (!baja) { const sd = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tHojas, alphaTest: 0.42 }); T.m[0].concat(T.m[1]).forEach((o, i) => { if (i % 2) o.customDepthMaterial = sd; }); }
      l.forEach(t => { t.h = V.alturaNatural(t.x, t.y) - 0.06; t.r = (t.x * 7 + t.y * 3) % 6.28; t.c = 0.92 + 0.22 * V.fbm(t.x / 5, t.y / 5); t.d = 0; });
      tipos.push(T);
    });
    // Sombra de mentira (una mancha suave en el suelo) para los árboles que quedan fuera de las sombras de verdad:
    // sin ella, de lejos parecen recortables posados en el campo.
    const nArb = tipos.reduce((a, T) => a + (T.E.mata ? 0 : T.l.length), 0), cs = document.createElement('canvas'); cs.width = cs.height = 64;
    { const g = cs.getContext('2d'), gr = g.createRadialGradient(32, 32, 3, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    const gs = new THREE.PlaneGeometry(1, 1); gs.rotateX(-Math.PI / 2);
    const som = new THREE.InstancedMesh(gs, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), Math.max(1, nArb));
    som.count = 0; som.frustumCulled = false; som.renderOrder = 1; som.name = 'sombraArbol'; ctx.scene.add(som);
    const dS = v3(), nS = v3(), qS = new THREE.Quaternion(); let horaVista = -1;
    // Reparto por distancia a la cámara (se rehace al moverse unos metros)
    const R0 = baja ? 0 : 42, R1 = baja ? 55 : 130, ult = v3(1e9, 0, 0), cen = v3();
    function repartir() {
      const c = ctx.camera.position; if (c.distanceToSquared(ult) < 25 && horaVista === ctx.horaActual) return; ult.copy(c); cen.copy(c); horaVista = ctx.horaActual;
      let ns = 0; const sol = ctx.sol, alc = sol ? sol.shadow.camera.right * 0.92 : 60; if (sol) { dS.copy(sol.position).sub(sol.target.position).normalize(); som.material.opacity = 0.42 * Math.min(1, sol.intensity / 0.8); }
      for (const T of tipos) {
        const ver = !T.cuando || (T.cuando === 'hoy') === !!ctx.esHoy; T.m.forEach(g => g.forEach(o => { o.visible = ver; })); if (!ver) continue;
        const k = T.E.mata ? 0.55 : 1, cu = [0, 0, 0];
        for (const t of T.l) t.d = Math.hypot(t.x - cen.x, t.h - cen.y, -t.y - cen.z);
        T.l.sort((a, b) => a.d - b.d);
        for (const t of T.l) {
          let n = t.d < R0 * k && T.m[0].length ? 0 : t.d < R1 * k ? 1 : 2;
          while (n < 2 && (!T.m[n].length || cu[n] >= T.m[n][0].instanceMatrix.count)) n++;
          m4.compose(p3.set(t.x, t.h, -t.y), q.setFromAxisAngle(Y, t.r), s3.setScalar(t.s));
          for (const o of T.m[n]) { m4.toArray(o.instanceMatrix.array, cu[n] * 16); col.setScalar(t.c).toArray(o.userData.col.array, cu[n] * 3); }
          cu[n]++;
          if (sol && !T.E.mata && (n === 2 || t.d > alc) && ns < nArb) {
            if (t.nx === undefined) { t.nx = -(V.alturaNatural(t.x + 1.5, t.y) - V.alturaNatural(t.x - 1.5, t.y)) / 3; t.nz = (V.alturaNatural(t.x, t.y + 1.5) - V.alturaNatural(t.x, t.y - 1.5)) / 3; }
            const rc = (T.E.copa[0] + T.E.rl) * t.s, k = Math.min(1.6, 0.55 / Math.max(dS.y, 0.2)) * rc;
            m4.compose(p3.set(t.x - dS.x * k, t.h + 0.14, -t.y - dS.z * k), qS.setFromUnitVectors(Y, nS.set(t.nx, 1, t.nz).normalize()), s3.set(rc * 2.7, 1, rc * 2.7)); m4.toArray(som.instanceMatrix.array, ns++ * 16);
          }
        }
        T.m.forEach((g, n) => g.forEach(o => { o.count = cu[n]; o.instanceMatrix.needsUpdate = o.userData.col.needsUpdate = true; }));
      }
      som.count = ns; som.instanceMatrix.needsUpdate = true;
    }
    ctx.antesDeDibujar.push(repartir);
    ctx.rehacerBosque = () => { ult.set(1e9, 0, 0); };
  };
})(window.MOINA);
