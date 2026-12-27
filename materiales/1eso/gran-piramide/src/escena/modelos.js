// Carga de los modelos propios (personas y objetos): un binario ligero que preparan los
// guiones de herramientas/ (cabecera JSON + posiciones, normales, UV, color y pesos compactos).
(function (V) {
  'use strict';
  V.leerModelos = function (buf) {
    const U8 = new Uint8Array(buf), n = new DataView(buf).getUint32(0, true), base = 4 + n;
    const H = JSON.parse(new TextDecoder().decode(U8.subarray(4, base)));
    // Canales seguidos, en diferencias y con los bytes separados
    function canales(pos, N, can, bytes, Tipo) {
      const sal = new Tipo(N * can), tot = N * can, o = base + pos, tope = bytes === 4 ? 0 : 2 ** (8 * bytes);
      for (let c = 0; c < can; c++) {
        let v = 0;
        for (let i = 0; i < N; i++) {
          const k = o + c * N + i;
          v += U8[k]; if (bytes > 1) v += U8[k + tot] * 256; if (bytes > 2) v += U8[k + 2 * tot] * 65536;
          if (v >= tope) v -= tope;
          sal[i * can + c] = v;
        }
      }
      return sal;
    }
    const sal = { extra: H.extra, geo: {} };
    Object.keys(H.mallas).forEach(k => {
      const e = H.mallas[k], N = e.nv, g = new THREE.BufferGeometry();
      const pos = new Float32Array(N * 3), q = canales(e.p, N, 3, 2, Int16Array), f = e.s / 8191;
      for (let i = 0; i < N * 3; i++) pos[i] = q[i] * f + e.c[i % 3];
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const nor = new Float32Array(N * 3), a = canales(e.n, N, 3, 1, Int8Array);
      for (let i = 0; i < N * 3; i++) nor[i] = a[i] / 127;
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.BufferAttribute(canales(e.col, N, e.cc, 1, Uint8Array), e.cc, true));
      if (e.u !== undefined) {
        const uv = new Float32Array(N * 2), u = canales(e.u, N, 2, 2, Uint16Array);
        for (let i = 0; i < N * 2; i++) uv[i] = u[i] / 16383 * e.us + e.u0[i & 1];
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      }
      if (e.si !== undefined) {
        g.setAttribute('skinIndex', new THREE.BufferAttribute(canales(e.si, N, 4, 1, Uint8Array), 4));
        g.setAttribute('skinWeight', new THREE.BufferAttribute(canales(e.sw, N, 4, 1, Uint8Array), 4, true));
      }
      g.setIndex(new THREE.BufferAttribute(canales(e.i, e.ni / 3, 3, 3, N > 65535 ? Uint32Array : Uint16Array), 1));
      sal.geo[k] = g;
    });
    return sal;
  };
  // Los archivos van comprimidos; los navegadores antiguos sin DecompressionStream usan fflate
  const descomprimir = V.descomprimir = function (r) {
    if (window.DecompressionStream) return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    return Promise.all([r.arrayBuffer(), new Promise((bien, mal) => {
      if (window.fflate) return bien();
      const s = document.createElement('script'); s.src = 'src/vendor/fflate.min.js'; s.onload = bien; s.onerror = mal; document.head.appendChild(s);
    })]).then(([b]) => { const u = fflate.gunzipSync(new Uint8Array(b)); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); });
  };

  // Lo que sigue cargando (las capturas y la capa de evidencia esperan a que llegue a cero)
  let pendientes = 0;
  V.pendientes = () => pendientes;
  V.esperar = function (p) { pendientes++; const fin = () => { pendientes--; }; p.then(fin, fin); return p; };
  V.cargarModelos = ruta => V.esperar(fetch(ruta).then(r => { if (!r.ok) throw new Error(ruta + ': ' + r.status); return descomprimir(r); }).then(V.leerModelos));

  const cacheTex = {};
  V.textura = function (ruta, op) {
    if (cacheTex[ruta]) return cacheTex[ruta];
    op = op || {};
    // mientras llega (o si falla) se usa un píxel del tono medio; las láminas recortadas, uno transparente
    const px = document.createElement('canvas'); px.width = px.height = 1; const g = px.getContext('2d'); g.fillStyle = op.medio || 'rgb(128,128,128)'; if (op.medio !== '') g.fillRect(0, 0, 1, 1);
    const t = cacheTex[ruta] = new THREE.Texture(px); t.needsUpdate = true;
    if (op.color) t.encoding = THREE.sRGBEncoding;
    if (op.repite !== false) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = /ruido|grano/.test(ruta) ? 1 : V.anisotropia || 4;
    V.esperar(new Promise((bien, mal) => {
      const im = new Image();
      im.onload = () => { t.dispose(); t.image = im; t.lista = true; t.needsUpdate = true; if (V.alCargarTextura) V.alCargarTextura(); bien(); };
      im.onerror = mal; im.src = ruta;
    })).catch(() => console.warn('No se ha podido cargar', ruta));
    return t;
  };

  // El color de los modelos se guarda como raíz cuadrada (más precisión en los tonos oscuros)
  const COLOR2 = ['#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb *= vColor.rgb;'];
  V.parchear = function (mat, clave, vert, frag, unif) {
    const previo = mat.onBeforeCompile;
    mat.onBeforeCompile = (s, r) => {
      if (previo) previo(s, r);
      if (unif) Object.assign(s.uniforms, unif);
      (vert || []).forEach(([a, b]) => { s.vertexShader = s.vertexShader.replace(a, b); });
      (frag || []).forEach(([a, b]) => { s.fragmentShader = s.fragmentShader.replace(a, b); });
    };
    const antes = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.customProgramCacheKey = () => antes + '|' + clave;
    return mat;
  };
  const mats = {};
  V.matModelo = function (nombre) {
    if (mats[nombre]) return mats[nombre];
    const tipo = nombre;
    let m;
    const T = 'assets/texturas/';
    if (tipo === 'piel') {
      m = new THREE.MeshStandardMaterial({ map: V.textura(T + 'piel.webp', { color: true, medio: 'rgb(200,160,135)' }), normalMap: V.textura(T + 'piel-n.webp', { medio: 'rgb(128,128,255)' }), roughness: 0.6, vertexColors: true });
      m.normalScale.set(0.55, 0.55);
      // El ojo ocupa un recuadro propio de la textura: es húmedo y brilla
      V.parchear(m, 'piel', [COLOR2], [['#include <color_fragment>', '#include <color_fragment>\n  float ls = dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11)), sa = 1.0 - min(diffuseColor.b, diffuseColor.g) / max(diffuseColor.r, 0.001); diffuseColor.rgb = mix(diffuseColor.rgb, ls * vec3(1.42, 0.96, 0.66), 0.55 * smoothstep(0.35, 0.7, sa)) * 1.12;'], ['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  if (abs(vUv.x - OJOX) < 0.05 && abs(vUv.y - OJOY) < 0.05) roughnessFactor = 0.12;'.replace('OJOX', V.OJO[0].toFixed(5)).replace('OJOY', V.OJO[1].toFixed(5))]]);
    } else if (tipo === 'tela') {
      m = new THREE.MeshStandardMaterial({ map: V.textura(T + 'tela.webp'), roughness: 0.96, vertexColors: true, side: THREE.DoubleSide });
      // tela.webp: relieve del tejido en rojo y verde, claridad del hilo en azul
      V.parchear(m, 'tela', [COLOR2], [
        ['#include <map_fragment>', 'vec3 tj = texture2D(map, vUv * 4.6).rgb;\n  diffuseColor.rgb *= 0.35 + 1.3 * tj.b;'],
        ['#include <normal_fragment_maps>', `
          vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec2 dux = dFdx(vUv), duy = dFdy(vUv);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); vec3 tt = r1 * dux.x + r2 * duy.x, bb = r1 * dux.y + r2 * duy.y;
          float im = inversesqrt(max(max(dot(tt, tt), dot(bb, bb)), 1e-20)); vec2 rl = (tj.rg * 2.0 - 1.0) * 1.1;
          normal = normalize(normal + (tt * rl.x + bb * rl.y) * im);`]]);
    } else if (tipo === 'pelo') {
      m = new THREE.MeshStandardMaterial({ map: V.textura(T + 'pelo.webp', { repite: false, medio: 'rgb(128,255,128)' }), roughness: 0.55, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.35 });
      V.parchear(m, 'pelo', [COLOR2], [['#include <map_fragment>', 'vec4 mh = texture2D(map, vUv);\n  diffuseColor.rgb *= 0.45 + 1.1 * mh.r; diffuseColor.a *= clamp(mh.g * 1.25, 0.0, 1.0);']]);
      m.userData.pelo = true;
    }
    else if (tipo === 'hoja') {      // hojas de palmera, papiro y cañas: la misma luz por las dos caras y algo a través
      m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      V.parchear(m, 'hoja', [COLOR2, ['#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(normal + vec3(0.0, 0.35, 0.0));']], [['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;']]);
    } else if (tipo === 'lejos') m = V.parchear(new THREE.MeshLambertMaterial({ vertexColors: true }), 'lejos', [COLOR2], [['#include <color_fragment>', '#include <color_fragment>\n  float ls = dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11)), sa = 1.0 - min(diffuseColor.b, diffuseColor.g) / max(diffuseColor.r, 0.001); diffuseColor.rgb = mix(diffuseColor.rgb, ls * vec3(1.42, 0.96, 0.66), 0.55 * smoothstep(0.35, 0.7, sa)) * 1.12;']]);
    else if (tipo === 'caliza') {
      m = new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true });
      V.parchear(m, 'caliza', V.MW_V.concat([COLOR2]), [['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nvec3 relS;'],
        ['#include <color_fragment>', '#include <color_fragment>\n vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float ao1; diffuseColor.rgb *= piedra3(vMw, nw, 1.7, relS, ao1); diffuseColor.rgb *= 0.55 + 0.45 * ao1;'],
        ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.4);']], V.uPiedra);
    } else {
      // piedra, madera, corteza, barro, ceramica, cesteria, pulida, paja: grano fino compartido (rojo: fino; verde: medio; azul: vetas)
      const P = { piedra: ['r', 0.9, 0.006, 1.1], pulida: ['r', 0.32, 0.0008, 1], madera: ['b', 0.82, 0.004, 1.2], corteza: ['g', 0.95, 0.018, 1.2], barro: ['g', 0.98, 0.01, 1.2], ceramica: ['g', 0.72, 0.0022, 1], cesteria: ['b', 0.9, 0.004, 1.5], paja: ['', 0.85, 0, 1] }[tipo];
      m = new THREE.MeshStandardMaterial({ roughness: P[1], vertexColors: true, side: tipo === 'paja' ? THREE.DoubleSide : THREE.FrontSide });
      if (P[0]) {
        const t = m.map = m.bumpMap = V.textura(T + 'grano.webp'); m.bumpScale = P[2];
        V.parchear(m, tipo, [COLOR2], [
          ['#include <map_fragment>', `vec3 gr = texture2D(map, vUv * ${P[3].toFixed(2)}).rgb; diffuseColor.rgb *= 0.55 + 0.9 * gr.${P[0]};`],
          ['#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replace(/texture2D\( bumpMap, ([^;]*?) \)\.x/g, `texture2D( bumpMap, ($1) * ${P[3].toFixed(2)} ).${P[0]}`)]]);
      } else V.parchear(m, tipo, [COLOR2], []);
    }
    return (mats[nombre] = m);
  };
  V.OJO = [0.72754, 0.93652];   // centro del ojo en piel.webp (lo fija herramientas/personas)
})(window.KEOPS);

