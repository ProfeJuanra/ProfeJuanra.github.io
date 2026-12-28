// Hierba alrededor de la cámara y cañaverales en las orillas del Eurotas (Plutarco cuenta que los muchachos espartanos
// arrancaban allí las cañas de sus lechos). Son relleno: la vegetación concreta no está documentada.
(function (V) {
  'use strict';
  // Mata de hojas estrechas y curvadas: «n» hojas de alto 1, que nacen del mismo punto
  function mata(n, ancho, semilla) {
    const r = V.semilla(semilla), P = [], C = [], N = [];
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, inc = 0.12 + r() * 0.38, h = 0.6 + r() * 0.4, w = ancho * (0.7 + r() * 0.6), dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w, seg = 3;
      for (let s = 0; s < seg; s++) {
        const t0 = s / seg, t1 = (s + 1) / seg, c0 = t0 * t0 * inc, c1 = t1 * t1 * inc, e0 = 1 - t0 * 0.8, e1 = 1 - t1 * 0.8;
        const A = [dx * c0 - px * e0, t0 * h, dz * c0 - pz * e0], B = [dx * c0 + px * e0, t0 * h, dz * c0 + pz * e0], Cc = [dx * c1 + px * e1, t1 * h, dz * c1 + pz * e1], D = [dx * c1 - px * e1, t1 * h, dz * c1 - pz * e1];
        P.push(...A, ...B, ...Cc, ...A, ...Cc, ...D); for (const t of [t0, t0, t1, t0, t1, t1]) { const v = 0.55 + 0.45 * t; C.push(v, v, v); N.push(0, 1, 0); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
  }
  V.construirVegetacion = function (ctx) {
    const baja = ctx.calidad === 'baja', o3 = new THREE.Object3D(), col = new THREE.Color();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // ---------- Cañaverales: a los dos lados del cauce ----------
    { const n = baja ? 1500 : 4200, m = new THREE.InstancedMesh(mata(baja ? 8 : 12, 0.055, 5), mat, n), r = V.semilla(77); let k = 0;
      for (let i = 0; i < n * 5 && k < n; i++) { const t = r(), p = V.CAUCE.getPoint(t), tg = V.CAUCE.getTangent(t), l = Math.hypot(tg.x, tg.z) || 1, lado = r() < 0.5 ? -1 : 1, d = 13 + r() * r() * 14, x = p.x - tg.z / l * d * lado + (r() - 0.5) * 3, z = p.z + tg.x / l * d * lado + (r() - 0.5) * 3;
        if (V.fbm(x / 45, z / 45) < 0.02) continue;                                   // claros entre macizos
        o3.position.set(x, V.altura(x, z) - 0.1, z); o3.rotation.y = r() * 6.28; const s = 2.4 + r() * 1.8; o3.scale.set(s * 1.1, s, s * 1.1); o3.updateMatrix(); m.setMatrixAt(k, o3.matrix);
        m.setColorAt(k, col.setRGB(0.36 + r() * 0.16, 0.44 + r() * 0.14, 0.17 + r() * 0.08)); k++; }
      m.count = k; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; ctx.scene.add(m); }
    // ---------- Hierba: solo cerca de donde se mira ----------
    if (!baja || /hierba=1/.test(location.search)) {
      const n = baja ? 3000 : 9000, radio = baja ? 40 : 55, m = new THREE.InstancedMesh(mata(5, 0.035, 9), mat, n); m.frustumCulled = false; m.receiveShadow = true; ctx.scene.add(m);
      let ux = 1e9, uz = 0; const paso = radio * 2 / Math.sqrt(n);
      ctx.antesDeDibujar.push(() => {
        const c = ctx.orbita ? ctx.orbita.target : ctx.camera.position, lejos = ctx.camera.position.distanceTo(c); m.visible = lejos < 320; if (!m.visible) return;
        if (Math.hypot(c.x - ux, c.z - uz) < radio * 0.25) return; ux = c.x; uz = c.z; let k = 0;
        const i0 = Math.floor((ux - radio) / paso), j0 = Math.floor((uz - radio) / paso), q = Math.ceil(radio * 2 / paso);
        for (let i = i0; i < i0 + q; i++) for (let j = j0; j < j0 + q && k < n; j++) {
          const h1 = V.hash(i, j), h2 = V.hash(j + 31, i - 17), x = (i + h1) * paso, z = (j + h2) * paso; if (Math.hypot(x - ux, z - uz) > radio || h1 * h2 < 0.04 || V.dRio(x, z) < 13) continue;
          o3.position.set(x, V.altura(x, z) - 0.03, z); o3.rotation.y = h1 * 6.28; const s = 0.35 + h2 * 0.55; o3.scale.set(s, s, s); o3.updateMatrix(); m.setMatrixAt(k, o3.matrix);
          m.setColorAt(k, col.setRGB(0.40 + h1 * 0.22, 0.46 + h2 * 0.14, 0.18 + h1 * 0.08)); k++; }
        m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
      });
    }
  };
})(window.ESPARTA);
