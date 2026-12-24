// La piedra: granito (losas, bolos y bloques), cascajo del túmulo y penumbra del interior.
// Las losas son volúmenes irregulares con los cantos comidos; la textura se proyecta por los tres ejes,
// de modo que no hay costuras. Con «Ver por dentro» el corte enseña la piedra maciza.
(function (V) {
  'use strict';
  const T = 'assets/texturas/';
  // Valores comunes a todos los materiales del dolmen
  const U = V.unif = {
    uEje: { value: new THREE.Vector2() },            // dirección del acceso
    uTecho: { value: new THREE.Vector2(0, 0) },      // penumbra de la cámara y del corredor (0 = a cielo abierto)
    uPl: { value: new THREE.Vector4(0, 0, 0, 0) },   // plano del corte
    uCor: { value: 0 },                              // luz de apoyo mientras se ve el corte
    uLiq: { value: 0.35 },                           // líquenes
  };
  { const d = V.dir(V.datos.rumboAcceso); U.uEje.value.set(d.x, d.y); }
  const materiales = [];
  // Activa o quita el corte en todos los materiales registrados
  V.cortarMateriales = function (plano) {
    planoActual = plano;
    if (plano) U.uPl.value.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
    materiales.forEach(m => {
      m.clippingPlanes = plano ? [plano] : null; m.clipShadows = !!plano;
      m.side = plano || m.userData.doble ? THREE.DoubleSide : THREE.FrontSide;
      m.defines = m.defines || {}; if (plano) m.defines.CORTE = 1; else delete m.defines.CORTE;
      m.needsUpdate = true;
    });
  };
  let planoActual = null;
  V.registrarCorte = m => { materiales.push(m); m.userData.doble = m.userData.doble || m.side === THREE.DoubleSide; if (planoActual) V.cortarMateriales(planoActual); return m; };
  V.seCorta = m => materiales.includes(m);

  // Penumbra: bajo la cubierta solo llega la luz que entra por el corredor
  const CO = V.datos.corredor, f3 = v => v.toFixed(3);
  const OCC = `
    uniform vec2 uEje, uTecho;
    float penumbra(vec3 w) {
    #ifdef SIN_PENUMBRA
      return 1.0;
    #endif
      vec2 q = vec2(w.x, -w.z); float rr = length(q), s = dot(q, uEje), t = abs(q.y * uEje.x - q.x * uEje.y), a = 1.0;
      if (rr < 2.42 && w.y < 2.75) a = mix(0.70 + 0.30 * smoothstep(0.0, 1.7, w.y), 0.17 + 0.15 * smoothstep(-2.0, 2.0, s) * smoothstep(2.6, 0.4, w.y), uTecho.x);
      else if (s > 1.6 && s < 5.5 && t < 0.72 && w.y < ${f3(CO.altoInicio + 0.07)} + ${f3(CO.altoFin - CO.altoInicio)} * clamp((s - ${f3(CO.desde)}) / ${f3(CO.hasta - CO.desde)}, 0.0, 1.0)) a = mix(0.74, 0.17 + 0.66 * pow(smoothstep(1.9, 5.5, s), 2.0), uTecho.y);
      return a;
    }`;
  V.conSombraInterior = function (m, sinCorte) {
    if (!sinCorte) V.registrarCorte(m); else m.defines = Object.assign(m.defines || {}, { SIN_PENUMBRA: 1 });
    return V.parchear(m, 'penumbra', [
      ['#include <common>', '#include <common>\nvarying vec3 vMw;'],
      ['#include <project_vertex>', `#include <project_vertex>
        { vec4 pw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pw = instanceMatrix * pw;
        #endif
        vMw = (modelMatrix * pw).xyz; }`],
    ], [
      ['#include <common>', '#include <common>\nvarying vec3 vMw; uniform float uCor;' + OCC],
      // sin mapa de sombras (calidad básica) el sol tampoco debe entrar bajo techo
      ['#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, geometry, directLight );', 'getDirectionalLightInfo( directionalLight, geometry, directLight );\n#ifndef USE_SHADOWMAP\n directLight.color *= smoothstep(0.55, 0.95, penumbra(vMw));\n#endif')],
      ['#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= penumbra(vMw);\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uCor * (0.45 + 0.55 * clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0));'],
    ], { uEje: U.uEje, uTecho: U.uTecho, uCor: U.uCor });
  };

  const VERT = [
    ['#include <common>', '#include <common>\nvarying vec3 vPl, vNl; varying mat3 vLv;\n#ifdef GRABADO\nuniform vec2 uTam; varying vec2 vGr;\n#endif'],
    ['#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb *= vColor.rgb;'],
    ['#include <begin_vertex>', `#include <begin_vertex>
      vNl = objectNormal;
      #ifdef USE_INSTANCING
        vec3 es = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vPl = position * es + instanceMatrix[3].xyz * 1.37;
        vLv = normalMatrix * mat3(instanceMatrix[0].xyz / es.x, instanceMatrix[1].xyz / es.y, instanceMatrix[2].xyz / es.z);
      #else
        vPl = position + modelMatrix[3].xyz * 1.37; vLv = normalMatrix;
      #endif
      #ifdef GRABADO
        vGr = vec2(position.x / uTam.x + 0.5, position.y / uTam.y);
      #endif`],
  ];
  const COLOR = `#include <color_fragment>
    vec3 pg = vPl, ng = normalize(vNl), relG = vec3(0.0); float hondo = 0.0, tapon = 0.0; vec3 nTap = vec3(0.0);
    #ifdef CORTE
      if (!gl_FrontFacing) {   // interior de la piedra cortada: se pinta en el plano del corte
        vec3 rd = vMw - cameraPosition; float k = -(dot(uPl.xyz, cameraPosition) + uPl.w) / dot(uPl.xyz, rd);
        if (k > 0.0 && k < 1.0) { vec3 pc = cameraPosition + rd * k; tapon = 1.0; nTap = -uPl.xyz; pg = vec3(dot(vec2(pc.x, -pc.z), uEje), pc.y, 0.0); ng = vec3(0.0, 0.0, 1.0); }
      }
    #endif
    vec3 wg = pow(abs(ng), vec3(4.0)); wg /= wg.x + wg.y + wg.z; const float EG = 0.66;
    #ifdef FINO
      vec3 cg = texture2D(tG, pg.zy * EG).rgb * wg.x + texture2D(tG, pg.xz * EG + 0.37).rgb * wg.y + texture2D(tG, pg.xy * EG + 0.71).rgb * wg.z;
      vec3 nx = texture2D(tGr, pg.zy * EG).rgb, ny = texture2D(tGr, pg.xz * EG + 0.37).rgb, nz = texture2D(tGr, pg.xy * EG + 0.71).rgb;
      relG = vec3(0.0, nx.g - 0.5, nx.r - 0.5) * wg.x + vec3(ny.r - 0.5, 0.0, 0.5 - ny.g) * wg.y + vec3(nz.r - 0.5, nz.g - 0.5, 0.0) * wg.z;
    #else
      vec3 dx = dFdx(pg), dy = dFdy(pg); vec2 ug, ua, ub;
      if (wg.x > wg.y && wg.x > wg.z) { ug = pg.zy; ua = dx.zy; ub = dy.zy; } else if (wg.y > wg.z) { ug = pg.xz; ua = dx.xz; ub = dy.xz; } else { ug = pg.xy; ua = dx.xy; ub = dy.xy; }
      #ifdef GRADIENTES
        vec3 cg = texture2DGradEXT(tG, ug * EG, ua * EG, ub * EG).rgb;
      #else
        vec3 cg = texture2D(tG, ug * EG).rgb;
      #endif
    #endif
    vec3 m1 = texture2D(tRu, pg.xy * 0.41 + pg.zz * 0.29).rgb, m2 = texture2D(tRu, pg.zy * 0.113 + pg.xx * 0.09 + 0.4).rgb;
    cg *= 0.80 + 0.42 * m1.g; cg *= mix(vec3(1.0), vec3(1.10, 0.97, 0.80), smoothstep(0.52, 0.8, m2.b) * 0.6);   // óxido suave
    float cie = smoothstep(-0.2, 0.7, normalize(vLvW * ng).y) * (1.0 - tapon);                                      // cara que mira al cielo
    float lq = smoothstep(0.60 - 0.30 * uLiq, 0.74, m1.r * 0.7 + m2.g * 0.45 - 0.08 + 0.12 * cie) * uLiq * (1.0 - tapon) * penumbra(vMw);
    cg = mix(cg, vec3(0.30, 0.30, 0.235) * (0.6 + 1.1 * cg.g / 0.35), lq * 0.75);
    cg = mix(cg, vec3(0.50, 0.40, 0.17), lq * smoothstep(0.62, 0.72, m1.b) * 0.5);
    cg = mix(cg, vec3(0.25, 0.175, 0.105) * (0.7 + 0.8 * cg.g / 0.35), (1.0 - tapon) * uTie * smoothstep(0.30, 0.0, vMw.y + (m1.g - 0.5) * 0.25));   // tierra en la base
    #ifdef GRABADO
      if (tapon < 0.5 && ng.z > 0.35) {
        vec2 pxg = vec2(1.0) / uPix; hondo = texture2D(tS, vGr).r;
        float gx = texture2D(tS, vGr + vec2(pxg.x, 0.0)).r - texture2D(tS, vGr - vec2(pxg.x, 0.0)).r, gy = texture2D(tS, vGr + vec2(0.0, pxg.y)).r - texture2D(tS, vGr - vec2(0.0, pxg.y)).r;
        relG += vec3(gx, gy, 0.0) * uHon * 1.5; cg = mix(cg, cg * vec3(0.30, 0.28, 0.26), hondo * uHon);
        cg = mix(cg, vec3(0.44, 0.045, 0.012), hondo * uRes);
      }
    #endif
    diffuseColor.rgb *= cg * uTinte;`;
  const FRAG = fino => [
    ['#include <common>', `#include <common>
      uniform sampler2D tG, tGr, tRu; uniform vec3 uTinte; uniform float uLiq, uTie; uniform vec4 uPl;
      varying vec3 vPl, vNl; varying mat3 vLv;
      #define vLvW (mat3(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) * vLv)
      #ifdef GRABADO
        uniform sampler2D tS; uniform vec2 uPix; uniform float uHon, uRes; varying vec2 vGr;
      #endif`],
    ['#include <color_fragment>', COLOR],
    ['#include <normal_fragment_maps>', (fino ? 'normal = normalize(normal + vLv * relG * 1.5);' : '#ifdef GRABADO\n normal = normalize(normal + vLv * relG * 1.5);\n#endif') + '\n if (tapon > 0.5) normal = normalize((viewMatrix * vec4(nTap, 0.0)).xyz);\n geometryNormal = normal;'],
  ];
  // op: tinte, tierra (0-1), surcos (textura), tam [ancho, alto]
  V.matGranito = function (op) {
    op = op || {};
    const fino = V.ctx.calidad !== 'baja', m = fino ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
    m.defines = Object.assign(m.defines || {}, fino ? { FINO: 1 } : {}, V.ctx.renderer.capabilities.isWebGL2 ? { GRADIENTES: 1 } : {}, op.surcos ? { GRABADO: 1 } : {});
    V.conSombraInterior(m, op.sinCorte);
    const u = { tG: { value: V.textura(T + 'granito.webp', { color: true, medio: 'rgb(163,157,146)' }) }, tGr: { value: V.textura(T + 'granito-r.webp', { medio: 'rgb(128,128,128)' }) }, tRu: { value: V.textura(T + 'ruido.webp') }, uTinte: { value: new THREE.Color(1, 1, 1) }, uTie: { value: op.tierra === undefined ? 0.6 : op.tierra }, uPl: U.uPl, uLiq: op.liquen === undefined ? U.uLiq : { value: op.liquen } };
    if (op.tinte) u.uTinte.value.setRGB(op.tinte[0], op.tinte[1], op.tinte[2]);
    if (op.surcos) { const im = op.surcos.image; Object.assign(u, { tS: { value: op.surcos }, uPix: { value: new THREE.Vector2(im.width, im.height) }, uTam: { value: new THREE.Vector2(op.tam[0], op.tam[1]) }, uHon: { value: 0.8 }, uRes: { value: 0 } }); m.userData.surcos = u; }
    return V.parchear(m, 'granito', VERT, FRAG(fino), u);
  };

  // Cascajo del túmulo: piedras menudas entre tierra gris y anaranjada. Usa el atributo uv en metros.
  // Con 'ejes', la textura se proyecta también de lado: en el talud del túmulo no se estira.
  V.matCascajo = function (tierra, op) {
    op = op || {};
    const fino = V.ctx.calidad !== 'baja', m = fino ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
    m.defines = Object.assign(m.defines || {}, { USE_UV: 1 }, op.ejes && fino ? { EJES: 1 } : {}); V.conSombraInterior(m, op.sinCorte);
    return V.parchear(m, 'cascajo' + fino, null, [
      ['#include <common>', '#include <common>\nuniform sampler2D tC, tCr, tRu, tT; uniform float uTi; vec3 relC, relE;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec2 uc = vUv / 1.75; vec3 r1 = texture2D(tRu, vUv / 5.3).rgb, r2 = texture2D(tRu, vUv / 23.0 + 0.3).rgb, cc = texture2D(tC, uc).rgb; relC = texture2D(tCr, uc).rgb;
        #ifdef EJES
          vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))), we = pow(abs(nw), vec3(5.0)); we.y *= 3.0; we /= we.x + we.y + we.z;
          vec3 rx = texture2D(tCr, vMw.zy / 1.75).rgb, rz = texture2D(tCr, vMw.xy / 1.75 + 0.5).rgb;
          relE = vec3(relC.r - 0.5, 0.0, 0.5 - relC.g) * we.y + vec3(0.0, rx.g - 0.5, rx.r - 0.5) * we.x + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * we.z;
          cc = cc * we.y + texture2D(tC, vMw.zy / 1.75).rgb * we.x + texture2D(tC, vMw.xy / 1.75 + 0.5).rgb * we.z; relC.b = relC.b * we.y + rx.b * we.x + rz.b * we.z;
        #endif
        vec3 ti = texture2D(tT, vUv / 2.1).rgb / vec3(0.21, 0.143, 0.074) * mix(vec3(0.150, 0.128, 0.104), vec3(0.27, 0.158, 0.085), smoothstep(0.40, 0.66, r2.r * 0.6 + r1.b * 0.4));
        cc = mix(cc, texture2D(tC, uc * 0.31 + 0.4).rgb, smoothstep(14.0, 50.0, vViewPosition.z) * 0.6);
        float kt = smoothstep(0.30, 0.75, (1.0 - relC.b) * 0.9 + (r1.g - 0.5) * 1.1 + uTi);
        relC.rg = mix(relC.rg, vec2(0.5), kt); relE *= 1.0 - kt;
        diffuseColor.rgb *= mix(cc * (0.82 + 0.4 * r1.r) * (0.55 + 0.45 * relC.b), ti, kt);`],
      ['#include <normal_fragment_maps>', !fino ? '' : op.ejes ? 'normal = normalize(normal + (viewMatrix * vec4(relE, 0.0)).xyz * 1.8);' : `{ vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition); vec2 da = dFdx(vUv), db = dFdy(vUv); vec3 q1 = cross(b, normal), q0 = cross(normal, a), tt = q1 * da.x + q0 * db.x, bb = q1 * da.y + q0 * db.y; float im = inversesqrt(max(max(dot(tt, tt), dot(bb, bb)), 1e-20)); vec2 rl = (relC.rg * 2.0 - 1.0) * 0.9; normal = normalize(normal + (tt * rl.x + bb * rl.y) * im * faceDirection); }`],
    ], { tC: { value: V.textura(T + 'cascajo.webp', { color: true, medio: 'rgb(118,109,95)' }) }, tCr: { value: V.textura(T + 'cascajo-r.webp', { medio: 'rgb(128,128,200)' }) }, tRu: { value: V.textura(T + 'ruido.webp') }, tT: { value: V.textura(T + 'tierra.webp', { color: true, medio: 'rgb(127,105,76)' }) }, uTi: { value: tierra || 0 } });
  };
  // Tierra apisonada de un color (suelo de uso, ceniza): uv en metros
  V.matTierra = function (rgb, clave) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.defines = { USE_UV: 1 }; V.conSombraInterior(m);
    const c = rgb.map(v => v.toFixed(3)).join(',');
    return V.parchear(m, 'tierra' + clave, null, [
      ['#include <common>', '#include <common>\nuniform sampler2D tRu, tT;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec3 r1 = texture2D(tRu, vUv / 1.3).rgb, ct = texture2D(tT, vUv / 1.5).rgb / vec3(0.21, 0.143, 0.074);
        diffuseColor.rgb *= mix(vec3(1.0), ct, 0.55) * vec3(${c}) * (0.72 + 0.55 * r1.g);${clave === 'ceniza' ? ' float cb = texture2D(tRu, vUv * 4.7).b * 0.5 + texture2D(tRu, vUv * 11.0).g * 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.010, 0.009, 0.008), smoothstep(0.50, 0.66, cb) * 0.85); if (r1.r + (vColor.r - 1.0) * 3.0 < 0.30) discard;' : ''}`],
    ], { tRu: { value: V.textura(T + 'ruido.webp') }, tT: { value: V.textura(T + 'tierra.webp', { color: true, medio: 'rgb(127,105,76)' }) } });
  };

  const sx = new THREE.SimplexNoise({ random: V.semilla(9) }), n3 = (x, y, z) => sx.noise3d(x, y, z);
  // Losa irregular de granito: ancho en X, alto en Y (base en y = 0) y grueso en Z; la cara +Z es la que se trabaja.
  // op.oval: contorno ovalado; op.punta: cuánto varía el borde superior
  V.losa = function (ancho, alto, grueso, semilla, estrechar, op) {
    op = op || {};
    const paso = V.ctx.calidad === 'baja' ? 0.17 : 0.085, lim = (v, a, b) => Math.max(a, Math.min(b, Math.round(v / paso)));
    const nx = lim(ancho, 4, 26), ny = lim(alto, 4, 28), nz = V.ctx.calidad === 'baja' ? 2 : lim(grueso, 3, 6);
    const P = [], I = [], idx = new Map(), est = estrechar === undefined ? 0.16 : estrechar, s = semilla * 1.713;
    const vert = (i, j, k) => {
      const c = i * 10000 + j * 100 + k; let v = idx.get(c); if (v !== undefined) return v;
      const u = i / nx * 2 - 1, w = j / ny * 2 - 1, d = k / nz * 2 - 1, m = Math.max(Math.abs(u), Math.abs(w)), e = op.oval ? 2.2 : 5.5;
      const q = m ? m / Math.pow(Math.pow(Math.abs(u), e) + Math.pow(Math.abs(w), e), 1 / e) : 1;          // esquinas comidas
      let x = u * q, y = w * q, z = d;
      const borde = V.paso(0.70, 1, m);
      x *= 1 - 0.055 * d * d * borde; y *= 1 - 0.045 * d * d * borde; z *= 1 - 0.30 * borde * Math.abs(d);   // cantos romos
      x *= 1 - est * Math.max(0, y);
      x *= ancho / 2; y *= alto / 2; z *= grueso / 2 * (1 + 0.16 * n3(x * 1.1 + s, y * 1.1, 3.3));
      if (y > 0 && !op.oval) y += (op.punta === undefined ? 0.075 : op.punta) * n3(x * 2.1 + s, 7.7, s) * Math.min(1, alto) * (y / (alto / 2)) ** 2;
      const a = 0.034 * Math.min(1, Math.min(ancho, alto)), b = 0.011, c2 = d > 0.9 ? 0.45 : 1;              // la cara trabajada, más llana
      x += a * n3(x * 1.9 + s, y * 1.9, z * 2.4) + b * n3(x * 7 + s, y * 7, z * 7);
      y += a * n3(x * 1.9, y * 1.9 + s + 9, z * 2.4) + b * n3(x * 7, y * 7 + s, z * 7 + 4);
      z += (0.026 * n3(x * 2.3 + s, y * 2.3 + 5, 1.7 + d) + 0.010 * n3(x * 6.5 + s, y * 6.5, 8 + d)) * c2;
      v = P.length / 3; P.push(x, y + alto / 2, z); idx.set(c, v); return v;
    };
    const cara = (na, nb, f, inv) => { for (let a = 0; a < na; a++) for (let b = 0; b < nb; b++) { const A = f(a, b), B = f(a + 1, b), C = f(a + 1, b + 1), D = f(a, b + 1); inv ? I.push(A, C, B, A, D, C) : I.push(A, B, C, A, C, D); } };
    cara(nx, ny, (a, b) => vert(a, b, nz)); cara(nx, ny, (a, b) => vert(a, b, 0), true);
    cara(ny, nz, (a, b) => vert(nx, a, b)); cara(ny, nz, (a, b) => vert(0, a, b), true);
    cara(nz, nx, (a, b) => vert(b, ny, a)); cara(nz, nx, (a, b) => vert(b, 0, a), true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    // cantos algo más claros (roce) y huecos más oscuros: curvatura aproximada
    const n = g.attributes.normal, C = new Float32Array(P.length).fill(1);
    for (let i = 0; i < P.length; i += 3) { const k = 0.93 + 0.09 * n3(P[i] * 3 + s, P[i + 1] * 3, P[i + 2] * 3 + n.array[i]); C[i] = C[i + 1] = C[i + 2] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    return g;
  };
  // Laja tendida: ancho en X, largo en Z, base en y = 0
  V.laja = function (ancho, grosor, largo, semilla) {
    const g = V.losa(ancho, largo, grosor, semilla, 0.06, { punta: 0.05 });
    g.translate(0, -largo / 2, 0); g.rotateX(-Math.PI / 2); g.translate(0, grosor / 2, 0);
    return g;
  };

  // Montón de piedras sueltas (bloque0…4 o bolo0…3): detalladas junto a la cámara, sencillas a lo lejos.
  // lista: { p:[x, y, z], e:[giros], s:[escalas], c: Color }
  const o3 = new THREE.Object3D(), BL = new THREE.Color(1, 1, 1);
  V.piedras = function (ctx, base, variantes, mat, radio) {
    const g = new THREE.Group(), baja = ctx.calidad === 'baja', nv = [];
    g.userData.fijar = function (lista) {
      nv.forEach(m => { g.remove(m); m.dispose(); }); nv.length = 0;
      const porV = Array.from({ length: variantes }, () => []);
      lista.forEach((l, i) => { o3.position.fromArray(l.p); o3.rotation.set(l.e[0], l.e[1], l.e[2]); o3.scale.fromArray(l.s); o3.updateMatrix(); porV[i % variantes].push({ m: o3.matrix.toArray(), c: l.c || BL, x: l.p[0], y: l.p[1], z: l.p[2] }); });
      porV.forEach((l, i) => {
        if (!l.length) return;
        for (const suf of baja ? ['b'] : ['', 'b']) {
          const geo = V.modelos.geo[base + i + suf + '.granito']; if (!geo) return;
          const m = new THREE.InstancedMesh(geo, mat, l.length);
          m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); m.userData.col = m.instanceColor;
          m.frustumCulled = false; m.castShadow = !baja; m.receiveShadow = true; m.userData.l = l; m.userData.cerca = suf === ''; g.add(m); nv.push(m);
        }
      });
      ux = 1e9;
      if (ctx.evidenciaActiva && ctx.repintarEvidencia) ctx.repintarEvidencia();
    };
    let ux = 1e9, uy = 0, uz = 0;
    ctx.antesDeDibujar.push(() => {
      if (!g.visible || !nv.length) return; const c = ctx.camera.position; if ((c.x - ux) ** 2 + (c.y - uy) ** 2 + (c.z - uz) ** 2 < 4) return; ux = c.x; uy = c.y; uz = c.z;
      for (const m of nv) {
        let n = 0; const M = m.instanceMatrix.array, C = m.userData.col.array;
        for (const q of m.userData.l) { if (!baja && (Math.hypot(q.x - ux, q.y - uy, q.z - uz) < radio) !== m.userData.cerca) continue; M.set(q.m, n * 16); q.c.toArray(C, n * 3); n++; }
        m.count = n; m.instanceMatrix.needsUpdate = m.userData.col.needsUpdate = true;
      }
    });
    return g;
  };
})(window.MOINA);