// Piezas de los modelos: mallas sueltas, instancias y personas con esqueleto
(function (V) {
  'use strict';
  const M = V.modelos = { geo: {}, extra: {} };
  V.pedirModelos = function () {
    const R = 'assets/modelos/';
    return Promise.all(['objetos.bin', 'personas.bin', 'esfinge.bin'].map(a => V.cargarModelos(R + a).then(m => {
      Object.assign(M.geo, m.geo); Object.assign(M.extra, m.extra);
    }).catch(e => console.warn('Sin modelos de', a, e))));
  };
  const partes = (n, dentro) => Object.keys(M.geo).filter(k => k.startsWith(n + '.')).map(k => [M.geo[k], V.matModelo(k.split('.').pop() + (dentro ? '*' : ''))]);
  // Grupo con todas las partes de una pieza (vacío si el modelo no ha llegado)
  V.pieza = function (nombre, dentro) {
    const g = new THREE.Group();
    partes(nombre, dentro).forEach(([geo, mat]) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); });
    return g;
  };
  // Muchas copias: lista de { p:[x,y,z], q|ry|e, s, color }
  const o3 = new THREE.Object3D();
  V.copias = function (nombre, lista, dentro) {
    const g = new THREE.Group();
    partes(nombre, dentro).forEach(([geo, mat]) => {
      const m = new THREE.InstancedMesh(geo, mat, lista.length);
      lista.forEach((c, i) => {
        o3.position.set(c.p[0], c.p[1], c.p[2]);
        if (c.e) o3.rotation.set(c.e[0], c.e[1], c.e[2]); else o3.rotation.set(0, c.ry || 0, 0);
        if (c.s === undefined) o3.scale.setScalar(1); else if (c.s.length) o3.scale.set(c.s[0], c.s[1], c.s[2]); else o3.scale.setScalar(c.s);
        o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
        m.setColorAt(i, (c.color || BLANCO));
      });
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    });
    return g;
  };
  const BLANCO = new THREE.Color(1, 1, 1);

  // Persona: tres mallas (piel, tela y pelo) con un mismo esqueleto en la postura de trabajo
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), EX = new THREE.Vector3(1, 0, 0), EY = new THREE.Vector3(0, 1, 0);
  V.persona = function (nombre) {
    const raiz = new THREE.Group(), D = (M.extra.personas || {})[nombre];
    if (!D) return raiz;
    const H = M.extra.huesos, P = { spine_01: 'pelvis', spine_02: 'spine_01', spine_03: 'spine_02', neck_01: 'spine_03', head: 'neck_01', clavicle: 'spine_03', upperarm: 'clavicle', lowerarm: 'upperarm', hand: 'lowerarm' };
    const padre = H.map(n => { const l = /_[lr]$/.test(n) ? n.slice(-2) : '', q = P[l ? n.slice(0, -2) : n]; return q ? H.indexOf(q.startsWith('spine') || !l ? q : q + l) : -1; });
    const A = D.anim, huesos = H.map(n => { const b = new THREE.Bone(); b.name = n; return b; }), giro = [];
    H.forEach((n, i) => {
      const q = new THREE.Quaternion().fromArray(A.q0[i]); huesos[i].quaternion.copy(q);
      const p = new THREE.Vector3().fromArray(D.p[i]);
      if (padre[i] < 0) { giro[i] = q; huesos[i].position.copy(p); } else {
        giro[i] = giro[padre[i]].clone().multiply(q);
        p.sub(new THREE.Vector3().fromArray(D.p[padre[i]])).applyQuaternion(giro[padre[i]].clone().invert());
        huesos[i].position.copy(p); huesos[padre[i]].add(huesos[i]);
      }
    });
    raiz.add(huesos[0]); raiz.updateMatrixWorld(true);
    const esq = new THREE.Skeleton(huesos);
    ['piel', 'tela', 'pelo'].forEach(k => {
      const g = M.geo[nombre + '.' + k]; if (!g) return;
      if (!g.boundingSphere) { g.computeBoundingSphere(); g.boundingSphere.radius += 0.35; }
      const m = new THREE.SkinnedMesh(g, V.matModelo(k));
      m.castShadow = m.receiveShadow = true; raiz.add(m); m.bind(esq, new THREE.Matrix4());
    });
    const h = n => huesos[H.indexOf(n)], q0 = A.q0, K = A.claves.length ? A.claves : [q0];
    raiz.userData.huesos = h;
    // Mezcla entre dos claves de la animación, con respiración y pequeños giros de cabeza
    raiz.userData.postura = function (a, b, u, t, vivo) {
      for (let i = 0; i < H.length; i++) huesos[i].quaternion.copy(qa.fromArray(K[a][i]).slerp(qb.fromArray(K[b][i]), u));
      if (!vivo) return;
      h('spine_02').quaternion.multiply(qc.setFromAxisAngle(EX, 0.012 * Math.sin(t * 1.5)));
      h('head').quaternion.multiply(qc.setFromAxisAngle(EY, vivo * (0.10 * Math.sin(t * 0.43) + 0.05 * Math.sin(t * 1.1)))).multiply(qc.setFromAxisAngle(EX, vivo * 0.03 * Math.sin(t * 0.71)));
    };
    // Coloca un objeto en la mano (o en otro hueso) con su posición en coordenadas de la persona
    raiz.userData.sujetar = function (hueso, obj, p, e) {
      const b = h(hueso); raiz.updateMatrixWorld(true);
      obj.position.fromArray(p); if (e) obj.rotation.set(e[0], e[1], e[2]);
      raiz.add(obj); raiz.updateMatrixWorld(true); b.attach(obj); return obj;
    };
    if (A.util) { const o = V.pieza(A.util.que); o.position.fromArray(A.util.p); o.quaternion.fromArray(A.util.q); h(A.util.mano).add(o); }
    return raiz;
  };
})(window.KEOPS);
