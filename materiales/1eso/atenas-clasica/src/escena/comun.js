// Utilidades compartidas: ruido repetible, medidas y texturas de piedra.
// Metros. Origen en el Partenón: x = este, y = altura sobre el nivel del mar, z = sur (norte = -z).
window.ATENAS = window.ATENAS || {};
(function (V) {
  'use strict';
  THREE.ColorManagement.legacyMode = false;
  // Origen: el Partenón (37,9715 N, 23,7266 E). Un grado de longitud son 87 760 m y uno de latitud 110 950 m a esta latitud.
  V.M = window.MEDIDAS = { LAT0: 37.9715, LON0: 23.7266, MX: 87760, MZ: 110950 };
  V.geo = (lat, lon) => [(lon - 23.7266) * 87760, -(lat - 37.9715) * 110950];
  V.visible = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };

  const hash = V.hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453123; return s - Math.floor(s); };
  function ruido(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  }
  V.fbm = (x, y) => ruido(x, y) * 0.55 + ruido(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.3 + ruido(x * 4.3 + 9.1, y * 4.3 + 7.7) * 0.15;
  V.semilla = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  V.paso = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  // ---------- Piedra ----------
  // Texturas neutras (caliza y arena); el color lo pone cada elemento. Proyección triplanar en metros: no se estira ni se repite a la vista.
  const T = 'assets/texturas/', U = V.uPiedra = {};
  V.prepararPiedra = function () {
    U.tCa = { value: V.textura(T + 'caliza.webp', { color: true, medio: 'rgb(172,172,172)' }) };
    U.tCar = { value: V.textura(T + 'caliza-r.webp', { medio: 'rgb(128,128,220)' }) };
    U.tRu = { value: V.textura(T + 'ruido.webp') };
    U.uCorte = V.uCorte;
  };
  V.uCorte = { value: 0 };   // 1 cuando se ve la pirámide por dentro
  V.GLSL_PIEDRA = `
    uniform sampler2D tCa, tCar, tRu; varying vec3 vMw;
    float h1(float n) { return fract(sin(n * 91.345) * 43758.5453); }
    float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    // color neutro (media 1), relieve en coordenadas del mundo y oclusión fina
    vec3 piedra3(vec3 p, vec3 n, float esc, out vec3 rel, out float ao) {
      vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; p /= esc;
      vec3 cx = texture2D(tCa, p.zy).rgb, cy = texture2D(tCa, p.xz).rgb, cz = texture2D(tCa, p.xy).rgb;
      vec3 rx = texture2D(tCar, p.zy).rgb, ry = texture2D(tCar, p.xz).rgb, rz = texture2D(tCar, p.xy).rgb;
      rel = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * w.x + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * w.y + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * w.z;
      ao = rx.b * w.x + ry.b * w.y + rz.b * w.z;
      return (cx * w.x + cy * w.y + cz * w.z) / 0.42;
    }
    // Versión ligera: una sola proyección, la del eje dominante
    vec2 plano(vec3 p, vec3 n) { vec3 a = abs(n); return a.y > 0.7 ? p.xz : a.x > a.z ? p.zy : p.xy; }
    vec3 piedra1(vec3 p, vec3 n, float esc, out vec3 rel, out float ao) {
      vec2 q = plano(p / esc, n); vec3 r = texture2D(tCar, q).rgb; vec2 s = r.rg - 0.5; ao = r.b;
      rel = abs(n.y) > 0.7 ? vec3(s.x, 0.0, s.y) : abs(n.x) > abs(n.z) ? vec3(0.0, s.y, s.x) : vec3(s, 0.0); return texture2D(tCa, q).rgb / 0.42;
    }`;
  V.MW_V = [['#include <common>', '#include <common>\nvarying vec3 vMw;'], ['#include <fog_vertex>', '#include <fog_vertex>\n vec4 mw4 = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n mw4 = instanceMatrix * mw4;\n #endif\n vMw = (modelMatrix * mw4).xyz;']];
  // Sillería labrada: hiladas y bloques dibujados en el material, con el color y el tamaño de bloque que se pidan
  const cache = {};
  V.matSillar = function (op) {
    const o = Object.assign({ color: [0.62, 0.52, 0.37], alto: 0.9, ancho: 1.6, junta: 0.018, relieve: 1, rug: 0.92, vario: 0.22, corta: false, chorreo: 0 }, op), k = JSON.stringify(o); if (cache[k]) return cache[k];
    const m = new THREE.MeshStandardMaterial({ roughness: o.rug, side: o.doble ? THREE.DoubleSide : THREE.FrontSide }), f = v => Number(v).toFixed(4);
    return cache[k] = V.parchear(m, 'sillar' + k, V.MW_V, [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nvec3 relS; uniform float uCorte;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); if (!gl_FrontFacing) nw = -nw; float ao1; vec3 c3 = piedra3(vMw + 3.1, nw, 2.6, relS, ao1);
        vec2 q = abs(nw.y) > 0.75 ? vMw.xz : vec2(abs(nw.x) > abs(nw.z) ? vMw.z : vMw.x, vMw.y);
        float fi = floor(q.y / ${f(o.alto)}), an = ${f(o.ancho)} * (0.75 + 0.5 * h1(fi + 3.0)), u = q.x / an + h1(fi) * 7.0, id = h2(vec2(floor(u), fi));
        vec2 dj = vec2(min(fract(u), 1.0 - fract(u)) * an, min(fract(q.y / ${f(o.alto)}), 1.0 - fract(q.y / ${f(o.alto)})) * ${f(o.alto)}), px = fwidth(q) + 1e-4;
        float lj = ${f(o.junta)}, j = max(clamp((lj + px.x * 0.5 - dj.x) / px.x, 0.0, 1.0) * min(1.0, 2.0 * lj / px.x), clamp((lj + px.y * 0.5 - dj.y) / px.y, 0.0, 1.0) * min(1.0, 2.0 * lj / px.y));
        float lejos = smoothstep(0.35, 1.2, max(px.x, px.y)); vec3 rr = texture2D(tRu, q / 19.0).rgb;
        diffuseColor.rgb = vec3(${o.color.map(f).join(',')}) * mix(vec3(1.0), c3, 0.75) * (1.0 + ${f(o.vario)} * mix(id - 0.5, 0.0, lejos)) * (0.84 + 0.32 * rr.r) * (0.6 + 0.4 * ao1);
        ${o.marmol ? `// Mármol del Pentélico: blanco, de grano fino, con vetas grises muy tenues y una pátina melada desigual
        float vn = texture2D(tRu, q / 3.1 + id * 5.0).g, v1 = abs(fract(dot(vMw, vec3(0.31, 0.22, 0.27)) * 0.9 + vn * 1.7 + id * 3.0) - 0.5), gr = texture2D(tRu, q * 2.3).r;
        vec3 mm = vec3(${o.color.map(f).join(',')}) * (0.90 + 0.10 * rr.g + 0.06 * (gr - 0.5) * (1.0 - lejos)) * (1.0 + ${f(o.vario)} * mix(id - 0.5, 0.0, lejos));
        mm = mix(mm, mm * vec3(0.78, 0.80, 0.85), (1.0 - smoothstep(0.0, 0.03, v1)) * 0.5 * (1.0 - lejos));
        mm = mix(mm, mm * vec3(1.0, 0.89, 0.70), smoothstep(0.42, 0.8, texture2D(tRu, vMw.xz / 23.0 + vMw.y / 17.0).b) * 0.3);
        diffuseColor.rgb = mm * (0.84 + 0.16 * ao1);` : ''}
        ${o.chorreo ? `// chorreones de humedad y pátina en los paramentos verticales
        float ch = texture2D(tRu, vec2(q.x / 1.9, q.y / 27.0)).g * texture2D(tRu, vec2(q.x / 7.0, q.y / 61.0) + 0.3).r;
        diffuseColor.rgb *= 1.0 - ${f(o.chorreo)} * smoothstep(0.22, 0.5, ch) * step(abs(nw.y), 0.75);` : ''}
        diffuseColor.rgb *= 0.74 - 0.53 * j; relS *= ${f(o.relieve)} * (1.0 - lejos);`],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.5);'],
    ], U);
  };
  // Teja curva de barro (foto CC0 de Poly Haven), tendida según la pendiente de cada faldón, sea cual sea su orientación
  V.matTeja = function (baja, esc) {
    const su = baja ? '-p' : '', e = (esc || 13.0).toFixed(1), m = new THREE.MeshStandardMaterial({ roughness: 0.90, side: THREE.DoubleSide });
    return V.parchear(m, 'teja_' + e, V.MW_V, [
      ['#include <common>', '#include <common>\nvarying vec3 vMw; uniform sampler2D tTe, tTen, tRu; vec3 relS;'],
      ['#include <color_fragment>', `#include <color_fragment>
        // la normal sale de la malla y no de derivadas: lejos del origen estas no tienen precisión para orientar la teja
        vec3 nw = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); if (nw.y < 0.0) nw = -nw;
        vec2 hd = length(nw.xz) > 0.02 ? normalize(nw.xz) : vec2(1.0, 0.0); vec3 tU = vec3(-hd.y, 0.0, hd.x), tV = normalize(cross(tU, nw));
        vec2 uvT = vec2(dot(vMw, tU), dot(vMw, tV)) / ${e}; float lej = smoothstep(70.0, 280.0, vViewPosition.z), g = texture2D(tRu, vMw.xz / 41.0).r, g2 = texture2D(tRu, vMw.xz / 11.0).g;
        vec3 ct = texture2D(tTe, uvT).rgb; ct = mix(ct, vec3(0.37, 0.19, 0.11), lej * 0.78);
        ct = mix(vec3(dot(ct, vec3(0.333))), ct, 0.70) * vec3(1.0, 0.90, 0.79);   // barro cocido mediterráneo más natural
        diffuseColor.rgb *= ct * (0.78 + 0.30 * g + 0.12 * g2);
        vec3 nt = texture2D(tTen, uvT).xyz * 2.0 - 1.0; relS = (tU * nt.x + tV * nt.y) * (1.0 - lej);`],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.15);'],
    ], { tTe: { value: V.textura(T + 'teja' + su + '.webp', { color: true, medio: 'rgb(150,90,60)' }) }, tTen: { value: V.textura(T + 'teja-n' + su + '.webp', { medio: 'rgb(128,128,255)' }) }, tRu: U.tRu });
  };
  // Casas (hipótesis): adobe enlucido de cal o barro sobre zócalo de piedra (Camp y Dinsmoor 1984).
  V.matCasa = function (baja, sinZocalo) {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.96 });
    return V.parchear(m, 'casa_' + (baja ? 'b' : 'a') + (sinZocalo ? '_f' : ''), V.MW_V.concat([['#include <common>', '#include <common>\nvarying vec3 vLoc, vMed; varying float vAz;'], ['#include <fog_vertex>', `#include <fog_vertex>
        #ifdef USE_INSTANCING
        vec3 esc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vLoc = position * esc; vMed = esc * 0.5; vAz = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.291);
        #endif`]]), [
      ['#include <common>', '#include <common>\n' + V.GLSL_PIEDRA + '\nuniform sampler2D tEn; varying vec3 vLoc, vMed; varying float vAz; vec3 relS;'],
      ['#include <color_fragment>', `#include <color_fragment>
        vec3 nw = normalize(cross(dFdx(vMw), dFdy(vMw))); float h = vLoc.y - 1.6, a1; vec2 q = plano(vMw, nw);
        float en = dot(texture2D(tEn, q / 3.0).rgb, vec3(0.333)) / 0.085, g = texture2D(tRu, q / 6.5).r, g2 = texture2D(tRu, vec2(q.x / 2.2, q.y / 17.0)).g;
        // Paleta variada de casas griegas: cal blanca envejecida, crema, ocre cálido y adobe terroso
        vec3 tA = mix(vec3(0.58, 0.45, 0.31), vec3(0.76, 0.69, 0.55), smoothstep(0.0, 0.65, vAz));
        vec3 tono = mix(tA, vec3(0.70, 0.56, 0.41), smoothstep(0.65, 1.0, vAz));
        vec3 c = tono * clamp(en, 0.64, 1.36) * (0.87 + 0.24 * g) * (1.0 - 0.18 * smoothstep(0.55, 0.9, g2) * smoothstep(0.0, 2.5, h));
        relS = vec3((g - 0.5) * 0.18, (g2 - 0.5) * 0.14, 0.0);
        ${sinZocalo ? `c *= 0.86 + 0.14 * smoothstep(0.0, 0.8, vLoc.y);` : `
        c *= 0.74 + 0.26 * smoothstep(0.0, 1.05, h);                                         // salpicaduras y humedad junto al suelo
        c *= 1.0 - 0.22 * smoothstep(vMed.y * 2.0 - 0.65, vMed.y * 2.0, vLoc.y);             // sombra suave bajo el alero
        vec3 rr; vec3 pz = piedra1(vMw, nw, 1.3, rr, a1); float zoc = 1.0 - smoothstep(0.46, 0.56, h + (g - 0.5) * 0.14);
        c = mix(c, vec3(0.47, 0.44, 0.38) * pz * (0.58 + 0.42 * a1), zoc); relS = mix(relS, rr * 1.65, zoc);
        float px = vLoc.x - (vAz - 0.5) * vMed.x, puerta = step(vMed.z - 0.03, vLoc.z) * step(abs(px), 0.52) * step(h, 1.92) * step(0.0, h);
        ${baja ? '' : 'puerta *= smoothstep(195.0, 245.0, vViewPosition.z);'}
        c = mix(c, vec3(0.15, 0.10, 0.06) * (0.7 + 0.6 * texture2D(tRu, vec2(px * 3.0, h / 5.0)).r), puerta);`}
        diffuseColor.rgb *= c;`],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(relS, 0.0)).xyz * 1.25);'],
    ], Object.assign({ tEn: { value: V.textura(T + 'enlucido.webp', { color: true, medio: 'rgb(85,70,45)' }) } }, U));
  };
  // Copias con dos niveles de detalle: «nombre» cerca de la cámara y «nombreb» (muy ligera) lejos
  const o3 = new THREE.Object3D();
  V.copiasLOD = function (nombre, L, radio) {
    const g = new THREE.Group(), cap = ['', 'b'].map(s => V.copias(nombre + s, L)); cap.forEach(c => g.add(c)); let ux = 1e9, uz = 0, uy = 0;
    L.forEach(l => { o3.position.fromArray(l.p); o3.rotation.set(...(l.e || [0, l.ry || 0, 0])); if (Array.isArray(l.s)) o3.scale.fromArray(l.s); else o3.scale.setScalar(l.s || 1); o3.updateMatrix(); l.m = o3.matrix.toArray(); });
    V.ctx.antesDeDibujar.push(() => {
      if (!V.visible(g)) return; const c = V.ctx.camera.position; if (Math.hypot(c.x - ux, c.y - uy, c.z - uz) < radio * 0.05) return; ux = c.x; uy = c.y; uz = c.z;
      cap.forEach((q, k) => q.children.forEach(m => { let n = 0; for (const l of L) if ((Math.hypot(l.p[0] - ux, l.p[1] - uy, l.p[2] - uz) < radio) === (k === 0)) m.instanceMatrix.array.set(l.m, n++ * 16); m.count = n; m.instanceMatrix.needsUpdate = true; }));
    });
    return g;
  };
  V.sombras = (o, si) => { o.traverse(m => { if (m.isMesh) { m.castShadow = si !== false; m.receiveShadow = true; } }); return o; };
  // Une geometrías sin índice (posición y normal)
  V.unir = function (lista) {
    let n = 0; const L = lista.map(g => g.index ? g.toNonIndexed() : g); L.forEach(g => { n += g.attributes.position.count; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0;
    L.forEach(g => { P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
  };
  // Prisma con talud: base (ax × az), alto h, los muros se meten «t» por metro
  V.talud = function (ax, az, h, t, x, y, z, giro) {
    const g = new THREE.BoxGeometry(ax, h, az, 1, 1, 1).toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) - Math.sign(p.getX(i)) * h * t, p.getY(i), p.getZ(i) - Math.sign(p.getZ(i)) * h * t);
    g.translate(0, h / 2, 0); g.computeVertexNormals(); if (giro) g.rotateY(giro); g.translate(x || 0, y || 0, z || 0); return g;
  };
})(window.ATENAS);
