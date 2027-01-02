/*
  VECINOS, GANADO Y OBJETOS DEL PASEO «NAVALMORAL HACIA 1850»
  ==========================================================
  Todo lo que hay aquí es HIPÓTESIS (escenografía): ninguna figura representa a una persona concreta.
  Lo que sí viene de las fuentes es QUÉ se hacía y DÓNDE, según el Diccionario de Madoz:
    · el ganado bebe en el pilar redondo y la ropa se lava en las charcas;
    · casa de postas con parada de 16 caballos; fábrica de curtidos;
    · «ganado lanar, cabrío, de cerda, sobre 170 yuntas de bueyes, 400 vacas, 420 caballerías menores».
  La ropa sigue los grabados y descripciones que recoge J. M. Valadés Sierra, «La indumentaria tradicional
  en la construcción de la identidad extremeña» (Revista de Dialectología y Tradiciones Populares, CSIC):
  labrador de sombrero de ala ancha, chaleco, faja y calzón abrochado bajo la rodilla (Ribelles, 1825);
  mozo de calañés, faja encarnada, calceta blanca y botín; labradora de jubón, pañuelo, saya y delantal.

  Para cambiar una escena, busca su nombre en «ESCENAS» más abajo: cada línea coloca una figura,
  un animal o un objeto. Los modelos están en modelos/*.bin (los guiones, en herramientas/).
*/
import * as THREE from 'three';

let C = null;                       // lo que presta index.html: escena, terreno, lugares…
const M = { geo: {}, extra: {} };   // modelos cargados
const ENT = [];                     // todo lo colocado: { o (objeto 3D), x, z, tipo, persona }
const PLAN = [];                    // lo que se va a colocar (se decide antes de cargar nada)
let listo = false;

// ---------- lectura de los modelos (mismo formato que Valdecañas y el dolmen) ----------
function leer(buf) {
  const U8 = new Uint8Array(buf), n = new DataView(buf).getUint32(0, true), base = 4 + n;
  const H = JSON.parse(new TextDecoder().decode(U8.subarray(4, base)));
  function canales(pos, N, can, bytes, Tipo) {
    const sal = new Tipo(N * can), tot = N * can, o = base + pos, tope = 2 ** (8 * bytes);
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
  for (const k of Object.keys(H.mallas)) {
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
    g.computeBoundingSphere(); g.boundingSphere.radius += 0.35;
    sal.geo[k] = g;
  }
  return sal;
}
async function descomprimir(r) {
  if (window.DecompressionStream) return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [b, f] = await Promise.all([r.arrayBuffer(), import('three/addons/libs/fflate.module.js')]);   // navegadores antiguos
  const u = f.gunzipSync(new Uint8Array(b)); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength);
}
const pedir = ruta => fetch(ruta).then(r => { if (!r.ok) throw new Error(ruta + ': ' + r.status); return descomprimir(r); }).then(leer);

