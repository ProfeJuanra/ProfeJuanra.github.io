// Fase a: relieve, río, campos, horizonte y cielo.
(function (V) {
  'use strict';
  const N = V.NIVEL;

  // Malla de relieve que sigue una función de altura, con colores por vértice
  const tmp = new THREE.Color();
  function mallaRelieve(x0, x1, y0, y1, paso, fAltura, fColor, bajar) {
    const nx = Math.round((x1 - x0) / paso), ny = Math.round((y1 - y0) / paso);
    const pos = new Float32Array((nx + 1) * (ny + 1) * 3);
    const col = new Float32Array((nx + 1) * (ny + 1) * 3);
    let k = 0;
    for (let j = 0; j <= ny; j++) {
      const y = y1 - (j / ny) * (y1 - y0);
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i / nx) * (x1 - x0);
        let h = fAltura(x, y);
        if (bajar) h -= bajar(x, y);
        pos[k] = x; pos[k + 1] = h; pos[k + 2] = -y;
        const c = fColor(x, y, h);
        tmp.setRGB(c[0], c[1], c[2]).convertSRGBToLinear();   // colores pensados en sRGB
        col[k] = tmp.r; col[k + 1] = tmp.g; col[k + 2] = tmp.b;
        k += 3;
      }
    }
    const hi = new Float32Array((nx + 1) * (ny + 1));
    for (let q = 0; q < hi.length; q++) hi[q] = paso < 2 ? V.hierbaEn(pos[q * 3], -pos[q * 3 + 2]) : 0.82;
    const idx = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('hierba', new THREE.BufferAttribute(hi, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function mezcla(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  const C = {
    pasto: [0.615, 0.53, 0.325],   // pasto agostado de junio
    verde: [0.455, 0.45, 0.27],   // vegetación húmeda de ribera y vaguada
    tierra: [0.505, 0.42, 0.315], // tierra pisada del poblado
    arcilla: [0.545, 0.44, 0.325],
    orilla: [0.56, 0.52, 0.43],
    ladera: [0.555, 0.465, 0.33],
    rastrojo: [0.64, 0.54, 0.35],
  };

  // Sendas pisadas entre cabañas, hogar, silos y campo (hipótesis: el paso diario deja la tierra a la vista)
  const SENDAS = [
    [[-11.7, -0.8], [-9.5, 2.5], [-6, 6.5], [-1, 10], [4, 11.4], [9, 12], [13, 11.8], [16, 10.4], [16.2, 6], [15.6, 0.5], [13.8, -4.8], [12.7, -8.4]],
    [[-2, 13.6], [1, 12.4], [4, 11.4]], [[-20.6, 11.9], [-16, 8.6], [-10, 5], [-6, 6.5]], [[-10, 5], [-10, 13], [-11.5, 28], [-13, 57]],
    [[25.9, -3.8], [25.4, 2], [21.5, 6], [16.2, 6]], [[12.7, -8.4], [11.6, -14], [13.6, -20], [16.2, -22.3]], [[-9.5, 2.5], [-8.6, -4], [-5.6, -4.6]], [[16, 10.4], [19, 17], [15, 25]],
  ];
  // Cuánta hierba crece en cada punto (0 = tierra desnuda, 1 = pasto): la usan el suelo, las matas y las láminas
  function hierbaExacta(x, y) {
    const P = V.plano, S = V.SITIO;
    let q = 0.80 + 0.16 * V.fbm(x / 11 + 4, y / 11);
    if (x < S.x0 - 25 || x > S.x1 + 25 || y < S.y0 - 25 || y > S.y1 + 30) return q;
    for (const e of P.estructuras) q *= V.paso(e.diametro * 0.45, e.diametro * 0.5 + (e.tipo === 'hogar' ? 4.6 : 2.6), Math.hypot(x - e.x, y - e.y));
    for (const cb of P.cabanas) q *= V.paso(1.0, 2.1, V.enCabana(x, y, cb, 0));
    for (const s of SENDAS) q *= 0.05 + 0.95 * V.paso(0.35, 1.7, V.distPolilinea(x, y, s).d);
    for (const [px, py, r] of [[-5.6, -4, 2.6], [-9, -6.8, 2.6], [-16, 4.6, 2.2], [4, -11, 2.4], [14, 4, 4.5]]) q *= V.paso(r * 0.4, r * 1.35, Math.hypot(x - px, y - py));
    const z = V.distPolilinea(x, y, P.zanja.eje).d, w = P.zanja.ancho / 2;
    q *= V.paso(w * 0.75, w + 0.9, z);
    return q;
  }
  // La misma función en una cuadrícula de 0,5 m para consultarla miles de veces
  const RX = -64, RY = -66, RN = 270; let rej = null;
  V.hierbaEn = function (x, y) {
    if (!rej) { rej = new Float32Array(RN * RN); for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++) rej[j * RN + i] = hierbaExacta(RX + i * 0.5, RY + j * 0.5); }
    const i = Math.round((x - RX) * 2), j = Math.round((y - RY) * 2);
    return i < 0 || j < 0 || i >= RN || j >= RN ? 0.8 + 0.16 * V.fbm(x / 11 + 4, y / 11) : rej[j * RN + i];
  };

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
        vec3 cs = mix(mix(diffuseColor.rgb, ${lin(C.tierra)}, 0.55) * cT / ${MT}, seco * cP / ${MP}, hie);
        cs *= mix(vec3(0.84, 0.83, 0.81), vec3(1.14, 1.13, 1.10), r2.g) * (0.90 + 0.2 * r1.r);
        diffuseColor.rgb = cs;
        #ifdef FINO
        relS = texture2D(tTr, uT).rgb;
        #endif`],
      ['#include <normal_fragment_maps>', !fino ? '' : 'vec2 dn = (relS.xy * 2.0 - 1.0) * 1.0 * (1.0 - 0.55 * hie); normal = normalize(normal + (viewMatrix * vec4(dn.x, 0.0, -dn.y, 0.0)).xyz);'],
    ], u));
  };

  function colorGeneral(x, y, h) {
    let c = mezcla(C.pasto, C.verde, 0.35 + 0.35 * V.fbm(x / 40 + 3, y / 40));
    // Laderas de la meseta: suelo más pobre, con más tierra y piedra a la vista
    const pend = Math.hypot(V.altura(x + 2, y) - V.altura(x - 2, y), V.altura(x, y + 2) - V.altura(x, y - 2)) / 4;
    c = mezcla(c, C.ladera, V.paso(0.08, 0.3, pend) * 0.75);
    const dr = V.distRio(x, y);
    c = mezcla(c, C.verde, 1 - V.paso(40, 140, dr));           // ribera del Tajo
    if (y < -16) {                                              // fondo de la vaguada
      const dv = Math.abs(x - V.ejeVaguada(y));
      c = mezcla(c, C.verde, (1 - V.paso(3, 14, dv)) * 0.8);
    }
    c = mezcla(c, C.orilla, 1 - V.paso(26, 34, dr));            // playa de cantos
    return c;
  }

  // Arcilla a la vista en la zanja; el resto lo decide la cantidad de hierba
  function colorSitio(x, y, h) {
    const P = V.plano, z = V.distPolilinea(x, y, P.zanja.eje);
    let c = colorGeneral(x, y, h);
    c = mezcla(c, C.tierra, 0.8 * (1 - V.hierbaEn(x, y)));
    return mezcla(c, C.arcilla, 0.8 * (1 - V.paso(P.zanja.ancho / 2 - 0.5, P.zanja.ancho / 2 + 0.2, z.d)));
  }

  V.construirTerreno = function (ctx) {
    const { scene } = ctx;
    const S = V.SITIO;
    const matTierra = V.materialSuelo(ctx);

    // Relieve lejano: toda la zona del IGN (unos 5 × 3,5 km) cada 25 m, algo hundido bajo el cercano
    const L = V.LIMITES;
    const bajoCercano = (x, y) => (x > -445 && x < 445 && y > -475 && y < 415) ? 1.2 : 0;
    const gLejos = mallaRelieve(L.x0, L.x1, L.y0, L.y1, V.PASO_LEJANO = (ctx.calidad === 'baja' ? 60 : 40), V.altura, colorGeneral, bajoCercano);
    const lejos = new THREE.Mesh(gLejos, matTierra);
    lejos.receiveShadow = true;
    lejos.name = 'relieve-lejano'; lejos.renderOrder = 1;   // al final: lo tapado por cabañas y plantas no se calcula
    scene.add(V.marcar(lejos, N.DED, 'Relieve deducido de la cartografía del IGN'));

    // Relieve cercano: 900 × 900 m alrededor del poblado
    const segGeneral = ctx.calidad === 'baja' ? 8 : 6.5;
    const dentroSitio = (x, y) => (x > S.x0 + 0.5 && x < S.x1 - 0.5 && y > S.y0 + 0.5 && y < S.y1 - 0.5) ? 2.0 : 0;
    const gGeneral = mallaRelieve(-450, 450, -480, 420, segGeneral, V.altura, colorGeneral, dentroSitio);
    const general = new THREE.Mesh(gGeneral, matTierra);
    general.receiveShadow = true;
    general.name = 'relieve-general'; general.renderOrder = 1;   // al final: lo tapado por cabañas y plantas no se calcula
    scene.add(V.marcar(general, N.DED, 'Relieve deducido de la cartografía del IGN'));

    // Sector excavado con detalle (0,5 m): zanja y suelos rebajados
    const gSitio = mallaRelieve(S.x0, S.x1, S.y0, S.y1, ctx.calidad === 'baja' ? 0.8 : 0.6, V.alturaSitio, colorSitio);  // malla de 0,6 m (0,8 m en calidad baja)
    const sitio = new THREE.Mesh(gSitio, matTierra);
    sitio.receiveShadow = true;
    sitio.name = 'relieve-sitio'; sitio.renderOrder = 1;   // al final: lo tapado por cabañas y plantas no se calcula
    scene.add(V.marcar(sitio, N.DOC, 'Terraza arcillosa y zanja (planta documentada)'));
    ctx.suelo = [general, sitio];

    // Agua del Tajo: solo en las celdas del cauce del MTN50 1.ª edición, al nivel del río antiguo
    const pasoA = 12.5, pa = [], ia = [];
    for (let y = L.y0; y < L.y1; y += pasoA) for (let x = L.x0; x < L.x1; x += pasoA) {
      if (V.distRio(x + pasoA / 2, y + pasoA / 2) > 14) continue;
      const k = pa.length / 3;
      pa.push(x, V.NIVEL_AGUA, -y, x + pasoA, V.NIVEL_AGUA, -y, x, V.NIVEL_AGUA, -(y + pasoA), x + pasoA, V.NIVEL_AGUA, -(y + pasoA));
      ia.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    const gAgua = new THREE.BufferGeometry();
    gAgua.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3));
    gAgua.setIndex(ia); gAgua.computeVertexNormals();
    const agua = new THREE.Mesh(gAgua, new THREE.MeshPhongMaterial({ color: 0x4f6f78, shininess: 90, specular: 0x8899a0 }));
    agua.name = 'rio-tajo';
    scene.add(V.marcar(agua, N.DED, 'Tajo antes del embalse (cauce del MTN50; nivel aproximado)'));

    construirCampos(ctx);
    construirHorizonte(ctx);
  };

  // --- Campos de cultivo (trigo documentado; cebada y leguminosas deducidas; situación hipotética) ---
  function parcela(ctx, cx, cy, ancho, largo, giro, cultivo, nivel, etiqueta) {
    // Tierra de labor que se adapta al relieve; las plantas van encima, una a una (ver hierba.js)
    const nx = Math.max(2, Math.round(ancho / 2)), ny = Math.max(2, Math.round(largo / 2));
    const g = new THREE.PlaneGeometry(ancho, largo, nx, ny), pa = g.attributes.position, n = pa.count;
    const col = new Float32Array(n * 3), hi = new Float32Array(n), ca = Math.cos(giro), sa = Math.sin(giro);
    for (let i = 0; i < n; i++) {
      const lx = pa.getX(i), ly = pa.getY(i), x = cx + lx * ca - ly * sa, y = cy + lx * sa + ly * ca;
      const borde = Math.abs(lx) > ancho / 2 - 0.1 || Math.abs(ly) > largo / 2 - 0.1;
      pa.setXYZ(i, x + (borde ? V.fbm(x / 3, y / 3) * 0.9 : 0), V.altura(x, y) + (borde ? -0.05 : 0.05), -(y + (borde ? V.fbm(y / 3, x / 3) * 0.9 : 0)));
      const c = mezcla(C.rastrojo, C.tierra, 0.35 + 0.35 * V.fbm(x / 4, y / 4));
      tmp.setRGB(c[0], c[1], c[2]).convertSRGBToLinear().toArray(col, i * 3); hi[i] = borde ? 0.75 : 0.30 + 0.25 * V.fbm(x / 5, y / 5 + 8);
    }
    g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('hierba', new THREE.BufferAttribute(hi, 1));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, V.materialSuelo(ctx));
    m.receiveShadow = true;
    ctx.scene.add(V.marcar(m, nivel, etiqueta));
    ctx.campos.push({ cx, cy, ancho, largo, giro, cultivo, nivel, tipo: etiqueta });
  }

  function construirCampos(ctx) {
    ctx.campos = [];
    // Al norte y al este del poblado, fuera del sector excavado
    parcela(ctx, -10, 70, 46, 28, 0.08, 'trigo', N.DOC, 'Campo de trigo');
    parcela(ctx, 40, 66, 30, 34, -0.05, 'trigo', N.DOC, 'Campo de trigo');
    parcela(ctx, 58, 18, 26, 40, 0.12, 'cebada', N.DED, 'Campo de cebada');
    parcela(ctx, -46, 62, 26, 22, 0.2, 'legumbre', N.DED, 'Parcela de leguminosas');
    parcela(ctx, 62, -22, 22, 28, 0.04, 'legumbre', N.DED, 'Parcela de leguminosas');
    parcela(ctx, 20, 108, 50, 26, -0.1, 'cebada', N.DED, 'Campo de cebada');
  }

  // --- Horizonte: sierras lejanas (geografía documentada) y dolmen (hipótesis de visibilidad) ---
  function construirHorizonte(ctx) {
    const { scene } = ctx;
    // Anillo de sierras a 5 km. Alturas aparentes: Gredos al norte (~2.000 m a ~40 km),
    // Villuercas y Montes de Toledo al sur, más bajos. Perfil dibujado (herramientas/modelos/tex_campo.js).
    const R = 5200, t = V.textura('assets/texturas/sierras.webp', { color: true, medio: '' });
    const cil = new THREE.CylinderGeometry(R, R, 1350, 96, 1, true);
    const sierras = new THREE.Mesh(cil, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide, toneMapped: false }));
    sierras.position.y = V.NIVEL_LLANO + 1350 * (0.5 - 0.125); sierras.renderOrder = -5; sierras.frustumCulled = false;
    sierras.name = 'sierras';
    scene.add(V.marcar(sierras, N.DOC, 'Sierras del horizonte (Gredos al norte)'));
    ctx.sierras = sierras;

    // Llanura intermedia entre el relieve modelado y las sierras
    // Llanura con un hueco donde está el relieve del IGN (que se funde con este nivel en sus bordes)
    const L = V.LIMITES, m = 40;   // el relieve del IGN ya ha subido al nivel de la llanura a 40 m del borde
    const forma = new THREE.Shape(); forma.absarc(0, 0, R, 0, Math.PI * 2, false);
    const hueco = new THREE.Path();
    hueco.moveTo(L.x0 + m, L.y0 + m); hueco.lineTo(L.x1 - m, L.y0 + m); hueco.lineTo(L.x1 - m, L.y1 - m); hueco.lineTo(L.x0 + m, L.y1 - m); hueco.lineTo(L.x0 + m, L.y0 + m);
    forma.holes.push(hueco);
    const anillo = new THREE.ShapeGeometry(forma, 48);
    anillo.rotateX(-Math.PI / 2);                     // x este, y norte -> X, -Z
    anillo.translate(0, V.NIVEL_LLANO - 0.4, 0);
    const llano = new THREE.Mesh(anillo, new THREE.MeshLambertMaterial({ color: 0x8f8559 }));
    llano.name = 'llanura-lejana';
    scene.add(V.marcar(llano, N.HIP, 'Llanura del Campo Arañuelo (esquemática)'));

  }
})(window.VALDE);
