// Fases b y c: zanja de drenaje, silos, hoyos y hogar.
// Medidas y posiciones de src/datos/estructuras.js (informe de 2008 y plano CAD).
(function (V) {
  'use strict';
  const N = V.NIVEL;
  const EROSION = 0.3;   // suelo perdido por erosión (hipótesis común a todas las estructuras)

  // ---------- Fase b: zanja ----------
  function construirZanja(ctx) {
    const z = V.plano.zanja;
    // Cantos rodados en el fondo de la zanja (concentraciones documentadas, en parte intencionadas)
    const n = ctx.calidad === 'baja' ? 260 : 620, r = V.azar, listas = [[], [], [], [], []], col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      // punto a lo largo del eje, con preferencia por el tramo sur (estr. 32)
      const seg = Math.pow(r(), 0.7) * (z.eje.length - 1);
      const k = Math.min(z.eje.length - 2, Math.floor(seg)), u = seg - k;
      const [ax, ay] = z.eje[k], [bx, by] = z.eje[k + 1];
      const nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny);
      const off = (r() + r() - 1) * z.ancho * 0.34;
      const x = ax + (bx - ax) * u + nx / nl * off, y = ay + (by - ay) * u + ny / nl * off;
      const s = 0.035 + 0.10 * r() * r(), v = 0.75 + r() * 0.4;
      listas[i % 5].push({ p: [x, V.alturaSitio(x, y) + s * 0.25, -y], e: [(r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9], s, color: col.clone().setRGB(v, v * (0.92 + r() * 0.08), v * (0.82 + r() * 0.14)) });
    }
    listas.forEach((l, i) => { const g = V.copias('canto' + i, l); g.name = 'cantos-zanja'; ctx.scene.add(V.marcar(g, N.DOC, 'Cantos rodados de la zanja')); });
  }

  // ---------- Fase c: silos, hoyos y hogar ----------
  const INTERIOR = 0x8a6a4a;
  // Pieza de los modelos (assets/modelos/objetos.bin) colocada en la escena con su nivel de evidencia
  function poner(ctx, nombre, x, y, dy, nivel, etiqueta, op) {
    const g = V.pieza(nombre), o = op || {};
    g.position.set(x, V.alturaSitio(x, y) + dy, -y);
    if (o.e) g.rotation.set(o.e[0], o.e[1], o.e[2]);
    if (o.s) g.scale.set(o.s[0], o.s[1], o.s[2]);
    (o.padre || ctx.scene).add(V.marcar(g, nivel, etiqueta));
    return g;
  }

  function radioBoca(D) { return Math.min(0.42, Math.max(0.24, D * 0.3)); }

  // Silo en uso, cerrado: boca sellada con barro, una laja y cantos (cierre deducido)
  function siloCerrado(ctx, e) {
    const rb = radioBoca(e.diametro), r = V.azar, k = (rb + 0.16) / 0.62;
    poner(ctx, 'tapa_silo', e.x, e.y, -0.005, N.DED, 'Tapa de barro del silo ' + e.id, { e: [0, r() * 6, 0], s: [k, 0.9, k] });
    const cima = 0.125 * 0.9;
    poner(ctx, 'laja' + Math.floor(r() * 3), e.x + (r() - 0.5) * 0.1, e.y, cima, N.DED, 'Laja sobre la tapa', { e: [(r() - 0.5) * 0.16, r() * 6, (r() - 0.5) * 0.16], s: [1.15, 1, 1.15] });
    for (let i = 0; i < 3; i++) {
      const a = r() * Math.PI * 2, d = rb * (0.45 + 0.5 * r()), s = 0.05 + r() * 0.04;
      poner(ctx, 'canto' + Math.floor(r() * 5), e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 0.10 * (1 - d / rb * 0.6) + s * 0.3, N.DED, 'Cantos de sujeción', { e: [r(), r() * 6, r()], s: [s, s, s] });
    }
  }

  // Silo abierto: se ve el interior acampanado con cama de lajas y cantos y una gran vasija (estr. 22 y 33)
  function siloAbierto(ctx, e) {
    const h = V.alturaSitio(e.x, e.y);
    const D = e.diametro, rb = radioBoca(D) + 0.06;
    const prof = (e.profundidad || 1.0) + EROSION;
    const perfil = [
      new THREE.Vector2(0.001, -prof), new THREE.Vector2(D / 2 * 0.95, -prof + 0.03),
      new THREE.Vector2(D / 2, -prof * 0.55), new THREE.Vector2(rb * 1.15, -0.18),
      new THREE.Vector2(rb, 0.01),
    ];
    const gInt = new THREE.LatheGeometry(perfil, 40);
    // Más oscuro cuanto más hondo (sin luz directa dentro del silo)
    const pi = gInt.attributes.position, ci = new Float32Array(pi.count * 3), cc = new THREE.Color();
    for (let i = 0; i < pi.count; i++) {
      const t = Math.min(1, Math.max(0, -pi.getY(i) / prof));
      cc.set(INTERIOR).multiplyScalar(1 - 0.65 * Math.pow(t, 0.7));
      ci[i * 3] = cc.r; ci[i * 3 + 1] = cc.g; ci[i * 3 + 2] = cc.b;
    }
    gInt.setAttribute('color', new THREE.BufferAttribute(ci, 3));
    const interior = new THREE.Mesh(gInt, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
    interior.position.set(e.x, h, -e.y);
    interior.renderOrder = -2;
    ctx.scene.add(V.marcar(interior, N.DOC, 'Interior acampanado del silo ' + e.id));
    const grupo = new THREE.Group();
    grupo.position.copy(interior.position);
    ctx.scene.add(grupo);
    const r = V.azar;
    // Cama de lajas de pizarra y cantos rodados en el fondo (documentada) y gran vasija globular hecha a mano
    const dentro = g => { g.traverse(o => { if (o.isMesh) o.renderOrder = -2; }); return g; };
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, d = r() * D * 0.33, l = V.pieza('laja' + i % 3);
      l.position.set(Math.cos(a) * d, -prof + 0.04, Math.sin(a) * d); l.rotation.set((r() - 0.5) * 0.2, r() * 6, (r() - 0.5) * 0.2);
      grupo.add(V.marcar(dentro(l), N.DOC, 'Lajas del fondo del silo'));
    }
    const vasija = V.pieza('vasija_grande');
    vasija.position.set(D * 0.08, -prof + 0.05, 0);
    grupo.add(V.marcar(dentro(vasija), N.DOC, 'Gran vasija de almacén'));
    // Máscara invisible: abre el «agujero» en el suelo
    const mascara = new THREE.Mesh(new THREE.CircleGeometry(rb, 24), new THREE.MeshBasicMaterial({ colorWrite: false }));
    mascara.rotation.x = -Math.PI / 2;
    mascara.position.set(e.x, h + 0.012, -e.y);
    mascara.renderOrder = -1;
    ctx.scene.add(mascara);
    ctx.mascaras = (ctx.mascaras || []).concat(mascara);
    // Reborde de barro y la tapa apoyada al lado
    poner(ctx, 'borde_silo', e.x, e.y, 0.0, N.DOC, 'Boca del silo ' + e.id, { s: [rb / 0.46, 1, rb / 0.46] });
    poner(ctx, 'tapa_disco', e.x + rb + 0.75, e.y + 0.15, 0.09, N.DED, 'Tapa retirada', { e: [0.05, 1.2, 0.16] });
    ctx.silosAbiertos = (ctx.silosAbiertos || []).concat({ id: e.id, x: e.x, y: e.y });
  }

  // Hoyo ya relleno (basurero colmatado): mancha de tierra oscura algo abombada
  function hoyoRelleno(ctx, e) {
    const k = e.diametro / 2 / 0.62;
    const g = V.copias('tapa_silo', [{ p: [e.x, V.alturaSitio(e.x, e.y) - 0.02, -e.y], ry: e.x * 3, s: [k, 0.62, k], color: new THREE.Color(0.62, 0.58, 0.56) }]);
    ctx.scene.add(V.marcar(g, N.DOC, 'Hoyo ' + e.id + ' ya relleno'));
  }

  // Hogar 11/4: círculo de adobes al aire libre (documentado), con cenizas y leños (deducidos)
  function hogar(ctx, e) {
    const h = V.alturaSitio(e.x, e.y), R = e.diametro / 2 - 0.12, n = Math.round(2 * Math.PI * R / 0.365), r = V.azar, l = [[], [], [], []];
    for (let i = 0; i < n; i++) {
      const a = (i + (r() - 0.5) * 0.16) / n * Math.PI * 2, t = 0.88 + r() * 0.24, d = R + (r() - 0.5) * 0.05;
      l[i % 4].push({ p: [e.x + Math.cos(a) * d, h + 0.035 + r() * 0.012, -e.y + Math.sin(a) * d], e: [(r() - 0.5) * 0.1, -a + Math.PI / 2 + (r() - 0.5) * 0.16, (r() - 0.5) * 0.1], color: new THREE.Color(t, t * 0.97, t * 0.94) });
    }
    l.forEach((v, i) => ctx.scene.add(V.marcar(V.copias('adobe' + i, v), N.DOC, 'Hogar de adobes 11/4')));
    const k = (R - 0.08) / 0.55;
    poner(ctx, 'ceniza', e.x, e.y, 0, N.DED, 'Cenizas del hogar', { s: [k, 1, k] });
    ctx.hogar = { x: e.x, y: e.y, h: h };
  }

  V.construirSilos = function (ctx) {
    for (const e of V.plano.estructuras) {
      if (e.tipo === 'hogar') hogar(ctx, e);
      else if (e.estado === 'uso' && (e.id === '22' || e.id === '33')) siloAbierto(ctx, e);
      else if (e.estado === 'uso') siloCerrado(ctx, e);
      else hoyoRelleno(ctx, e);
    }
  };

  V.construirEstructuras = function (ctx) {
    construirZanja(ctx);
    V.construirSilos(ctx);
  };
})(window.VALDE);
