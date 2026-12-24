// Fase d: vida cotidiana. Figuras humanas (escenografía: NO es una estimación de población),
// animales documentados (vacas, ovejas) y deducidos (cabras, cerdos, perro), y objetos documentados.
// Excluidos: caballo, gallina, gato y cualquier objeto de metal.
// Los modelos (assets/modelos/*.bin) se generan con los guiones de herramientas/modelos/.
// Ropa de lana y lino sin teñir (deducido: hay pesas de telar y ovejas); cuerpos, rostros, peinados,
// barbas y color de piel y pelo son hipótesis: no hay restos que los documenten aquí.
(function (V) {
  'use strict';
  const N = V.NIVEL;

  // Coloca un objeto sobre el suelo en coordenadas del plano, mirando hacia (tx, ty)
  function situar(obj, x, y, tx, ty, dy) {
    obj.position.set(x, V.alturaSitioOGeneral(x, y) + (dy || 0), -y);
    if (tx !== undefined) obj.rotation.y = Math.atan2(tx - x, -(ty - y));
    return obj;
  }

  // Fuego: láminas cruzadas con llamas de ruido animado, brasas y algo de humo
  function crearFuego(ctx) {
    const g = new THREE.Group(), t = { value: 0 }, grano = V.textura('assets/texturas/grano.webp');
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const lamina = (clave, frag, op) => V.parchear(new THREE.MeshBasicMaterial(Object.assign({ map: grano, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }, op)), clave, null, [['void main() {', 'uniform float uT;\nvoid main() {'], ['#include <map_fragment>', frag]], { uT: t });
    const llama = lamina('llama', `
      vec2 u = vUv; float s = float(${1}) ; float n = texture2D(map, vec2(u.x * 0.35 + s, u.y * 0.28 - uT * 0.42)).g * 0.65 + texture2D(map, vec2(u.x * 0.8 - s, u.y * 0.6 - uT * 0.85)).g * 0.35;
      float x = (u.x - 0.5) * 2.0 + (n - 0.5) * 1.5 * u.y; float a = 1.0 - abs(x) / (0.78 * pow(max(1.0 - u.y, 0.0), 0.62) + 0.02);
      a = clamp(a * 1.5 + (n - 0.52) * 2.6 - u.y * 0.55, 0.0, 1.0) * smoothstep(0.0, 0.10, u.y);
      diffuseColor = vec4(mix(vec3(1.0, 0.16, 0.015), vec3(1.0, 0.66, 0.22), a) * (0.5 + 1.5 * a), a * 0.85);`, { blending: THREE.AdditiveBlending });
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(geo, llama), a = i * 1.27; m.position.set(Math.cos(a) * 0.09 * (i ? 1 : 0), 0.03, Math.sin(a) * 0.09 * (i ? 1 : 0)); m.rotation.y = a * 1.9; m.scale.set(0.42 - i * 0.03, 0.46 - i * 0.055, 1); m.renderOrder = 3; g.add(m); }
    const humo = lamina('humo', `
      float n = texture2D(map, vec2(vUv.x * 0.30, vUv.y * 0.32 - uT * 0.055)).g * 0.6 + texture2D(map, vec2(vUv.x * 0.7 + 0.3, vUv.y * 0.7 - uT * 0.11)).g * 0.4;
      float x = (vUv.x - 0.5) * 2.0 + (n - 0.5) * 1.1 * vUv.y; float a = smoothstep(1.0, 0.0, abs(x) / (0.16 + 0.72 * vUv.y)) * smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
      diffuseColor = vec4(vec3(0.62, 0.63, 0.65), a * smoothstep(0.30, 0.75, n) * 0.26);`);
    const mh = new THREE.Mesh(geo, humo); mh.position.y = 0.35; mh.scale.set(1.5, 3.2, 1); mh.renderOrder = 4; g.add(mh);
    mh.onBeforeRender = (r, s, cam) => { mh.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); mh.updateMatrixWorld(); };
    [0, 1, 2, 0, 1].forEach((k, i) => { const l = V.pieza('leno' + k); l.position.set(Math.cos(i * 1.26) * 0.17, 0.06, Math.sin(i * 1.26) * 0.17); l.rotation.set(0, -i * 1.26, 0.13); g.add(l); });
    if (ctx.calidad !== 'baja') { const luz = new THREE.PointLight(0xff8a3a, 1.1, 6, 2); luz.position.y = 0.45; g.add(luz); g.userData.luz = luz; }
    g.userData.mover = s => { t.value = s; const l = g.userData.luz; if (l) l.intensity = 0.95 + 0.25 * Math.sin(s * 9) * Math.sin(s * 5.3) + 0.12 * Math.sin(s * 17); };
    return g;
  }

  V.construirVida = function (ctx) {
    const scene = ctx.scene, anim = [];
    const añadir = (obj, nivel, etiqueta) => { scene.add(V.marcar(obj, nivel, etiqueta)); return obj; };
    const pieza = (n, x, y, tx, ty, dy, nivel, etiqueta) => añadir(situar(V.pieza(n), x, y, tx, ty, dy), nivel, etiqueta);
    const seno = (t, v) => 0.5 + 0.5 * Math.sin(t * v);
    // mover(t, postura): elige las claves; vivo = cuánto mueve la cabeza
    function gente(nombre, x, y, tx, ty, mover, vivo) {
      const p = situar(V.persona(nombre), x, y, tx, ty);
      const pon = p.userData.postura;
      if (pon) { const fase = 200 + x * 1.37; anim.push(t => (mover ? mover(t + fase, (a, b, u) => pon(a, b, u, t + fase, vivo === undefined ? 0.6 : vivo)) : pon(0, 0, 0, t + fase, vivo || 1))); }
      return añadir(p, N.HIP, 'Persona (escenografía, no estimación de población)');
    }
    // Punto a cierta distancia por delante (z) y a un lado (x) de una persona
    const delante = (p, z, x) => { const a = p.rotation.y; return [p.position.x + Math.sin(a) * z + Math.cos(a) * (x || 0), -(p.position.z + Math.cos(a) * z - Math.sin(a) * (x || 0))]; };
    const hg = ctx.hogar;   // hogar 11/4

    // 1. Junto al hogar: molienda (documentada: molinos junto al hogar) y una olla al fuego
    let mol, moleta;
    const moledora = gente('moledora', hg.x - 1.6, hg.y - 1.55, hg.x - 1.6, hg.y - 0.9, (t, pon) => {
      const u = seno(t, 2.4); pon(0, 1, u);
      moleta.position.z = -0.085 + 0.17 * u; moleta.position.y = 0.222 + 1.1 * moleta.position.z * moleta.position.z; moleta.rotation.x = -2.1 * moleta.position.z;
    }, 0.15);
    let q = delante(moledora, 0.50);
    mol = V.pieza('molino'); moleta = V.pieza('moleta'); moleta.position.set(0, 0.222, 0); mol.add(moleta);
    añadir(situar(mol, q[0], q[1], undefined, undefined, -0.012), N.DOC, 'Molino de mano de granito y moleta de cuarcita').rotation.y = moledora.rotation.y;
    q = delante(moledora, 0.35, 0.52); pieza('cesta_grano', q[0], q[1], undefined, undefined, 0, N.DED, 'Cesta con grano');
    q = delante(moledora, 0.62, -0.42); pieza('cuenco', q[0], q[1], undefined, undefined, 0, N.DOC, 'Cerámica a mano: cuenco');
    pieza('olla', hg.x + 0.27, hg.y - 0.16, undefined, undefined, 0.045, N.DOC, 'Olla de cocción reductora');
    // Fuego pequeño (que esté encendido es hipótesis)
    const fuego = añadir(situar(crearFuego(ctx), hg.x - 0.08, hg.y + 0.06, undefined, undefined, 0.03), N.HIP, 'Fuego encendido');
    anim.push(fuego.userData.mover);
    // Vajilla alrededor del hogar
    ['cuenco', 'plato', 'cuenco', 'vaso', 'cuenco'].forEach((tp, i) => {
      const a = 2.2 + i * 0.5 + (i % 2) * 0.12, r = 1.25 + (i % 3) * 0.11, m = pieza(tp, hg.x + Math.cos(a) * r, hg.y + Math.sin(a) * r, undefined, undefined, 0.002, N.DOC, 'Cerámica a mano: ' + tp);
      m.rotation.y = i * 2.1; m.scale.setScalar(0.92 + 0.1 * (i % 3));
    });
    gente('nino', hg.x + 1.3, hg.y + 0.6, hg.x, hg.y, null, 1.6);   // niño o niña junto al fuego

    // 2. Taller de sílex (PDI 6): talla sentada, núcleos y lascas; trabajo de la madera con hacha de gabro
    const tx = -6, ty = -4;
    const tallador = gente('tallador', tx, ty, tx + 1, ty + 0.3, (t, pon) => {
      const f = (t % 1.7) / 1.7; pon(0, 1, f < 0.62 ? 0 : f < 0.72 ? ((f - 0.62) / 0.1) ** 2 : Math.max(0, 1 - (f - 0.74) / 0.22));
    }, 0.15);
    const asiento = V.pieza('canto3'); asiento.position.y = 0.125; asiento.scale.set(0.27, 0.25, 0.25); tallador.add(V.marcar(asiento, N.HIP, 'Piedra para sentarse'));
    if (tallador.userData.sujetar) tallador.userData.sujetar('hand_l', V.pieza('nucleo'), [0.075, 0.665, 0.355], [0.3, 0.5, 0.2]);
    const lascas = [[], [], []];
    for (let i = 0; i < 90; i++) {
      const a = V.azar() * 6.28, r = 0.08 + Math.abs(V.azar() + V.azar() - 1) * 0.95, x = tx + 0.62 + Math.cos(a) * r, y = ty + 0.2 + Math.sin(a) * r, s = 0.45 + V.azar() * 0.8;
      lascas[i % 3].push({ p: [x, V.alturaSitioOGeneral(x, y) + 0.006, -y], e: [(V.azar() - 0.5) * 0.5, V.azar() * 6, (V.azar() - 0.5) * 0.5], s });
    }
    lascas.forEach((l, i) => añadir(V.copias('lasca' + i, l), N.DOC, 'Lascas y núcleos de sílex'));
    [[0.25, 0.55], [0.4, -0.35], [0.95, 0.5]].forEach(([dx, dy], i) => { const m = pieza('nucleo', tx + dx, ty + dy, undefined, undefined, 0.035, N.DOC, 'Lascas y núcleos de sílex'); m.rotation.set(i, i * 2, 0); });
    const hachero = gente('hachero', -9, -6.1, -9, -7, (t, pon) => {
      const f = (t % 2.6) / 2.6;      // alza despacio, golpea rápido y se queda un instante
      if (f < 0.45) { const u = f / 0.45, k = u * u * (3 - 2 * u); k < 0.5 ? pon(2, 1, k * 2) : pon(1, 0, k * 2 - 1); }
      else if (f < 0.55) pon(0, 0, 0);
      else if (f < 0.66) { const u = ((f - 0.55) / 0.11) ** 1.6; u < 0.5 ? pon(0, 1, u * 2) : pon(1, 2, u * 2 - 1); }
      else pon(2, 2, 0);
    }, 0.1);
    q = delante(hachero, 0.86);
    pieza('tronco', q[0], q[1], undefined, undefined, 0.36, N.DED, 'Tronco para trabajar').rotation.y = hachero.rotation.y;
    [-0.5, 0.5].forEach((d, i) => { const a = hachero.rotation.y; const c = pieza('canto' + (1 + i), q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, undefined, undefined, 0.09, N.HIP, 'Calzo de piedra'); c.scale.set(0.2, 0.17, 0.2); c.rotation.y = i * 2; });
    pieza('astillas', q[0], q[1], undefined, undefined, 0.004, N.DED, 'Astillas de madera');

    // 3. Telar (PDI 7) junto a la cabaña 30
    const tel = añadir(situar(V.pieza('telar'), -16.6, 4.6, -14, 4.4), N.DED, 'Telar vertical con pesas de placa (pesas documentadas)');
    const t2 = new THREE.Vector3(0, 0, 0.44).applyEuler(tel.rotation);
    gente('tejedora', -16.6 + t2.x, 4.6 - t2.z, -16.6, 4.6, (t, pon) => { const s = Math.sin(t * 1.1); pon(0, 1, 0.5 + 0.5 * s * (1.4 - 0.4 * s * s)); }, 0.3);
    pieza('cesta', -15.6, 5.5, undefined, undefined, 0, N.DED, 'Cesta');

    // 4. Cerrar un silo (silo 24) con barro traído en cesta
    gente('sellador', 14.5 - 0.72, 8.5 - 0.16, 14.5, 8.5, (t, pon) => pon(0, 1, seno(t, 3)), 0.2);
    pieza('cesta_barro', 13.75, 9.15, undefined, undefined, 0, N.DED, 'Cesta con barro');
    // 5. Llevar grano al silo abierto 22
    const portadora = gente('portadora', 19.6, 9.6, 18.1, 7.9, null, 0.25);
    if (portadora.userData.sujetar) portadora.userData.sujetar('head', V.marcar(V.pieza('cesta_grano'), N.DED, 'Cesta con grano'), [0, 1.578, 0.045]);
    // 6. Limpiar la zanja (trabajo colectivo de mantenimiento)
    gente('cavador', 3.3, -11.5, 3.6, -12.5, (t, pon) => { const f = (t % 3.4) / 3.4, u = f < 0.6 ? 0 : f < 0.8 ? (f - 0.6) / 0.2 : 1 - (f - 0.8) / 0.2; pon(0, 1, u * u * (3 - 2 * u)); }, 0.2);
    gente('anciano', 4.6, -9.6, 3.4, -11, null, 1.4);
    pieza('cesta_barro', 4.2, -10.4, undefined, undefined, 0, N.DED, 'Cesta para sacar tierra');

    // 7. Siega del trigo con hoces de sílex en el campo norte, con gavillas
    ['segador1', 'segadora2', 'segador3'].forEach((n, i) => {
      const sx = -22 + i * 5, sy = 57.5;
      const seg = gente(n, sx, sy, sx + 0.2, sy + 2, i === 1 ? null : (t, pon) => { const f = (t * 0.42) % 1, u = f < 0.35 ? f / 0.35 : 1 - (f - 0.35) / 0.65; pon(0, 1, u * u * (3 - 2 * u)); }, i === 1 ? 0.9 : 0.15);
      if (i === 1 && seg.userData.sujetar) seg.userData.sujetar('spine_02', V.pieza('gavilla'), [0.0, 0.60, 0.27], [0.10, 0, 0.06]);
    });
    const gav = [], dorado = new THREE.Color(1.55, 1.5, 1.4);
    for (let i = 0; i < 9; i++) {
      const x = -27 + i * 2.9, y = 55.3 - V.azar() * 1.7, t = V.azar();
      if (i % 3 === 1) gav.push({ p: [x, V.alturaSitioOGeneral(x, y) + 0.10, -y], e: [1.5, t * 6, 0.05], color: dorado });
      else for (let k = 0; k < 3; k++) { const a = k * 2.09 + t * 3, dx = Math.cos(a) * 0.20, dz = Math.sin(a) * 0.20; gav.push({ p: [x + dx, V.alturaSitioOGeneral(x, y) - 0.01, -y + dz], e: [-dz * 0.95, 0, dx * 0.95], color: dorado }); }
    }
    añadir(V.copias('gavilla', gav), N.DED, 'Gavillas de trigo');

    // 8. Ganado: ovejas y cabras con pastor y perro al oeste; vacas al sureste; cerdos en el encinar
    const px = -70, py = 25, grupos = {}, r = V.azar;
    const bicho = (n, x, y, giro, s, c) => (grupos[n] = grupos[n] || []).push({ p: [x, V.alturaSitioOGeneral(x, y) - 0.012, -y], ry: giro, s, color: new THREE.Color(1.35 * c, 1.35 * c * (0.95 + r() * 0.05), 1.35 * c * (0.86 + r() * 0.14)) });
    const libre = [];
    const sitio = rmax => { for (let k = 0; ; k++) { const a = r() * 6.28, d = 1.5 + Math.sqrt(r()) * rmax, x = px + Math.cos(a) * d, y = py + Math.sin(a) * d; if (k > 40 || libre.every(l => Math.hypot(l[0] - x, l[1] - y) > 1.5)) { libre.push([x, y]); return [x, y]; } } };
    for (let i = 0; i < 14; i++) { const [x, y] = sitio(8.5); bicho(['oveja_pasta', 'oveja_pasta', 'oveja_pie', 'oveja_pasta', 'oveja_mira'][i % 5], x, y, 1.2 + (r() - 0.5) * 2.6, 0.86 + r() * 0.2, i % 4 ? 0.8 + r() * 0.3 : 0.5); }
    for (let i = 0; i < 5; i++) { const [x, y] = sitio(10.5); bicho(i % 2 ? 'cabra_pie' : 'cabra_pasta', x, y, r() * 6.3, 0.92 + r() * 0.16, 0.7 + r() * 0.5); }
    gente('pastor', px + 11, py - 3, px, py, null, 1.5);
    bicho('perro', px + 9.6, py - 4.4, Math.atan2(-9.6, -4.4), 1, 1);
    [[45.5, -33.5], [49.5, -43.5], [47, -39], [57, -42]].forEach(([x, y], i) => bicho(i % 2 ? 'vaca_pie' : 'vaca_pasta', x, y, [0.7, 2.6, -0.9, 1.7][i], 0.93 + (i % 3) * 0.05, [0.85, 1.1, 0.75, 1.3][i]));
    [[-92, -48], [-88, -52], [-95, -54]].forEach(([x, y], i) => bicho(i % 2 ? 'cerdo_pie' : 'cerdo_hoza', x, y, 1.2 + i * 1.7, 0.95 + i * 0.05, 0.85 + i * 0.2));
    const ET = { oveja: ['Oveja', N.DOC], cabra: ['Cabra', N.DED], cerdo: ['Cerdo', N.DED], perro: ['Perro', N.DED], vaca: ['Vaca (bóvido documentado)', N.DOC] };
    Object.keys(grupos).forEach(n => { const e = ET[n.split('_')[0]]; añadir(V.copias(n, grupos[n]), e[1], e[0]); });

    // Animación (en calidad baja las figuras quedan quietas en su postura de trabajo)
    anim.forEach(f => f(0.9));
    if (ctx.calidad !== 'baja') {
      let t = 0.9;
      ctx.animando = true;
      ctx.animadores.push(dt => {
        if (!ctx.animando) return false;
        t += dt;
        anim.forEach(f => f(t));
        return true;
      });
    }
  };
})(window.VALDE);
