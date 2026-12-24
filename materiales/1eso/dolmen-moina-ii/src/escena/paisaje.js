// Paisaje: relieve, berrocal de granito, vegetación (entonces y hoy), sierras del horizonte y valla de la excavación.
(function (V) {
  'use strict';
  const N = V.NIVEL, D = V.datos;
  const CERCA = 60;        // medio lado de la malla de detalle (m)
  let hoy = false;

  // Bajo el dolmen el suelo de roca se rebaja un poco: allí manda la superficie de uso
  function alturaMalla(x, y) {
    const h = V.alturaNatural(x, y), { s, t } = V.enEje(x, y), r = Math.hypot(x, y);
    const k = Math.max(1 - V.paso(2.6, 3.4, r), s > 0 && s < 6.6 ? (1 - V.paso(0.8, 1.6, Math.abs(t))) * (1 - V.paso(5.4, 6.6, s)) : 0);
    return h + (Math.min(h, -0.05) - h) * k;
  }
  function malla(x0, x1, y0, y1, paso, saltar) {
    const nx = Math.round((x1 - x0) / paso), ny = Math.round((y1 - y0) / paso), n = (nx + 1) * (ny + 1);
    const pos = new Float32Array(n * 3), idx = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * paso, y = y0 + j * paso, k = j * (nx + 1) + i;
      pos[k * 3] = x; pos[k * 3 + 1] = paso < 5 ? alturaMalla(x, y) : V.alturaNatural(x, y); pos[k * 3 + 2] = -y;
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      if (saltar && saltar(x0 + (i + 0.5) * paso, y0 + (j + 0.5) * paso)) continue;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('hierba', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  // Cuánta hierba crece (0 = tierra pisada, 1 = prado): claro hollado ante el vestíbulo y senda de acceso [HIP]
  V.hierbaEn = function (x, y) {
    let q = 0.84 + 0.16 * V.fbm(x / 11 + 4, y / 11);
    const r = Math.hypot(x, y); if (r > 75) return q;
    const { s, t } = V.enEje(x, y), m = V.ctx.dolmen ? V.ctx.dolmen.momento() : 'uso', obra = m === 'construccion';
    q *= V.paso(hoy ? 13.5 : obra ? 14 : 12, hoy ? 19 : obra ? 23 : 17, Math.hypot((x + 2) * 0.93, y - 1.2) + 1.5 * V.fbm(x / 3, y / 3));   // al pie del túmulo
    q *= 0.05 + 0.95 * V.paso(1.2, obra ? 6.5 : 3.4, Math.hypot((s - 11.5) * 0.55, t - 0.5));
    if (s > 9) q *= 0.18 + 0.82 * V.paso(0.4, 1.7, Math.abs(t - 0.5 - 2.6 * Math.sin((s - 11) / 17)));              // senda
    if (V.sobreTumulo && V.sobreTumulo(x, y)) q = Math.max(q, hoy ? 0.44 : obra ? 0 : 0.36) * (0.8 + 0.6 * V.fbm(x / 2.4, y / 2.4));
    return q;
  };

  // Color del relieve: prado verde con claros (entonces) o pasto agostado de junio (hoy)
  const c = new THREE.Color(), c2 = new THREE.Color();
  function pintar(g) {
    const p = g.attributes.position, col = g.attributes.color, hi = g.attributes.hierba;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = -p.getZ(k), n = 0.5 + 0.5 * V.fbm(x / 19, y / 19), l = 0.5 + 0.5 * V.fbm(x / 70 + 3, y / 70);
      if (hoy) c.setRGB(0.60, 0.525, 0.365).lerp(c2.setRGB(0.53, 0.478, 0.325), n * 0.7).lerp(c2.setRGB(0.47, 0.448, 0.30), l * 0.35);
      else c.setRGB(0.375, 0.415, 0.215).lerp(c2.setRGB(0.475, 0.465, 0.275), n * 0.75).lerp(c2.setRGB(0.325, 0.365, 0.19), l * 0.5);
      c.convertSRGBToLinear(); col.setXYZ(k, c.r, c.g, c.b); hi.setX(k, V.hierbaEn(x, y));
    }
    col.needsUpdate = hi.needsUpdate = true;
  }

  // Suelo: el color del relieve manda; las fotografías de tierra y pasto (CC0) dan el grano y el relieve.
  // Los bordes entre tierra y hierba se deforman con ruido para que no haya cortes rectos.
  V.materialSuelo = function (ctx) {
    if (V._matSuelo) return V._matSuelo;
    const T = 'assets/texturas/', fino = ctx.calidad !== 'baja', lin = c => { const k = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
    const MT = lin([0.50, 0.415, 0.30]), MP = lin([0.478, 0.419, 0.268]);
    const m = fino ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
    const u = { tRu: { value: V.textura(T + 'ruido.webp') }, tT: { value: V.textura(T + 'tierra.webp', { color: true, medio: 'rgb(127,105,76)' }) }, tP: { value: V.textura(T + 'pasto.webp', { color: true, medio: 'rgb(122,107,68)' }) }, tTr: { value: V.textura(T + 'tierra-r.webp', { medio: 'rgb(128,128,255)' }) } };
    return (V._matSuelo = V.parchear(m, 'suelo' + fino, [
      ['#include <common>', '#include <common>\nattribute float hierba; varying float vHi; varying vec3 vMu;'],
      ['#include <begin_vertex>', '#include <begin_vertex>\nvHi = hierba; vMu = (modelMatrix * vec4(position, 1.0)).xyz;'],
    ], [
      ['#include <common>', (fino ? '#define FINO\n' : '') + '#include <common>\nuniform sampler2D tRu, tT, tP, tTr; varying float vHi; varying vec3 vMu; vec3 relS; float hie;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec2 pu = vMu.xz; vec3 r1 = texture2D(tRu, pu / 9.0).rgb, r2 = texture2D(tRu, pu / 67.0).rgb;
        #ifdef FINO
        float r3 = texture2D(tRu, pu / 1.9).g;
        #else
        float r3 = 0.5;
        #endif
        hie = smoothstep(0.36, 0.62, vHi * 0.80 + (r1.g - 0.5) * 0.42 + (r2.r - 0.5) * 0.22 + (r3 - 0.5) * 0.20);
        vec2 uT = pu / 2.3 + 0.17, uP = pu / 2.9; vec3 cT = texture2D(tT, uT).rgb, cP = texture2D(tP, uP).rgb;
        #ifdef FINO
        float lej = smoothstep(12.0, 60.0, vViewPosition.z);   // a lo lejos, otra escala: rompe la repetición
        cT = mix(cT, texture2D(tT, uT * 0.19 + 0.6).rgb, lej * 0.75); cP = mix(cP, texture2D(tP, uP * 0.17 + 0.3).rgb, lej * 0.7);
        #endif
        cT = mix(cT, ${MT}, 0.38);   // tierra pisada: menos piedra suelta
        vec3 seco = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.94, 0.74), smoothstep(0.5, 0.85, r1.r * 0.6 + r2.b * 0.5));
        vec3 cs = mix(mix(diffuseColor.rgb, ${lin([0.50, 0.425, 0.33])}, 0.85) * cT / ${MT}, seco * cP / ${MP}, hie);
        cs *= mix(vec3(0.84, 0.83, 0.81), vec3(1.14, 1.13, 1.10), r2.g) * (0.90 + 0.2 * r1.r);
        diffuseColor.rgb = cs;
        #ifdef FINO
        relS = texture2D(tTr, uT).rgb;
        #endif`],
      ['#include <normal_fragment_maps>', !fino ? '' : 'vec2 dn = (relS.xy * 2.0 - 1.0) * 1.0 * (1.0 - 0.55 * hie); normal = normalize(normal + (viewMatrix * vec4(dn.x, 0.0, -dn.y, 0.0)).xyz);'],
    ], u));
  };

  V.construirPaisaje = function (ctx) {
    const { scene } = ctx;
    const r = V.semilla(4401);
    const baja = ctx.calidad === 'baja';

    // --- Relieve ---
    const gCerca = malla(-CERCA, CERCA, -CERCA, CERCA, baja ? 1.2 : 0.75);
    const gLejos = malla(-900, 900, -900, 900, baja ? 24 : 15, (x, y) => Math.abs(x) < CERCA && Math.abs(y) < CERCA);
    {   // los bordes de la malla cercana siguen a la lejana: así no queda ninguna rendija
      const p = gCerca.attributes.position, L = baja ? 24 : 15;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k), y = -p.getZ(k), bx = Math.abs(x) > CERCA - 0.01, by = Math.abs(y) > CERCA - 0.01; if (!bx && !by) continue;
        const v = bx ? y : x, a = Math.floor((v + CERCA) / L) * L - CERCA, u = (v - a) / L, h = w => bx ? V.alturaNatural(x, w) : V.alturaNatural(w, y);
        p.setY(k, h(a) * (1 - u) + h(a + L) * u);
      }
      gCerca.computeVertexNormals();
    }
    const cerca = new THREE.Mesh(gCerca, V.materialSuelo(ctx)), lejos = new THREE.Mesh(gLejos, V.materialSuelo(ctx));
    cerca.name = 'relieve-cercano'; lejos.name = 'relieve-general';
    cerca.receiveShadow = lejos.receiveShadow = true; cerca.renderOrder = lejos.renderOrder = 1;   // al final: lo tapado no se calcula
    scene.add(V.marcar(cerca, N.HIP, 'Relieve cercano (forma aproximada)'), V.marcar(lejos, N.HIP, 'Relieve de La Vera (esquemático)'));

    // --- Berrocal: bolos de granito, típicos del batolito [DED] ---
    const bolos = [], gris = () => { const b = 0.70 + r() * 0.26; return new THREE.Color(b, b * 0.985, b * 0.955); };
    const bolo = (x, y, k, plana) => bolos.push({ p: [x, V.alturaNatural(x, y) + (plana ? -0.05 : 0.30 * k), -y], e: plana ? [(r() - 0.5) * 0.12, r() * 6, (r() - 0.5) * 0.12] : [(r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4], s: plana ? [k * 1.7, k * 0.34, k * 1.25] : [k * (0.9 + r() * 0.3), k * (0.75 + r() * 0.3), k * 0.9], c: gris() });
    for (let i = 0; i < 900 && bolos.length < (baja ? 90 : 170); i++) {
      const a = r() * Math.PI * 2, d = 27 + Math.pow(r(), 0.7) * 250, x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (V.fbm(x / 45, y / 45) < 0.05 || V.enEje(x, y).s > 8 && Math.abs(V.enEje(x, y).t) < 6) continue;              // agrupados en manchas; la senda, libre
      const k = 0.55 + r() * 1.9 * (r() < 0.15 ? 1.8 : 1); bolo(x, y, k);
      for (let j = 0; j < 2 + r() * 3; j++) { const b = r() * 6.28; bolo(x + Math.cos(b) * k * 1.25, y + Math.sin(b) * k * 1.25, k * (0.18 + r() * 0.35)); }
    }
    // una lancha de granito aflorando junto al dolmen: posible cantera de las losas [DED]
    for (let i = 0; i < 11; i++) bolo(-17.5 + r() * 7, 14 + r() * 6, 0.7 + r() * 1.2, true);
    const gB = V.piedras(ctx, 'bolo', 4, V.matGranito({ tierra: 0.25, liquen: 0.75, sinCorte: true }), 38); gB.userData.fijar(bolos);
    scene.add(V.marcar(gB, N.DED, 'Bolos y lanchas de granito'));

    // --- Vegetación: robles melojos y encinas; brezos y jaras (los árboles se dibujan en arboles.js) ---
    const libre = (l, x, y, d) => l.every(o => (o.x - x) ** 2 + (o.y - y) ** 2 > d * d);
    const E = { roble: [], encina: [] }, H = { roble: [], encina: [] }, todos = [], mt = [], mh = [];
    for (let i = 0; i < 9000 && todos.length < (baja ? 520 : 980); i++) {
      const lejosA = i % 3 === 0, x = (r() - 0.5) * (lejosA ? 760 : 420), y = (r() - 0.5) * (lejosA ? 760 : 420), d = Math.hypot(x, y), e = V.enEje(x, y);
      if (d < 33 || (d < 60 && r() < 0.55) || (e.s > 0 && Math.abs(e.t) < 5 + e.s * 0.05 && d < 140)) continue;          // claro alrededor del monumento
      const o = { x, y, s: 0.72 + r() * 0.62 }; if (!libre(todos, x, y, 4.6)) continue;
      todos.push(o); E[y > -20 && r() < 0.68 ? 'roble' : 'encina'].push(o);
    }
    for (let i = 0; i < 2400 && H.encina.length + H.roble.length < 70; i++) {
      const x = (r() - 0.5) * 640, y = (r() - 0.5) * 640, d = Math.hypot(x, y); if (d < 45 || V.fbm(x / 70, y / 70) < 0.12) continue;
      H[r() < 0.7 ? 'encina' : 'roble'].push({ x, y, s: 0.7 + r() * 0.5 });
    }
    for (let i = 0; i < 6000 && mt.length < (baja ? 160 : 420); i++) {
      const x = (r() - 0.5) * 260, y = (r() - 0.5) * 260, d = Math.hypot(x, y), e = V.enEje(x, y); if (d < 29 || V.fbm(x / 16 + 8, y / 16) < 0.02 || (e.s > 0 && Math.abs(e.t) < 4)) continue;
      const o = { x, y, s: 0.7 + r() * 0.8 }; (mt.length % 5 === 4 && mh.length < 90 && d > 32 ? mh : mt).push(o);
    }
    V.plantar(ctx, 'roble', E.roble, N.DED, 'Robles melojos (vegetación probable de la época)', 'entonces');
    V.plantar(ctx, 'encina', E.encina, N.DED, 'Encinas (vegetación probable de la época)', 'entonces');
    V.plantar(ctx, 'jara', mt.filter((o, i) => i % 3), N.DED, 'Matorral de jara y brezo (probable)', 'entonces');
    V.plantar(ctx, 'retama', mt.filter((o, i) => i % 3 === 0), N.DED, 'Matorral de retama (probable)', 'entonces');
    V.plantar(ctx, 'encina', H.encina, N.DOC, 'Árboles dispersos actuales', 'hoy');
    V.plantar(ctx, 'roble', H.roble, N.DOC, 'Árboles dispersos actuales', 'hoy');
    V.plantar(ctx, 'retama', mh, N.DOC, 'Matorral actual', 'hoy');

    // --- Valla de la excavación (hoy), como en las fotografías del informe [DOC] ---
    const valla = new THREE.Group(); valla.name = 'valla';
    const gPoste = new THREE.CylinderGeometry(0.024, 0.024, 1.3, 10); gPoste.translate(0, 0.65, 0);
    const pts = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      pts.push([Math.cos(a) * 21.5 + 2.6, Math.sin(a) * 19 - 1.5]);
    }
    const imP = new THREE.InstancedMesh(gPoste, V.mat(0x8a8d90), pts.length);
    pts.forEach(([x, y], i) => { m4.compose(p.set(x, V.alturaNatural(x, y), -y), q.identity(), s.set(1, 1, 1)); imP.setMatrixAt(i, m4); });
    valla.add(imP);
    const malla_ = [];
    for (const hh of [0.35, 0.75, 1.15]) for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
      malla_.push(x0, V.alturaNatural(x0, y0) + hh, -y0, x1, V.alturaNatural(x1, y1) + hh, -y1);
    }
    const gM = new THREE.BufferGeometry(); gM.setAttribute('position', new THREE.Float32BufferAttribute(malla_, 3));
    valla.add(new THREE.LineSegments(gM, new THREE.LineBasicMaterial({ color: 0x6f7377 })));
    scene.add(V.marcar(valla, N.DOC, 'Valla de protección de la excavación'));

    // --- Horizonte: Gredos muy cerca al norte; el valle del Tiétar y sierras bajas al sur [DOC, geografía] ---
    // Perfil dibujado (herramientas/modelos/tex_campo.js): alturas aparentes aproximadas, no es el perfil exacto
    const R = 5200, cil = new THREE.CylinderGeometry(R, R, 1350, 96, 1, true);
    const sierras = new THREE.Mesh(cil, new THREE.MeshBasicMaterial({ map: V.textura('assets/texturas/sierras.webp', { color: true, medio: '' }), transparent: true, depthWrite: false, fog: false, side: THREE.BackSide, toneMapped: false }));
    sierras.position.y = -26 + 1350 * (0.5 - 0.125); sierras.renderOrder = -5; sierras.frustumCulled = false;
    sierras.name = 'sierras';
    scene.add(V.marcar(sierras, N.DOC, 'Sierra de Gredos al norte'));
    ctx.sierras = sierras;
    const anillo = new THREE.RingGeometry(880, R, 64, 1); anillo.rotateX(-Math.PI / 2); anillo.translate(0, -14, 0);
    const mLlano = new THREE.MeshLambertMaterial({ color: 0x9fae98, fog: false }), llano = new THREE.Mesh(anillo, mLlano);
    llano.name = 'llanura-lejana';
    scene.add(V.marcar(llano, N.HIP, 'Valle del Tiétar (esquemático)'));

    ctx.paisaje = {
      fijarMomento(m) {
        const antes = hoy; hoy = ctx.esHoy = m === 'hoy';
        pintar(gCerca); if (hoy !== antes || !gLejos.userData.pintado) { pintar(gLejos); gLejos.userData.pintado = true; }
        valla.visible = hoy; mLlano.color.set(hoy ? 0xb2ab90 : 0x9fae98);
        V.unif.uLiq.value = hoy ? 0.95 : m === 'construccion' ? 0.22 : 0.5;
        if (ctx.rehacerBosque) ctx.rehacerBosque(); if (ctx.rehacerHierba) ctx.rehacerHierba();
      },
    };
  };
})(window.MOINA);
