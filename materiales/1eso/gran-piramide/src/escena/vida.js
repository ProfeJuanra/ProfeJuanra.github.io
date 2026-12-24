// Vegetación de la orilla, barcas y personas. Las figuras son escenografía: su número, su aspecto y sus gestos son hipótesis.
// Cerca de la cámara cada persona es un modelo con esqueleto; lejos, una versión muy ligera. En «Hoy» solo queda la figura de escala.
(function (V) {
  'use strict';
  const { A, TAN, AGUA } = V.M;

  V.construirVegetacion = function (ctx) {
    const baja = ctx.calidad === 'baja', r = V.semilla(17), alt = (x, z) => V.altura(x, z, 'antes'), g = V.gVega = new THREE.Group(), pal = [[], []], pap = [], can = []; ctx.scene.add(g);
    // Palmeras datileras en diques y orillas; papiro y cañas donde el agua cubre poco
    const NP = baja ? 170 : 460; for (let k = 0, n = 0; k < 60000 && n < NP; k++) { const cer = k % 3 > 0, x = cer ? 840 + r() * 620 : 380 + r() * 2250, z = cer ? -650 + r() * 950 : -1420 + r() * 2900, y = alt(x, z); if (y < -45.7 || y > -40.5) continue; if (V.fbm(x / 70, z / 70) < 0.12 || Math.hypot(x - 828, z + 286) < 62) continue; const s = 0.75 + r() * 0.5; pal[n % 2].push({ p: [x, y - 0.1, z], e: [(r() - 0.5) * 0.1, r() * 6.28, (r() - 0.5) * 0.1], s, color: new THREE.Color().setScalar(0.8 + r() * 0.4) }); n++; }
    const NA = baja ? 420 : 1500; for (let k = 0, n = 0; k < 90000 && n < NA; k++) { const cer = k % 3 > 0, x = cer ? 840 + r() * 620 : 380 + r() * 2200, z = cer ? -650 + r() * 950 : -1420 + r() * 2900, y = alt(x, z); if (y < -47.0 || y > -45.9 || V.fbm(x / 60, z / 60) < 0.05) continue; if (Math.hypot(x - 880, z + 286) < 60) continue; (n % 5 < 3 ? pap : can).push({ p: [x, Math.max(y, AGUA - 0.5), z], ry: r() * 6.28, s: [1.3 + r(), 0.9 + r() * 0.5, 1.3 + r()] }); n++; }
    [0, 1].forEach(i => g.add(V.copiasLOD('palmera' + i, pal[i], baja ? 60 : 130)));
    [V.copias('papiros', pap), V.copias('canas', can)].forEach(c => { c.children.forEach(m => { m.castShadow = false; }); g.add(c); });
    // Barcas: proporciones de los relieves y de la barca de Keops
    const B = V.barcas = []; const barca = (n, x, z, ry, s) => { const b = V.pieza(n); b.position.set(x, AGUA - 0.2, z); b.rotation.y = ry; b.scale.setScalar(s || 1); b.userData.f = x; g.add(b); B.push(b); return b; };
    barca('barca_c', 916, -300, 0.05, 1.5); barca('barca_v', 1090, -40, 2.7); barca('barca_v', 1180, -330, 2.4, 1.15); barca('barca_v', 1390, 120, 1.9); barca('barca_s', 935, -130, 1.2); barca('barca_s', 985, -230, 0.4); barca('barca_s', 1045, -180, 2.0); barca('barca_v', 1500, -700, 2.75, 1.1); barca('barca_s', 700, 415, 1.3); barca('barca_c', 720, 352, 1.45, 0.9); barca('barca_c', 960, 330, 1.45, 0.9);
    ctx.barquear = t => { for (const b of B) { b.position.y = AGUA - 0.2 + 0.05 * Math.sin(t * 0.9 + b.userData.f); b.rotation.z = 0.012 * Math.sin(t * 0.7 + b.userData.f * 2); } };
  };

  V.construirGente = function (ctx) {
    const baja = ctx.calidad === 'baja', { scene } = ctx, grupos = {}, RC = baja ? 13 : 26, MAX = baja ? 4 : 10, h01 = (a, b) => V.hash(a, b);
    const mov = { vaiven: (t, pon) => { const u = 0.5 + 0.5 * Math.sin(t * 1.5); pon(0, 1, u * u * (3 - 2 * u)); }, lento: (t, pon) => pon(0, 1, V.paso(0.35, 0.8, 0.5 + 0.5 * Math.sin(t * 0.6))), rapido: (t, pon) => pon(0, 1, 0.5 + 0.5 * Math.sin(t * 3.1)), quieto: (t, pon) => pon(0, 0, 0) };
    const MOV = { tiraA: 'vaiven', tiraB: 'vaiven', palanca: 'vaiven', aguador: 'lento', escriba: 'rapido', pulidor: 'rapido', capataz: 'quieto', sacerdote: 'quieto', portadora: 'quieto' };
    const pertrechos = { capataz: p => p, aguador: p => { const j = V.pieza('jarra'); p.userData.sujetar && p.userData.sujetar('hand_r', j, [0, 0.66, 0.44], [0.75, 0, 0]); }, escriba: p => { const j = V.pieza('papiro'); j.position.set(0.02, 0.335, 0.30); j.rotation.x = 0.22; p.add(j); }, sacerdote: p => { const j = V.pieza('jarra'); j.scale.setScalar(0.62); p.userData.sujetar && p.userData.sujetar('hand_r', j, [0, 1.0, 0.36]); }, portadora: p => { p.userData.sujetar && p.userData.sujetar('head', V.pieza('cesta_pan'), [0, 1.572 + 0.0, 0.045]); }, pulidor: p => { p.userData.sujetar && p.userData.sujetar('hand_r', V.pieza('piedra_pulir'), [0, 0.555, 0.60], [-0.9, 0, 0]); }, palanca: p => { const a = V.pieza('palanca'); a.position.set(0, 1.0 - 0.55 * 0.62, 0.44 + 0.80 * 0.62); a.rotation.x = Math.atan2(0.55, 0.80); p.add(a); } };
    const grupo = (n, padre) => grupos[n] = { g: new THREE.Group(), L: [], ep: padre }; let act = null;
    // cerca del agua o en tierra, «y» sale del terreno si no se da
    const gente = (nombre, x, z, hx, hz, y, s) => { const e = { nombre, x, z, y: y === undefined ? V.altura(x, z, act.ep) : y, ry: Math.atan2(hx - x, hz - z), s: s || 0.96 + 0.08 * h01(x, z), f: h01(z, x) * 9 + x * 0.05 }; act.L.push(e); return e; };
    const cosa = (n, x, z, ry, y, s) => { const o = V.pieza(n); o.position.set(x, y === undefined ? V.altura(x, z, act.ep) : y, z); o.rotation.y = ry || 0; if (s) o.scale.setScalar(s); act.g.add(o); return o; };
    const mCuerda = V.matModelo('cesteria');
    const cuerda = (pts, rad) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = Math.ceil(c.getLength() / 0.35), g = new THREE.TubeGeometry(c, n, rad || 0.018, 5); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n * 0.4, u.getY(i) * 0.4); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((v, i) => [0.62, 0.50, 0.35][i % 3]), 3)); const m = new THREE.Mesh(g, mCuerda); m.castShadow = true; act.g.add(m); };
    // Cuadrilla que arrastra un trineo: posición, rumbo y pendiente; «suelo» da la altura
    const cuadrilla = (x, z, dx, dz, filas, suelo) => {
      const l = Math.hypot(dx, dz); dx /= l; dz /= l; const nx = -dz, nz = dx, y = (a, b) => suelo(x + dx * a + nx * b, z + dz * a + nz * b), at = (a, b) => [x + dx * a + nx * b, z + dz * a + nz * b];
      const t = new THREE.Group(); t.add(V.pieza('trineo'), V.pieza('carga')); t.position.set(x, y(0, 0), z); t.rotation.set(-Math.atan2(y(1.2, 0) - y(-1.2, 0), 2.4), Math.atan2(dx, dz), 0, 'YXZ'); act.g.add(t);
      for (const s of [-1, 1]) { const q = []; q.push([x + dx * 1.3 + nx * s * 0.4, y(1.3, 0) + 0.32, z + dz * 1.3 + nz * s * 0.4]); for (let i = 0; i < filas; i++) { const a = 3.4 + i * 1.25, b = s * 0.62, [px, pz] = at(a, b); act.L.push({ nombre: (i + (s > 0 ? 1 : 0)) % 2 ? 'tiraA' : 'tiraB', x: px, z: pz, y: y(a, b), ry: Math.atan2(dx, dz), s: 0.95 + 0.1 * h01(px, pz), f: x + i * 0.13 }); q.push([px + nx * 0.03 * s, y(a, b) + 1.06, pz]); } cuerda(q); }
      const [ax, az] = at(2.15, 0.0); gente('aguador', ...at(2.3, 0.95), ax - dx * 0.5, az - dz * 0.5, y(2.3, 0.95)); gente('capataz', ...at(4 + filas * 0.8, 2.4), ...at(3, 0), y(4, 2.4)); gente('palanca', ...at(-2.9, 0.1), x, z, y(-2.9, 0));
    };

    // ---------- Recién terminada: últimos trabajos junto a la cara norte y ofrendas en el templo ----------
    act = grupo('completa', 'antes'); const z0 = -A;
    gente('capataz', A - 2.2, z0 - 3.4, A - 12, z0 - 6, 0); V.PERSONA = [A - 2.2, 0, z0 - 3.4];
    { const b = cosa('revestido', A - 9.5, z0 - 3.6, Math.PI, 0); b.position.z = z0 - 3.2; gente('pulidor', A - 9.3, z0 - 3.75, A - 9.3, z0, 0); gente('pulidor', A - 15.6, z0 - 0.72, A - 15.6, z0 + 1, 0); }
    gente('escriba', A - 5.9, z0 - 6.6, A - 9, z0 - 4.2, 0); gente('sacerdote', A + 2.8, z0 - 5.2, A - 6, z0 - 4, 0); gente('portadora', A - 18, z0 - 6.2, A + 4, z0 - 6.2, 0); gente('aguador', A - 11.8, z0 - 5.4, A - 11.8, z0 - 4.4, 0);
    cosa('tinaja', A - 11.8, z0 - 4.75, 0, 0); cosa('tinaja', A - 11.2, z0 - 5.0, 1, 0, 0.9); cosa('cesta_pan', A - 5.1, z0 - 7.3, 0, 0); cosa('sillar1', A - 13.6, z0 - 7.6, 0.4, 0); cosa('sillar0', A - 21, z0 - 5.4, 1.4, 0);
    const pf = [['portadora', 0.35], ['sacerdote', 0], ['portadora', -0.4], ['aguador', 0.5], ['sacerdote', -0.2]]; for (let i = 0; i < 9; i++) { const [n, d] = pf[i % 5]; gente(n, A + 14 + i * 2.6, -1.5 + d + (i % 2) * 2.2, 0, 0, 0.3); }
    for (let i = 0; i < 26; i++) { const x = 895 + (h01(i, 3) - 0.5) * 60, z = -250 + (h01(i, 8) - 0.5) * 90; if (V.altura(x, z, 'antes') > -45.9) gente(['portadora', 'aguador', 'capataz', 'tiraA', 'sacerdote'][i % 5], x, z, 860 + i, -286); }
    for (let i = 0; i < 40; i++) { const x = 960 + (h01(i, 13) - 0.5) * 200, z = -120 + (h01(i, 18) - 0.5) * 380; if (V.altura(x, z, 'antes') > -45.8) gente(['portadora', 'aguador', 'capataz', 'pulidor'][i % 4], x, z, x + h01(i, 1) - 0.5, z + h01(i, 2) - 0.5); }
    cuadrilla(246 + 15, 215, -0.1, -1, 5, (x, z) => V.altura(x, z, 'antes'));
    // ---------- En obras ----------
    act = grupo('obras', 'antes'); const O = V.obra; if (O) {
      const s = O.suelo; 
      for (const [t, l] of [[0.10, -3.2], [0.27, 3.2], [0.44, -3.2], [0.60, 3.2], [0.78, -3.2], [0.93, 3.2]]) { const [x, z] = O.en(t), [x2, z2] = O.en(t + 0.02), d = Math.hypot(x2 - x, z2 - z), nx = -(z2 - z) / d, nz = (x2 - x) / d; cuadrilla(x + nx * l, z + nz * l, x2 - x, z2 - z, 8, s); }
      cuadrilla(-8, 372, -0.4, -1, 6, s); cuadrilla(250, 292, -1, 0.12, 6, s); cuadrilla(182, 300, -1, 0.10, 6, s);
      const Y = O.y, r = V.semilla(5); for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 2 * (O.a - 6), z = (r() - 0.5) * 2 * (O.a - 6); gente(['palanca', 'capataz', 'aguador', 'pulidor', 'tiraB'][i % 5], x, z, x + r() - 0.5, z + r() - 0.5, Y); if (i % 5 === 0) { const d = 1.75; act.g.add(ponS(x, z, act.L[act.L.length - 1].ry, d, Y)); } }
      cuadrilla(-20, 44, 0.3, -1, 5, s); cuadrilla(38, 20, -1, 0.2, 5, s);
      for (let i = 0; i < 44; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 70, x = 26 + Math.cos(a) * d, z = 376 + Math.sin(a) * d; gente(['pulidor', 'palanca', 'aguador', 'pulidor', 'capataz'][i % 5], x, z, x + r() - 0.5, z + r() - 0.5); if (i % 2 === 0) act.g.add(ponS(x, z, act.L[act.L.length - 1].ry, i % 5 === 1 ? 1.75 : 1.15, V.altura(x, z, 'antes'))); }
      // junto a la esquina noreste: colocación del revestimiento
      gente('capataz', A - 2.2, z0 - 3.4, A - 12, z0 - 4, 0); gente('pulidor', A - 9.3, z0 - 0.95, A - 9.3, z0 + 1, 0); gente('escriba', A - 5.9, z0 - 5.6, A - 9, z0 - 3, 0); gente('aguador', A - 11.8, z0 - 5.4, A - 11.8, z0 - 4.4, 0); cosa('tinaja', A - 11.8, z0 - 4.75, 0, 0); cosa('revestido', A - 14.5, z0 - 4, Math.PI + 0.1, 0); cosa('revestido', A - 17, z0 - 3.9, Math.PI - 0.05, 0); gente('pulidor', A - 14.5, z0 - 4.55, A - 14.5, z0, 0); gente('palanca', A - 17.1, z0 - 6.0, A - 17, z0, 0); cuadrilla(A - 6, z0 - 11, -1, 0.05, 6, () => 0);
      for (let i = 0; i < 30; i++) cosa('sillar' + i % 3 + 'b', 120 + (i % 10) * 2.4 + r(), 116 + Math.floor(i / 10) * 3 + r(), r(), 0, 0.95);
    }
    function ponS(x, z, ry, d, y) { const o = V.pieza('sillar' + (Math.abs(Math.round(x)) % 3) + (y > 5 ? 'b' : '')); o.position.set(x + Math.sin(ry) * d, y, z + Math.cos(ry) * d); o.rotation.y = ry + 0.2; return o; }
    act = grupo('hoy', 'hoy'); gente('capataz', A - 2.2, z0 - 3.4, A - 12, z0 - 6, 0);
    act = grupo('dentro', 'antes'); gente('sacerdote', 2.2, 7.0, -0.9, 7.6, 43.0); gente('aguador', 4.0, 8.6, 2.2, 7.0, 43.0); gente('capataz', X() - 0.05, -14, X(), 0, 20.95 + (-14 + 41.7) * 0.4881); gente('portadora', 4.2, 0.6, 7, -2, 21.2);
    function X() { return V.M.EJE - 0.12; }

    // ---------- Reparto cerca / lejos ----------
    const o3 = new THREE.Object3D(), bl = new THREE.Color(), piel = {}, vivos = []; let t = 1.7;
    for (const n in grupos) { const G = grupos[n]; G.g.visible = false; scene.add(G.g); const por = {}; G.L.forEach(e => (por[e.nombre] = por[e.nombre] || []).push(e)); G.lej = {}; for (const k in por) { const geo = V.modelos.geo['lej_' + (k === 'escriba' ? 'pulidor' : k) + '.lejos']; if (!geo) continue; const m = new THREE.InstancedMesh(geo, V.matModelo('lejos'), por[k].length); m.frustumCulled = false; m.castShadow = !baja; m.receiveShadow = true; por[k].forEach(e => { o3.position.set(e.x, e.y, e.z); o3.rotation.set(0, e.ry, 0); o3.scale.setScalar(e.s); o3.updateMatrix(); e.m = o3.matrix.toArray(); }); G.g.add(m); G.lej[k] = [m, por[k]]; } }
    void bl;
    // Reserva de modelos con esqueleto, que se colocan donde haga falta
    function toma(nombre) { const R = piel[nombre] = piel[nombre] || []; let p = R.find(q => !q.userData.uso); if (!p) { p = V.persona(nombre); if (pertrechos[nombre] && p.userData.huesos) pertrechos[nombre](p); R.push(p); scene.add(p); } p.userData.uso = true; p.visible = true; return p; }
    const mueve = p => { const e = p.userData.e, pon = p.userData.postura; if (pon) mov[MOV[e.nombre]](t + e.f, (a, b, u) => pon(a, b, u, t + e.f, 0.5)); };
    let ux = 1e9, uy = 0, uz = 0, activo = null, visto = null;
    function repartir() {
      const c = ctx.camera.position; if (activo === visto && (c.x - ux) ** 2 + (c.y - uy) ** 2 + (c.z - uz) ** 2 < 0.6) return; ux = c.x; uy = c.y; uz = c.z; visto = activo;
      vivos.forEach(p => { p.visible = false; p.userData.uso = false; p.userData.e.c = false; }); vivos.length = 0; const G = grupos[activo]; if (!G) return;
      const d = e => (e.x - c.x) ** 2 + (e.y - c.y) ** 2 + (e.z - c.z) ** 2; G.L.map(e => [d(e), e]).filter(q => q[0] < RC * RC).sort((a, b) => a[0] - b[0]).slice(0, MAX).forEach(([, e]) => { const p = toma(e.nombre); if (!p.userData.postura) return; p.position.set(e.x, e.y, e.z); p.rotation.y = e.ry; p.scale.setScalar(e.s); p.userData.e = e; e.c = true; vivos.push(p); mueve(p); });
      for (const k in G.lej) { const [m, L] = G.lej[k]; let n = 0; for (const e of L) if (!e.c && d(e) < 1.6e6) m.instanceMatrix.array.set(e.m, n++ * 16); m.count = n; m.instanceMatrix.needsUpdate = true; }
    }
    ctx.antesDeDibujar.push(repartir);
    ctx.gente = { poner(n) { activo = n; for (const k in grupos) grupos[k].g.visible = k === n; }, vivos };
    // En calidad básica las figuras quedan quietas en su postura
    if (!baja) ctx.animadores.push(dt => { if (ctx.quieto || !vivos.length && !(ctx.camera.position.y < -25)) return false; t += dt; V.tAgua.value += dt; if (V.gVega.visible) ctx.barquear(t); vivos.forEach(mueve); return true; });
  };

  // ---------- En obras (hipótesis): unos 30 m construidos y una rampa desde la cantera ----------
  V.construirObra = function (ctx) {
    const g = V.gObra = new THREE.Group(), H1 = 30, y = V.yKeops; let n = 0; while (y[n + 1] <= H1) n++; const yt = y[n], a = A - yt / TAN - 1.6; ctx.scene.add(g); g.visible = false;
    g.add(V.nucleo({ a: A, h: V.M.H, alto: yt, y: y.slice(0, n + 1), meter: 1.6, sem: 12, w: 2.3, dano: 0.02, tono: [0.60, 0.485, 0.325] }));
    let nr = 0; while (y[nr + 1] < 6) nr++; g.add(V.revestida(A, V.M.H, y, 0.95, 0, nr));      // las primeras hiladas del revestimiento
    // plataforma de trabajo: una hilada a medio colocar
    const r = V.semilla(3), L = [], mk = V.matSillar({ color: [0.58, 0.465, 0.31], alto: 40, ancho: 90, junta: 0, vario: 0.3, relieve: 1.2, corta: true });
    for (let z = -a + 1.5; z < a * 0.1;) { const d = 1.7 + r() * 1.1; for (let x = -a + 2 + r(); x < a - 3;) { const w = 1.5 + r() * 2.2; if (z < -a * 0.42 + V.fbm(x / 11, 1) * 13 + (x > 0 ? 9 : 0)) { const b = new THREE.BoxGeometry(w - 0.05 - r() * 0.1, 0.72 + r() * 0.12, d - 0.05 - r() * 0.14); b.rotateY((r() - 0.5) * 0.02); b.translate(x + w / 2, yt + 0.36, z + d / 2); L.push(b); } x += w; } z += d; }
    const pl = new THREE.Mesh(V.unir(L), mk); pl.castShadow = pl.receiveShadow = true; g.add(pl);
    // rampa: sale de la cantera del sur y llega a la cara sur
    const tr = [[2, 330], [-22, 215], [-42, a - 2]], lg = [0]; for (let i = 1; i < 3; i++) lg.push(lg[i - 1] + Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]));
    const en = t => { const s = Math.min(0.9999, Math.max(0, t)) * lg[2], i = s < lg[1] ? 0 : 1, u = (s - lg[i]) / (lg[i + 1] - lg[i]); return [tr[i][0] + (tr[i + 1][0] - tr[i][0]) * u, tr[i][1] + (tr[i + 1][1] - tr[i][1]) * u]; }, yb = V.altura(2, 330, 'antes');
    const cota = (x, z, t) => { const l = yb + 0.1 + (yt - yb) * t, [a1, b1] = en(t); return Math.max(l, V.altura(a1, b1, 'antes') + 0.7); };
    const mr = new THREE.MeshStandardMaterial({ roughness: 1 }); V.parchear(mr, 'rampa', V.MW_V, [['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nvec3 relS;'], ['#include <color_fragment>', `#include <color_fragment>
      vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float a1; vec3 p3 = piedra3(vMw, nw, 3.3, relS, a1), r1 = texture2D(tRu, vMw.xz / 7.0 + vMw.y / 9.0).rgb, r2 = texture2D(tRu, vMw.xz / 1.7 + vMw.y / 2.3).rgb; vec3 c = mix(vec3(0.50, 0.385, 0.25), vec3(0.62, 0.52, 0.38), r2.g) * p3 * (0.7 + 0.4 * r1.r) * (0.6 + 0.4 * a1); if (nw.y > 0.9) c = mix(c, vec3(0.44, 0.34, 0.225) * (0.8 + 0.3 * r1.g), 0.75); relS *= nw.y > 0.9 ? 0.4 : 1.8; diffuseColor.rgb = c;`], ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.5);']], V.uPiedra);
    const rp = new THREE.Mesh(V.cinta(tr, (p, h) => { const b = Math.min(h - 0.2, V.altura(p[0], p[1], 'antes') - 1), e = (h - b) * 0.42, j = V.fbm(p[0] / 5, p[1] / 5); return [[-8.5 - e - j, b], [-8.3 + j * 0.5, h], [8.3 - j * 0.5, h], [8.5 + e + j, b]].reverse(); }, cota), mr); rp.castShadow = rp.receiveShadow = true; g.add(rp);
    const lejosDe = (x, z) => { let m = 1e9, t = 0; for (let k = 0; k <= 60; k++) { const [a1, b1] = en(k / 60), d = Math.hypot(x - a1, z - b1); if (d < m) { m = d; t = k / 60; } } if (m < 9) { const e = 1 / 60; let q = t, best = m; for (let k = -10; k <= 10; k++) { const [a1, b1] = en(t + k * e / 10), d = Math.hypot(x - a1, z - b1); if (d < best) { best = d; q = t + k * e / 10; } } t = q; } return [m, t]; };
    V.obra = { en, y: yt, a, suelo: (x, z) => { const [d, t] = lejosDe(x, z); if (d < 8.2 && z > a - 2.5) return cota(0, 0, t); if (Math.max(Math.abs(x), Math.abs(z)) < a) return yt; return V.altura(x, z, 'antes'); } };
  };
})(window.KEOPS);