// ---------- materiales ----------
const cargador = new THREE.TextureLoader(), cacheTex = {};
function textura(nombre, color) {
  if (cacheTex[nombre]) return cacheTex[nombre];
  const t = cacheTex[nombre] = cargador.load('texturas/' + nombre + '.webp');
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// El color de los modelos se guarda como raíz cuadrada (más precisión en los tonos oscuros)
const COLOR2 = ['#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb *= vColor.rgb;'];
function parchear(mat, clave, vert, frag) {
  mat.onBeforeCompile = s => {
    for (const [a, b] of vert || []) s.vertexShader = s.vertexShader.replace(a, b);
    for (const [a, b] of frag || []) s.fragmentShader = s.fragmentShader.replace(a, b);
  };
  mat.customProgramCacheKey = () => 'vida-' + clave;
  return mat;
}
const OJO = [0.72754, 0.93652];   // centro del ojo en piel.webp
const mats = {};
function material(tipo) {
  if (mats[tipo]) return mats[tipo];
  let m;
  if (tipo === 'piel') {
    m = new THREE.MeshStandardMaterial({ map: textura('piel', true), normalMap: textura('piel-n'), roughness: 0.62, vertexColors: true });
    m.normalScale.set(0.55, 0.55);
    parchear(m, 'piel', [COLOR2], [['#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n  if (abs(vMapUv.x - ${OJO[0]}) < 0.05 && abs(vMapUv.y - ${OJO[1]}) < 0.05) roughnessFactor = 0.12;`]]);
  } else if (tipo === 'tela') {
    // tela.webp: relieve del tejido en rojo y verde, claridad del hilo en azul
    m = new THREE.MeshStandardMaterial({ map: textura('tela'), roughness: 0.96, vertexColors: true, side: THREE.DoubleSide });
    parchear(m, 'tela', [COLOR2], [
      ['#include <map_fragment>', 'vec3 tj = texture2D(map, vMapUv * 4.6).rgb;\n  diffuseColor.rgb *= 0.35 + 1.3 * tj.b;'],
      ['#include <normal_fragment_maps>', `
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec2 dux = dFdx(vMapUv), duy = dFdy(vMapUv);
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); vec3 tt = r1 * dux.x + r2 * duy.x, bb = r1 * dux.y + r2 * duy.y;
        float im = inversesqrt(max(max(dot(tt, tt), dot(bb, bb)), 1e-20)); vec2 rl = (tj.rg * 2.0 - 1.0) * 1.1;
        normal = normalize(normal + (tt * rl.x + bb * rl.y) * im);`]]);
  } else if (tipo === 'pelo') {
    const t = textura('pelo'); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.35 });
    parchear(m, 'pelo', [COLOR2], [['#include <map_fragment>', 'vec4 mh = texture2D(map, vMapUv);\n  diffuseColor.rgb *= 0.45 + 1.1 * mh.r; diffuseColor.a *= clamp(mh.g * 1.25, 0.0, 1.0);']]);
  } else if (tipo === 'pelaje' || tipo === 'lana') {
    const lana = tipo === 'lana', t = textura(tipo); t.repeat.set(lana ? 4.5 : 3.6, lana ? 4.5 : 3.6);
    m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: lana ? 2.4 : 0.9, roughness: lana ? 1 : 0.82, vertexColors: true });
    parchear(m, tipo, [COLOR2], [['#include <map_fragment>', 'diffuseColor.rgb *= 0.45 + 0.95 * texture2D(map, vMapUv).r;']]);
  } else {
    // piedra, madera, corteza, cerámica y cestería comparten un grano fino (rojo: fino; verde: medio; azul: vetas)
    const P = { piedra: ['r', 0.9, 1.4, 1.1], madera: ['b', 0.82, 1.0, 1.2], corteza: ['g', 0.95, 3.0, 1.2], ceramica: ['g', 0.72, 0.6, 1], cesteria: ['b', 0.9, 1.0, 1.5] }[tipo] || ['g', 0.9, 1, 1];
    const t = textura('grano');
    m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: P[2], roughness: P[1], vertexColors: true });
    parchear(m, tipo, [COLOR2], [
      ['#include <map_fragment>', `vec3 gr = texture2D(map, vMapUv * ${P[3].toFixed(2)}).rgb; diffuseColor.rgb *= 0.55 + 0.9 * gr.${P[0]};`],
      ['#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replace(/texture2D\( bumpMap, ([^;]*?) \)\.x/g, `texture2D( bumpMap, ($1) * ${P[3].toFixed(2)} ).${P[0]}`)]]);
  }
  m.envMapIntensity = 0.3;
  return (mats[tipo] = m);
}

// ---------- piezas ----------
const partes = n => Object.keys(M.geo).filter(k => k === n || k.startsWith(n + '.')).map(k => [M.geo[k], material(k.split('.').pop())]);
function pieza(nombre) {
  const g = new THREE.Group();
  for (const [geo, mat] of partes(nombre)) { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
// Persona: tres mallas (piel, tela y pelo) con un mismo esqueleto en la postura de su tarea
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), EX = new THREE.Vector3(1, 0, 0), EY = new THREE.Vector3(0, 1, 0);
function persona(nombre) {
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
  for (const k of ['piel', 'tela', 'pelo']) {
    const g = M.geo[nombre + '.' + k]; if (!g) continue;
    const m = new THREE.SkinnedMesh(g, material(k));
    m.castShadow = m.receiveShadow = true; raiz.add(m); m.bind(esq, new THREE.Matrix4());
  }
  const h = n => huesos[H.indexOf(n)], K = A.claves.length ? A.claves : [A.q0];
  // Mezcla entre dos claves del movimiento, con respiración y pequeños giros de cabeza
  raiz.userData.postura = function (a, b, u, t, vivo) {
    for (let i = 0; i < H.length; i++) huesos[i].quaternion.copy(qa.fromArray(K[a][i]).slerp(qb.fromArray(K[b][i]), u));
    h('spine_02').quaternion.multiply(qc.setFromAxisAngle(EX, 0.012 * Math.sin(t * 1.5)));
    h('head').quaternion.multiply(qc.setFromAxisAngle(EY, vivo * (0.10 * Math.sin(t * 0.43) + 0.05 * Math.sin(t * 1.1)))).multiply(qc.setFromAxisAngle(EX, vivo * 0.03 * Math.sin(t * 0.71)));
  };
  raiz.userData.claves = K.length;
  // Coloca un objeto en un hueso, con su posición en coordenadas de la persona
  raiz.userData.sujetar = function (hueso, obj, p, e) {
    const b = h(hueso); raiz.updateMatrixWorld(true);
    obj.position.fromArray(p); if (e) obj.rotation.set(e[0], e[1], e[2]);
    raiz.add(obj); raiz.updateMatrixWorld(true); b.attach(obj); return obj;
  };
  if (A.util) { const o = pieza(A.util.que); o.position.fromArray(A.util.p); o.quaternion.fromArray(A.util.q); h(A.util.mano).add(o); }
  return raiz;
}

// ---------- dónde va cada cosa ----------
// Azar propio y repetible (no toca el generador con el que se levanta el pueblo)
function azar(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hacia = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);            // giro para mirar de a hacia b
const local = (p, ry, lx, lz) => [p[0] + lx * Math.cos(ry) + lz * Math.sin(ry), p[1] - lx * Math.sin(ry) + lz * Math.cos(ry)];
// p: persona · a: animal · o: objeto.  pos = [x, z];  ry = hacia dónde mira;  op = { y, e, s, sol, mov, lleva }
const p_ = (n, pos, ry, op) => PLAN.push({ t: 'p', n, pos, ry, ...(op || {}) });
const a_ = (n, pos, ry, op) => PLAN.push({ t: 'a', n, pos, ry, sol: 0.55, ...(op || {}) });
const o_ = (n, pos, ry, op) => PLAN.push({ t: 'o', n, pos, ry, ...(op || {}) });

function ESCENAS() {
  const { LM, frame, DOORS } = C, R = azar(1850);
  const puerta = (x, z, tipo) => DOORS.filter(d => (tipo ? d.kind === tipo : d.kind !== 'pajar')).reduce((m, d) => (Math.hypot(d.x - x, d.z - z) < Math.hypot(m.x - x, m.z - z) ? d : m));
  const gallinas = (c, n, r) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, d = 0.6 + R() * r; a_(['gallina_pie', 'gallina_pica', 'gallina_blanca', 'gallina_pica'][i % 4], [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], R() * 6.28, { sol: 0, s: 0.9 + R() * 0.2 }); } };

  // --- Charcas de lavar (Madoz: «3 charcas cuadradas donde se lava la ropa en los meses de invierno»)
  { const l = LM.charcas, F = frame(l.cx, l.cz, l.rot), ry = hacia(F.p(0, -3), F.p(0, 0));
    for (const [n, u] of [['lavandera1', -4.4], ['lavandera2', -0.4]]) {
      const q = F.p(u, -2.95); p_(n, q, ry, { mov: 2.4 + (u < -1 ? 0 : 0.5) });
      o_('losa', local(q, ry, 0, 0.52), ry, { y: 0.15 }); o_('ropa', local(q, ry, 0, 0.5), ry + 0.4, { y: 0.21 }); o_('cesto_ropa', local(q, ry, 0.75, 0.15), R() * 6);
    }
    const q = F.p(5.2, -4.6); p_('portadora', q, hacia(q, F.p(14, -9)), { lleva: ['head', 'cesto_ropa', [-0.02, 1.575, 0.02], [0, 0, 0.06]] });
    p_('nina', F.p(2.6, -3.9), hacia(F.p(2.6, -3.9), F.p(-0.4, -2.95)));
  }
  // --- Fuente de los Caños
  { const l = LM.canos, F = frame(l.cx, l.cz, l.rot);
    const q = F.p(1.75, -0.75); p_('aguadora', q, hacia(q, F.p(0, 0.6)), { lleva: ['spine_01', 'cantaro', [0.335, 0.69, 0.06], [0, 0, -0.3]] });
    const v = F.p(3.0, -1.9); p_('vecina', v, hacia(v, q)); o_('cantaro', local(v, 0, 0.45, 0.2), 1);
    o_('cantaro', F.p(0.55, -0.4), 2, { y: 0.8 });
  }
  // --- Pilar redondo (Madoz: «un hermoso pilar redondo donde beben los ganados»)
  { const l = LM.pilar, c = [l.cx, l.cz], en = (a, d) => [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
    for (const [n, a, d, s] of [['burro_bebe', 0.3, 4.0], ['vaca_bebe', 1.5, 4.35, 1.12], ['vaca_bebe', 2.25, 4.35, 1.1], ['caballo_bebe', 3.6, 4.35], ['burro_bebe', 5.2, 4.0]]) { const q = en(a, d); a_(n, q, hacia(q, c), { s: s || 0.96 + R() * 0.08 }); }
    const b = en(4.4, 6.6); a_('burro_pie', b, hacia(b, en(4.0, 3)), { lleva: ['seron', [0, 0.84, -0.08]] });
    const h = en(4.75, 7.3); p_('labrador', h, hacia(h, c)); a_('perro', en(4.95, 8.2), hacia(en(4.95, 8.2), c) + 0.6, { sol: 0 });
  }
  // --- Plaza de la Constitución y soportal del ayuntamiento
  { const l = LM.ayto, F = frame(l.cx, l.cz, l.rot);
    const a = F.p(-2.6, -9.2), b = F.p(-3.9, -8.5); p_('vecino', a, hacia(a, b), { mov: 3.3 }); p_('anciano', b, hacia(b, a));
    const s = F.p(2.9, -3.55), rs = hacia(F.p(0, 0), F.p(0, -1)); o_('poyo', s, rs, { y: -0.1, sol: 0.5 }); p_('sentado', local(s, rs, 0, 0.02), rs);
    const n = F.p(-7, -17); p_('nino', n, 2.2); gallinas(F.p(4, -13), 4, 2.5);
  }
  // --- Casa de postas (Madoz: «casa de postas con su parada de 16 caballos»)
  { const l = LM.posta, F = frame(l.cx, l.cz, l.rot), du = hacia(F.p(0, 0), F.p(1, 0));
    const c = F.p(-8.4, -11.2); a_('caballo_pie', c, du); const m = F.p(-6.1, -10.35); p_('mozo', m, hacia(m, F.p(-6.9, -11.2)));
    a_('caballo_tordo', F.p(8.6, -8.9), hacia(F.p(0, -1), F.p(0, 0)) + 0.15); a_('caballo_pie', F.p(11, -9.1), hacia(F.p(0, -1), F.p(0, 0)) - 0.1, { s: 0.95 });
    gallinas(F.p(-1, -12), 3, 2);
  }
  // --- Tenería (Madoz: «una fábrica de curtidos»)
  { const l = LM.teneria, F = frame(l.cx, l.cz, l.rot); const q = F.p(4.6, -4.85); p_('curtidor', q, hacia(q, F.p(4.6, -2.4)), { mov: 3.1 }); }
  // --- Calle Real: yunta de bueyes con su carro (Madoz: «sobre 170 yuntas de bueyes»)
  { const P = [-102.8, 5.85], d = [0.996, 0.088],   // a un lado de la calle: por el centro pasa la cámara del modo cine
    n = [-d[1], d[0]], ry = Math.atan2(d[0], d[1]), en = (a, b) => [P[0] + d[0] * a + n[0] * b, P[1] + d[1] * a + n[1] * b];
    a_('buey_pie', en(0, 0.58), ry, { sol: 0.6, s: 1.2 }); a_('buey_negro', en(0.05, -0.58), ry, { sol: 0.6, s: 1.2 }); o_('yugo', en(0.95, 0), ry + Math.PI / 2, { y: 1.44, s: 1.1 });
    PLAN.push({ t: 'carro', pos: en(-4.5, 0), ry: Math.atan2(-d[0], -d[1]) });
    p_('boyero', en(3.1, 0.75), ry);
  }
  // --- Plaza Vieja: un zagal con el burro cargado de leña (Madoz: «420 caballerías menores»)
  { const b = [72, -141]; a_('burro_pie', b, 1.45, { lleva: ['carga_lena', [0, 0.92, -0.05]] }); p_('zagal', [73.5, -140.2], 1.1); gallinas([88, -156], 4, 3); }
  // --- A la puerta de casa
  { const d = puerta(-60, 20), ry = Math.atan2(d.o[0], d.o[1]), q = [d.x + d.o[0] * 1.5 + d.t[0] * 0.4, d.z + d.o[1] * 1.5 + d.t[1] * 0.4]; p_('barrendera', q, ry + 1.2, { mov: 1.7 }); }
  { const d = puerta(92, -140), ry = Math.atan2(d.o[0], d.o[1]), k = d.w / 2 + 0.95, q = [d.x + d.t[0] * k + d.o[0] * 0.36, d.z + d.t[1] * k + d.o[1] * 0.36]; o_('poyo', q, ry, { y: -0.1, sol: 0.5 }); p_('sentada', local(q, ry, 0, 0.02), ry, { mov: 2.2 }); }
  // --- Cerdos sueltos junto a la laguna de los Caños (Madoz: ganado «de cerda»)
  { const c = [66, 143]; [[0.4, 11.5, 'cerdo_hoza'], [1.0, 12.5, 'cerdo_pie'], [1.5, 11, 'cerdo_hoza'], [2.3, 12, 'cerdo_pie'], [2.7, 13.5, 'cerdo_hoza']].forEach(([a, d, n], i) => { const q = [c[0] + Math.cos(a) * d * 0.9, c[1] + Math.sin(a) * d * 0.62]; a_(n, q, a + 1.2 + i, { s: 0.9 + R() * 0.2, sol: 0.4 }); }); }
  // --- Rebaño en el ejido, con su pastor y el perro (Madoz: «ganado lanar»)
  { const c = [-300, 150]; for (let i = 0; i < 16; i++) { const a = R() * 6.28, d = 1.5 + R() * 9; a_(['oveja_pasta', 'oveja_pie', 'oveja_pasta', 'oveja_mira'][i % 4], [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * 0.7], R() * 6.28, { s: 0.9 + R() * 0.2, sol: 0 }); }
    p_('labrador', [c[0] + 12.5, c[1] - 3], -1.9); a_('perro', [c[0] + 11, c[1] - 1.2], -1.4, { sol: 0 }); }
  // --- Cabras hacia el sierro y vacas en el prado del arroyo (Madoz: ganado «cabrío», «400 vacas»)
  { const c = [-42, 332]; for (let i = 0; i < 7; i++) { const a = R() * 6.28, d = 1 + R() * 7; a_(i % 3 ? 'cabra_pasta' : 'cabra_pie', [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], R() * 6.28, { s: 0.9 + R() * 0.2, sol: 0 }); } }
  { const c = [118, 468]; for (let i = 0; i < 5; i++) { const a = R() * 6.28, d = 2 + R() * 9; a_(i === 2 ? 'buey_negro' : i === 4 ? 'buey_pie' : 'vaca_pasta', [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], R() * 6.28, { s: 1.08 + R() * 0.1, sol: 0 }); } }
  // --- Lo que había a la puerta de las casas (hipótesis): poyos de granito, cántaros, cestos y haces de leña.
  //     Se reparten con un azar fijo según el sitio de cada puerta: más o menos una de cada siete tiene algo.
  { const h = (d, k) => { let n = (Math.imul(Math.round(d.x * 10), 374761393) + Math.imul(Math.round(d.z * 10), 668265263) + k * 97) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    let n = 0;
    for (const d of DOORS) { if (d.kind === 'pajar' || h(d, 1) > 0.15 || n >= 70) continue;
      const lado = h(d, 2) < 0.5 ? 1 : -1, k = d.w / 2 + 0.95, q = [d.x + d.t[0] * lado * k + d.o[0] * 0.36, d.z + d.t[1] * lado * k + d.o[1] * 0.36], ry = Math.atan2(d.o[0], d.o[1]);
      const libre = (a, b) => !C.occAt(d.x + d.t[0] * lado * a + d.o[0] * b, d.z + d.t[1] * lado * a + d.o[1] * b);
      if (PLAN.some(e => Math.hypot(e.pos[0] - q[0], e.pos[1] - q[1]) < 4) || !libre(k, 0.9) || !libre(k + 0.7, 0.9) || !libre(k - 0.7, 0.9) || libre(k, -0.5) || libre(k + 0.7, -0.5)) continue;   // con pared detrás y calle delante
      const que = h(d, 3); n++;
      if (que < 0.5) { o_('poyo', q, ry, { y: -0.1, sol: 0.5 }); if (h(d, 4) < 0.35) o_('cantaro', local(q, ry, 0.3 * lado, 0.02), h(d, 5) * 6, { y: 0.3 }); }
      else if (que < 0.72) o_('cantaro', local(q, ry, 0, -0.1), h(d, 5) * 6);
      else if (que < 0.88) o_('cesto', local(q, ry, 0, -0.05), h(d, 5) * 6);
      else o_('carga_lena', local(q, ry, 0, -0.12), ry + 1.57, { y: 0.12, s: 0.8 });
    }
  }
  // --- Fuente de la Bamba (Madoz: «buen agua y la que generalmente se bebe»)
  { const l = LM.bamba, F = frame(l.cx, l.cz, l.rot), q = F.p(0.6, -2.6); p_('aguadora', q, hacia(q, F.p(1.6, 1.4)), { lleva: ['spine_01', 'cantaro', [0.335, 0.69, 0.06], [0, 0, -0.3]] }); o_('cantaro', F.p(0.9, -1.08), 0.5, { y: 0.7 }); }
}

// Antes de levantar el plano de colisiones: decide los sitios y los marca como ocupados
function preparar(ctx) {
  C = ctx; ESCENAS();
  for (const e of PLAN) {
    const r = e.t === 'p' ? 0.38 : e.t === 'carro' ? 1.1 : e.sol;
    if (r) C.solids.push({ x: e.pos[0], z: e.pos[1], r });
  }
  for (const e of PLAN) if (e.t === 'carro') C.cart(e.pos[0], e.pos[1], e.ry);
}

// Descarga los modelos (sin detener el paseo) y coloca las figuras
async function cargar() {
  const res = await Promise.all(['objetos', 'animales', 'personas'].map(a => pedir('modelos/' + a + '.bin').catch(e => { console.warn('Sin modelos de', a, e.message); return null; })));
  for (const m of res) if (m) { Object.assign(M.geo, m.geo); Object.assign(M.extra, m.extra); }
  const grupo = new THREE.Group(); grupo.name = 'vida';
  for (const e of PLAN) {
    if (e.t === 'carro') continue;
    const o = e.t === 'p' ? persona(e.n) : pieza(e.n);
    if (!o.children.length) continue;
    const [x, z] = e.pos; o.position.set(x, C.groundY(x, z) + (e.y || 0), z); o.rotation.set(0, e.ry || 0, 0); if (e.s) o.scale.setScalar(e.s);
    if (e.lleva) {
      if (e.t === 'p') o.userData.sujetar(e.lleva[0], pieza(e.lleva[1]), e.lleva[2], e.lleva[3]);
      else { const c = pieza(e.lleva[0]); c.position.fromArray(e.lleva[1]); o.add(c); }
    }
    o.visible = false; grupo.add(o);
    ENT.push({ o, x, z, persona: e.t === 'p', mov: e.mov || 0, fase: (x * 7.3 + z * 3.1) % 6.28, pequeno: /^(gallina|cantaro|ropa|cesto|losa|poyo|carga_lena)/.test(e.n) && !e.lleva });
  }
  C.scene.add(grupo); listo = true; reloj = 1;
  return ENT.length;
}

// Cada fotograma: enseña lo que está cerca y mueve a quien trabaja
let reloj = 0;
const ALCANCE = { alta: [260, 70, 45], normal: [190, 45, 30], basica: [120, 0, 18] };   // se ve · da sombra · se mueve (metros)
function actualizar(t, dt, cam) {
  if (!listo) return;
  const [ver, sombra, mover] = ALCANCE[C.calidad()] || ALCANCE.normal;
  reloj += dt; const repaso = reloj > 0.3; if (repaso) reloj = 0;
  for (const e of ENT) {
    if (repaso) {
      const d = Math.hypot(e.x - cam.x, e.z - cam.z); e.d = d;
      e.o.visible = d < (e.pequeno ? ver * 0.45 : ver);
      const s = d < sombra; if (e.s !== s) { e.s = s; e.o.traverse(m => { if (m.isMesh) m.castShadow = s; }); }
    }
    if (e.persona && e.o.visible && e.d < mover) {
      const pt = e.o.userData.postura; if (!pt) continue;
      if (e.mov && e.o.userData.claves > 1) { const u = 0.5 - 0.5 * Math.cos((t + e.fase) * 6.283 / e.mov); pt(0, 1, u, t + e.fase, 1); }
      else pt(0, 0, 0, t + e.fase, 1);
    }
  }
}

export const VIDA = { preparar, cargar, actualizar, lista: () => ENT, plan: () => PLAN };
