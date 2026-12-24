// Personas y fuego. Las figuras son escenografía: ni su número, ni su aspecto, ni sus gestos están documentados.
// Hipótesis: el arrastre con trineo y cuerdas, la ofrenda y quienes asisten a la hoguera. Deducido: ropa de lana
// y lino sin teñir, propia de la época. No llevan metal. Hoy no hay nadie: el dolmen aparece tal como se excavó.
(function (V) {
  'use strict';
  const N = V.NIVEL;

  // Hoguera del corredor: láminas con llamas de ruido animado y humo que sale por la boca y sube
  V.crearFuego = function (ctx) {
    const g = new THREE.Group(), t = { value: 0.6 }, grano = V.textura('assets/texturas/grano.webp'), rumbo = -V.datos.rumboAcceso * Math.PI / 180;
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const lamina = (clave, frag, op) => V.parchear(new THREE.MeshBasicMaterial(Object.assign({ map: grano, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }, op)), clave, [['#include <common>', '#include <common>\nvarying float vS;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvS = fract(modelMatrix[3].x * 3.7 + modelMatrix[3].z * 5.3);']], [['void main() {', 'uniform float uT; varying float vS;\nvoid main() {'], ['#include <map_fragment>', frag]], { uT: t });
    const llama = lamina('llama', `
      vec2 u = vUv; float n = texture2D(map, vec2(u.x * 0.30 + vS * 7.0, u.y * 0.24 - uT * 0.42 + vS)).g * 0.6 + texture2D(map, vec2(u.x * 0.7 - vS * 3.0, u.y * 0.5 - uT * 0.85)).g * 0.4;
      n = clamp((n - 0.5) * 1.8 + 0.5, 0.0, 1.0);
      float x = (u.x - 0.5) * 2.0 + (n - 0.5) * 1.1 * u.y, b = 1.0 - abs(x) / (0.95 * pow(max(1.0 - u.y, 0.0), 0.45) + 0.001);
      float a = clamp(b * 1.5 + (n - 0.5) * 1.9 + 0.15 - u.y * 0.95, 0.0, 1.0); a *= smoothstep(0.0, 0.08, u.y) * smoothstep(0.0, 0.18, b);
      vec3 cf = mix(vec3(0.75, 0.07, 0.004), vec3(1.0, 0.30, 0.02), smoothstep(0.05, 0.45, a)); cf = mix(cf, vec3(1.0, 0.72, 0.25), smoothstep(0.55, 1.0, a) * (1.0 - 0.6 * u.y));
      diffuseColor = vec4(cf * (0.8 + 0.9 * a), smoothstep(0.02, 0.5, a) * 0.80);`, { toneMapped: false });
    for (let i = 0; i < 16; i++) {
      const s = 2.42 + Math.floor(i / 2) * 0.30, p = V.desdeEje(s, (i % 2 ? 1 : -1) * 0.15 + 0.10 * Math.sin(i * 2.3)), m = new THREE.Mesh(geo, llama), k = 1 - 0.55 * V.paso(3.3, 4.8, s);
      m.position.set(p.x, 0.07, -p.y); m.rotation.y = rumbo + i * 1.13; m.scale.set(0.74 * k, (0.92 - (i % 3) * 0.15) * k, 1); m.renderOrder = 3; g.add(m);
    }
    const humo = lamina('humo', `
      float n = texture2D(map, vec2(vUv.x * 0.30 + vS, vUv.y * 0.32 - uT * 0.040)).g * 0.6 + texture2D(map, vec2(vUv.x * 0.7 + 0.3, vUv.y * 0.7 - uT * 0.08)).g * 0.4;
      float x = (vUv.x - 0.5) * 2.0 + (n - 0.5) * 1.1 * vUv.y; float a = smoothstep(1.0, 0.0, abs(x) / (0.14 + 0.78 * vUv.y)) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.30, vUv.y);
      diffuseColor = vec4(mix(vec3(0.20, 0.18, 0.165), vec3(0.42, 0.43, 0.45), smoothstep(0.0, 0.4, vUv.y)) * diffuse, a * smoothstep(0.28, 0.75, n) * 0.55);`);
    [[5.75, 3.2, 8.5, 0.62], [5.55, 1.7, 5.0, 0.55]].forEach(([s, a, h, y], i) => {
      const p = V.desdeEje(s, 0), m = new THREE.Mesh(geo, humo); m.position.set(p.x, y, -p.y); m.scale.set(a, h, 1); m.renderOrder = 4 + i; g.add(m);
      m.onBeforeRender = (r, e, cam) => { humo.color.setScalar(0.3 + 0.7 * V.paso(0.44, 0.7, ctx.hemiBase || 0.8));   // al anochecer, el humo también se apaga
        m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z); m.updateMatrixWorld(); };
    });
    const pl = V.desdeEje(3.15, 0);
    g.userData.mover = s => { t.value = s; const l = ctx.luzPunto; if (!ctx.fuegoEncendido) return; l.position.set(pl.x, 0.62, -pl.y); l.intensity = 2.2 + 0.5 * Math.sin(s * 9) * Math.sin(s * 5.3) + 0.25 * Math.sin(s * 17); };
    return g;
  };

  V.construirVida = function (ctx) {
    const escenas = {}, seno = (t, v) => 0.5 + 0.5 * Math.sin(t * v);
    let act = null;
    const escena = n => { act = escenas[n] = { g: new THREE.Group(), anim: [] }; act.g.name = 'vida-' + n; act.g.visible = false; ctx.scene.add(act.g); };
    const alto = (x, y) => Math.max(V.alturaPlanta(x, y) || 0, V.alturaNatural(x, y));
    const poner = (o, s, t, haciaS, haciaT, h, nivel, et) => {      // en coordenadas del eje de acceso, mirando hacia otro punto
      const p = V.desdeEje(s, t), q = V.desdeEje(haciaS, haciaT);
      o.position.set(p.x, (h === undefined ? alto(p.x, p.y) : h), -p.y); o.rotation.y = Math.atan2(q.x - p.x, -(q.y - p.y));
      act.g.add(V.marcar(o, nivel || N.HIP, et || 'Persona (escenografía hipotética)')); return o;
    };
    function gente(nombre, s, t, hs, ht, mover, vivo, h) {
      const p = poner(V.persona(nombre), s, t, hs, ht, h), pon = p.userData.postura, f = 200 + s * 1.37 + t;
      if (pon) act.anim.push(k => (mover ? mover(k + f, (a, b, u) => pon(a, b, u, k + f, vivo === undefined ? 0.5 : vivo)) : pon(0, 0, 0, k + f, vivo || 1)));
      return p;
    }
    // Punto de una persona (coordenadas locales) en el mundo
    const punto = (p, x, y, z) => { p.updateMatrixWorld(true); return p.localToWorld(new THREE.Vector3(x, y, z)); };
    const matCuerda = V.matModelo('cesteria');
    function cuerda(pts, rad) {
      const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.ceil(c.getLength() / 0.10), g = new THREE.TubeGeometry(c, n, rad || 0.014, 6);
      const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n * 0.12 + u.getY(i) * 0.4, u.getY(i) * 0.4);      // torcida
      g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((v, i) => [0.62, 0.50, 0.35][i % 3]), 3));
      const m = new THREE.Mesh(g, matCuerda); m.castShadow = m.receiveShadow = true; act.g.add(V.marcar(m, N.HIP, 'Cuerdas de fibra vegetal (hipotéticas)')); return m;
    }

    // ---------- Construcción: arrastre de una laja, acarreo de tierra y piedras ----------
    escena('construccion');
    const T = ctx.trineo, tira = [];
    const vaiven = d => (t, pon) => { const u = seno(t - d, 1.5); pon(0, 1, u * u * (3 - 2 * u)); };
    if (T) {
      tira.push(gente('tirador1', 10.05, 2.05, 0, 2.05, vaiven(0), 0.1), gente('tirador1', 10.45, 3.2, 0, 3.2, vaiven(0.25), 0.1));
      const lado = [-0.40, 0.40];
      // de espaldas al dolmen, tirando de cara a la carga
      const c2 = gente('tirador2', 11.0, 2.62, 20, 2.62, vaiven(0.1), 0.15);
      T.updateMatrixWorld(true);
      const amarre = k => T.localToWorld(new THREE.Vector3(lado[k], 0.30, 1.25));
      tira.forEach((p, k) => {
        const zurdo = amarre(k ? 0 : 1), hombro = punto(p, -0.17, 1.30, 0.20), m1 = punto(p, -0.085, 1.125, 0.415), m2 = punto(p, -0.05, 1.02, 0.50);
        cuerda([zurdo, zurdo.clone().lerp(hombro, 0.5).add(new THREE.Vector3(0, -0.09, 0)), hombro.clone().lerp(zurdo, 0.08), hombro, m1, m2, punto(p, 0.03, 0.72, 0.50), punto(p, 0.10, 0.45, 0.46)]);
      });
      const a = punto(c2, 0, 0.967, 0.17), b = punto(c2, 0, 0.95, 0.33), z = T.localToWorld(new THREE.Vector3(0, 0.27, 0.85));
      cuerda([punto(c2, 0.05, 0.30, 0.10), punto(c2, 0.03, 0.70, 0.08), a, b, b.clone().lerp(z, 0.5).add(new THREE.Vector3(0, -0.04, 0)), z]);
      // palanca por detrás del trineo
      const pq = gente('palanquero', 16.35, 2.75, 0, 2.6, vaiven(0.2), 0.15), pa = V.pieza('palanca');
      pa.position.set(0, 1.0 - 0.55 * 0.62, 0.44 + 0.80 * 0.62); pa.rotation.x = Math.atan2(0.55, 0.80); pa.scale.z = 0.85; pq.add(V.marcar(pa, N.HIP, 'Palanca de madera'));
      // quien recoloca los rodillos
      gente('sellador', 13.0, 4.42, 12.9, 2.6, (t, pon) => pon(0, 1, seno(t, 1.7)), 0.3);
    }
    gente('anciano', 12.6, -1.3, 13.4, 2.6, null, 1.4);
    const po = gente('portadora', 7.6, -6.2, 0, -5, null, 0.25);
    if (po.userData.sujetar) po.userData.sujetar('head', V.pieza('cesta_barro'), [0, 1.572, 0.045]);
    gente('cavador', 11.6, -5.2, 10.4, -6.0, (t, pon) => { const f = (t % 3.4) / 3.4, u = f < 0.6 ? 0 : f < 0.8 ? (f - 0.6) / 0.2 : 1 - (f - 0.8) / 0.2; pon(0, 1, u * u * (3 - 2 * u)); }, 0.2);
    poner(V.pieza('cesta_barro'), 10.75, -4.9, 0, 0, undefined, N.HIP, 'Cestas para acarrear tierra');
    poner(V.pieza('cesta'), 12.3, -4.3, 0, 0, undefined, N.HIP, 'Cestas para acarrear tierra');

    // ---------- Uso: una ofrenda ante el corredor ----------
    escena('uso');
    const of = gente('oferente', 6.95, 0.50, 5, 0.12, (t, pon) => { const u = V.paso(0.55, 1, seno(t, 0.35)); pon(0, 1, u); }, 0.1, 0.0);
    if (of.userData.sujetar) of.userData.sujetar('hand_r', V.pieza('cuenco'), [0, 0.475, 0.435]);
    poner(V.pieza('olla'), 6.45, -0.38, 0, 0, 0.0, N.HIP, 'Vasijas de una ofrenda (hipotética)');
    poner(V.pieza('cesta_grano'), 7.55, 0.98, 0, 0, 0.0, N.HIP, 'Cesta con grano de una ofrenda (hipotética)');
    const pv = gente('portavaso', 9.3, 1.05, 6.4, 0.1, null, 0.5);
    if (pv.userData.sujetar) pv.userData.sujetar('hand_r', V.pieza('olla'), [0, 0.965, 0.375]);
    gente('asistente', 10.3, -1.45, 6.4, 0, null, 0.7);
    gente('anciano', 11.9, 1.75, 6.4, 0, null, 0.9);

    // ---------- Clausura: quienes asisten a la hoguera; después, el relleno del vestíbulo ----------
    escena('sellado-fuego');
    gente('asistente', 9.9, 1.35, 5, 0, null, 0.6);
    const pf = gente('portavaso', 9.2, -1.45, 5, 0, null, 0.5);
    if (pf.userData.sujetar) pf.userData.sujetar('hand_r', V.pieza('cuenco'), [0, 0.995, 0.335]);
    gente('anciano', 11.7, -1.9, 5, 0, null, 0.8);
    escena('sellado-relleno');
    const pr = gente('portadora', 12.6, 1.5, 6, 0.4, null, 0.25);
    if (pr.userData.sujetar) pr.userData.sujetar('head', V.pieza('cesta_barro'), [0, 1.572, 0.045]);
    gente('sellador', 9.0, -0.9, 7.6, -0.7, (t, pon) => pon(0, 1, seno(t, 2.2)), 0.2, null);
    gente('cavador', 9.4, 1.6, 8.0, 1.2, (t, pon) => { const f = (t % 3.4) / 3.4, u = f < 0.6 ? 0 : f < 0.8 ? (f - 0.6) / 0.2 : 1 - (f - 0.8) / 0.2; pon(0, 1, u * u * (3 - 2 * u)); }, 0.2, null);

    let t = 0.9;
    // Pies en el suelo de cada momento (el túmulo cambia de altura)
    ctx.vida = {
      fijarMomento(m) {
        for (const n in escenas) escenas[n].g.visible = n === m;
        const e = escenas[m]; if (!e) return;
        if (!e.lista) { e.lista = true; e.g.children.forEach(o => { if (o.userData.huesos && Math.abs(o.position.y) > 0.001 || o.userData.asentar) o.position.y = alto(o.position.x, -o.position.z); }); }
        e.anim.forEach(f => f(t));
      },
    };
    ctx.vida.fijarMomento(ctx.dolmen.momento());
    // En calidad básica las figuras quedan quietas en su postura
    if (ctx.calidad !== 'baja') {
      if (ctx.animando === undefined) ctx.animando = true;
      ctx.animadores.push(dt => { const e = escenas[ctx.dolmen.momento()]; if (!ctx.animando || !e) return false; t += dt; e.anim.forEach(f => f(t)); return true; });
    }
  };
})(window.MOINA);
