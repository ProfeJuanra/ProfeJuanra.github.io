// Hierba alrededor de la cámara y olivos realistas fuera del caserío (solo en calidad alta).
// Son relleno/hipótesis: la vegetación concreta y la colocación de los olivos no están documentadas.
(function (V) {
  'use strict';
  // Manojo de gramíneas mediterráneas: «n» briznas arqueadas y afiladas que nacen agrupadas en una pequeña cepa
  function mata(n, ancho, semilla) {
    const r = V.semilla(semilla), P = [], C = [], N = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + (r() - 0.5) * 0.7, rad0 = 0.02 + r() * 0.11;
      const ox = Math.cos(a) * rad0, oz = Math.sin(a) * rad0;
      const inc = 0.24 + r() * 0.50, h = 0.42 + r() * 0.58, w = ancho * (0.75 + r() * 0.65);
      const dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w, seg = 2;
      for (let s = 0; s < seg; s++) {
        const t0 = s / seg, t1 = (s + 1) / seg, c0 = t0 * t0 * inc, c1 = t1 * t1 * inc, e0 = 1 - t0 * 0.78, e1 = 1 - t1 * 0.92;
        const y0 = t0 * h * (1 - 0.18 * t0 * inc), y1 = t1 * h * (1 - 0.18 * t1 * inc);
        const A = [ox + dx * c0 - px * e0, y0, oz + dz * c0 - pz * e0], B = [ox + dx * c0 + px * e0, y0, oz + dz * c0 + pz * e0];
        const Cc = [ox + dx * c1 + px * e1, y1, oz + dz * c1 + pz * e1], D = [ox + dx * c1 - px * e1, y1, oz + dz * c1 - pz * e1];
        P.push(...A, ...B, ...Cc, ...A, ...Cc, ...D);
        for (const t of [t0, t0, t1, t0, t1, t1]) {
          const v = 0.42 + 0.58 * t;
          C.push(v * (0.95 + 0.08 * t), v * (0.94 + 0.06 * t), v * (0.80 + 0.06 * t));
          N.push(dx * 0.32, 0.92, dz * 0.32);
        }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
  }

  // ---------- Ruido Simplex 3D determinista (deformación orgánica de corteza y hojas) ----------
  function crearSimplex(sem) {
    const r = V.semilla(sem), p = new Uint8Array(256), perm = new Uint8Array(512), perm12 = new Uint8Array(512);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; perm12[i] = perm[i] % 12; }
    const G3 = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
    const F3 = 1 / 3, U3 = 1 / 6;
    return function (xin, yin, zin) {
      const s = (xin + yin + zin) * F3, i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s);
      const t = (i + j + k) * U3, x0 = xin - (i - t), y0 = yin - (j - t), z0 = zin - (k - t);
      let i1, j1, k1, i2, j2, k2;
      if (x0 >= y0) { if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; } }
      else { if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } }
      const x1 = x0 - i1 + U3, y1 = y0 - j1 + U3, z1 = z0 - k1 + U3;
      const x2 = x0 - i2 + 2 * U3, y2 = y0 - j2 + 2 * U3, z2 = z0 - k2 + 2 * U3;
      const x3 = x0 - 1 + 0.5, y3 = y0 - 1 + 0.5, z3 = z0 - 1 + 0.5;
      const ii = i & 255, jj = j & 255, kk = k & 255;
      const contrib = (x, y, z, gi) => { let tt = 0.6 - x * x - y * y - z * z; if (tt < 0) return 0; tt *= tt; const g = G3[gi]; return tt * tt * (g[0] * x + g[1] * y + g[2] * z); };
      return 32 * (
        contrib(x0, y0, z0, perm12[ii + perm[jj + perm[kk]]]) +
        contrib(x1, y1, z1, perm12[ii + i1 + perm[jj + j1 + perm[kk + k1]]]) +
        contrib(x2, y2, z2, perm12[ii + i2 + perm[jj + j2 + perm[kk + k2]]]) +
        contrib(x3, y3, z3, perm12[ii + 1 + perm[jj + 1 + perm[kk + 1]]])
      );
    };
  }

  // ---------- Olivos orgánicos (hipótesis, solo en calidad alta) ----------
  // Tres arquetipos de olivo mediterráneo: tronco nudoso con raíces en la base y ramas fractales asimétricas
  // (CatmullRomCurve3 + TubeGeometry de radio variable + ruido Simplex); ramilletes tupidos en <canvas> con haz
  // oliva y envés plateado; iluminación volumétrica de copa por instancia; tres niveles de detalle (LOD).
  function construirOlivos(ctx) {
    const nz = crearSimplex(409), v3 = (x, y, z) => new THREE.Vector3(x, y, z);

    // Tubo orgánico con CatmullRomCurve3 + TubeGeometry de radio variable y corteza deformada por ruido Simplex
    function tubo(pts, r0, r1, segs, lados, acanalado) {
      const cur = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cur, segs, 1, lados, false);
      const pos = g.attributes.position, uv = g.attributes.uv, c = v3(), v = v3(), col = new Float32Array(pos.count * 3);
      const largo = cur.getLength(), vueltas = Math.max(1, Math.round(r0 * 7));
      for (let i = 0; i <= segs; i++) {
        const t = i / segs; cur.getPointAt(t, c);
        const flare = acanalado && t < 0.30 ? r0 * 0.42 * Math.pow(1 - t / 0.30, 2) : 0;
        const rBase = r0 + (r1 - r0) * Math.pow(t, 0.78) + flare;
        const som = 0.74 + 0.26 * Math.min(1, t * 1.45);
        for (let j = 0; j <= lados; j++) {
          const k = i * (lados + 1) + j, a = j / lados * Math.PI * 2;
          v.fromBufferAttribute(pos, k).sub(c);
          const surco = acanalado ? 0.14 * Math.sin(a * 4 + t * 5.8) + 0.06 * Math.cos(a * 2 - t * 3.1) : 0;
          const r = rBase * (1 + surco + 0.17 * nz(v.x * 4.5 + c.x * 1.4, v.y * 4.5 + c.y * 1.3, v.z * 4.5 + c.z * 1.4));
          v.multiplyScalar(Math.max(0.014, r)).add(c);
          pos.setXYZ(k, v.x, v.y, v.z);
          uv.setXY(k, (j / lados) * vueltas, t * largo * 0.85);
          col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = som;
        }
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.computeVertexNormals();
      return g;
    }

    function unirIndexadas(gs) {
      let nv = 0, ni = 0;
      gs.forEach(g => { nv += g.attributes.position.count; ni += g.index.count; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
      let ov = 0, oi = 0;
      gs.forEach(g => {
        P.set(g.attributes.position.array, ov * 3);
        N.set(g.attributes.normal.array, ov * 3);
        U.set(g.attributes.uv.array, ov * 2);
        C.set(g.attributes.color.array, ov * 3);
        const gi = g.index.array;
        for (let k = 0; k < gi.length; k++) I[oi + k] = gi[k] + ov;
        ov += g.attributes.position.count; oi += gi.length;
      });
      const r = new THREE.BufferGeometry();
      r.setAttribute('position', new THREE.BufferAttribute(P, 3));
      r.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      r.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      r.setAttribute('color', new THREE.BufferAttribute(C, 3));
      r.setIndex(new THREE.BufferAttribute(I, 1));
      return r;
    }

    // ---------- Texturas procedimentales en <canvas> (corteza grisácea y ramillete tupido de olivo) ----------
    const rt = V.semilla(431);
    const lienzo = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
    const texCanvas = (c, srgb, repite) => {
      const t = new THREE.CanvasTexture(c);
      if (srgb) t.encoding = THREE.sRGBEncoding;
      if (repite) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); }
      t.anisotropy = V.anisotropia || 4;
      return t;
    };

    // Corteza de olivo viejo: gris ceniza plateado con fisuras retorcidas profundas y líquenes sutiles
    const trazosCor = [];
    for (let i = 0; i < 280; i++) trazosCor.push([rt(), rt(), 0.10 + rt() * 0.30, (rt() - 0.5) * 0.09, (rt() - 0.5) * 0.09, 1.1 + rt() * 3.0, rt()]);
    const liquenes = [];
    for (let i = 0; i < 28; i++) liquenes.push([rt(), rt(), 0.02 + rt() * 0.045]);
    const cCorCol = lienzo(256, 256, (g, w, h) => {
      g.fillStyle = '#8b8375'; g.fillRect(0, 0, w, h);
      for (const [fx, fy, fl, d1, d2, lw, k] of trazosCor) {
        const x = fx * w, y = fy * h, l = fl * h;
        g.strokeStyle = k < 0.38 ? 'rgba(42,36,29,0.62)' : k < 0.78 ? 'rgba(182,176,162,0.48)' : 'rgba(116,108,95,0.52)';
        g.lineWidth = lw;
        for (const ox of [0, w, -w]) for (const oy of [0, -h]) {
          g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + d1 * w, y + oy + l / 3, x + ox + d2 * w, y + oy + l * 0.66, x + ox + d1 * w * 0.5, y + oy + l); g.stroke();
        }
      }
      g.fillStyle = 'rgba(154,160,136,0.18)';
      for (const [fx, fy, fr] of liquenes) { g.beginPath(); g.ellipse(fx * w, fy * h, fr * w, fr * h * 0.65, 0.3, 0, Math.PI * 2); g.fill(); }
    });
    const cCorBump = lienzo(256, 256, (g, w, h) => {
      g.fillStyle = '#888888'; g.fillRect(0, 0, w, h);
      for (const [fx, fy, fl, d1, d2, lw, k] of trazosCor) {
        const x = fx * w, y = fy * h, l = fl * h;
        g.strokeStyle = k < 0.48 ? 'rgba(18,18,18,0.78)' : 'rgba(228,228,228,0.46)';
        g.lineWidth = lw;
        for (const ox of [0, w, -w]) for (const oy of [0, -h]) {
          g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + d1 * w, y + oy + l / 3, x + ox + d2 * w, y + oy + l * 0.66, x + ox + d1 * w * 0.5, y + oy + l); g.stroke();
        }
      }
    });
    const cCorRug = lienzo(256, 256, (g, w, h) => {
      g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
      for (const [fx, fy, fl, d1, d2, lw, k] of trazosCor) {
        const x = fx * w, y = fy * h, l = fl * h;
        g.strokeStyle = k < 0.45 ? 'rgba(255,255,255,0.6)' : 'rgba(195,195,195,0.5)';
        g.lineWidth = lw;
        for (const ox of [0, w, -w]) for (const oy of [0, -h]) {
          g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + d1 * w, y + oy + l / 3, x + ox + d2 * w, y + oy + l * 0.66, x + ox + d1 * w * 0.5, y + oy + l); g.stroke();
        }
      }
    });
    const tCorCol = texCanvas(cCorCol, true, true), tCorBump = texCanvas(cCorBump, false, true), tCorRug = texCanvas(cCorRug, false, true);
    const matCorteza = new THREE.MeshStandardMaterial({ map: tCorCol, bumpMap: tCorBump, bumpScale: 0.045, roughnessMap: tCorRug, roughness: 0.94, vertexColors: true });

    // Ramillete tupido y bifurcado de olivo en <canvas>: 4 brotes finos con ~42 hojas lanceoladas superpuestas
    // en tres capas de profundidad (fondo umbrío, haz verde grisáceo, envés plateado al sol), sin aspecto de helecho.
    const brotes = [
      [[0.50, 0.95], [0.49, 0.66], [0.46, 0.36], [0.44, 0.14]],
      [[0.49, 0.72], [0.33, 0.54], [0.19, 0.36]],
      [[0.50, 0.68], [0.68, 0.52], [0.82, 0.34]],
      [[0.48, 0.46], [0.64, 0.28], [0.74, 0.16]],
      [[0.47, 0.48], [0.31, 0.30], [0.22, 0.17]],
    ];
    const hojasSpec = [];
    for (let capa = 0; capa < 3; capa++) {
      const nCapa = capa === 0 ? 15 : capa === 1 ? 16 : 13;
      for (let i = 0; i < nCapa; i++) {
        const br = brotes[Math.floor(rt() * brotes.length)], idx = Math.min(br.length - 2, Math.floor(rt() * (br.length - 1)));
        const u = rt(), bx = br[idx][0] + (br[idx + 1][0] - br[idx][0]) * u, by = br[idx][1] + (br[idx + 1][1] - br[idx][1]) * u;
        const dx = br[idx + 1][0] - br[idx][0], dy = br[idx + 1][1] - br[idx][1];
        const angBase = Math.atan2(dx, -dy);
        const lado = (i % 2 ? 1 : -1) * (0.45 + rt() * 1.15);
        const off = 0.03 + rt() * 0.075;
        const x = Math.max(0.11, Math.min(0.89, bx + Math.sin(angBase + lado) * off + (rt() - 0.5) * 0.05));
        const y = Math.max(0.11, Math.min(0.87, by - Math.cos(angBase + lado) * off + (rt() - 0.5) * 0.05));
        const ang = angBase + lado + (rt() - 0.5) * 0.55;
        const rxH = 0.028 + rt() * 0.013, ryH = 0.095 + rt() * 0.042;
        hojasSpec.push([x, y, ang, rxH, ryH, capa, rt()]);
      }
    }
    const paletas = [
      ['#37442a', '#415032', '#495838', '#3c4a2e'],   // capa interior más umbría
      ['#4e5f3d', '#5a6b48', '#627350', '#485738'],   // haz verde oliva grisáceo
      ['#7f8e70', '#92a084', '#a1ae94', '#6d7c5d'],   // envés plateado característico del olivo
    ];
    function dibujaHoja(g, x, y, ang, rxH, ryH) {
      g.save(); g.translate(x, y); g.rotate(ang);
      g.beginPath();
      g.moveTo(0, ryH);
      g.quadraticCurveTo(rxH * 1.32, ryH * 0.12, 0, -ryH);
      g.quadraticCurveTo(-rxH * 1.32, ryH * 0.12, 0, ryH);
      g.closePath();
    }
    const cHojaCol = lienzo(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#6c6252'; g.lineCap = 'round';
      for (let bi = 0; bi < brotes.length; bi++) {
        const br = brotes[bi]; g.lineWidth = bi === 0 ? 4.2 : 2.6;
        g.beginPath(); br.forEach((pt, idx) => idx ? g.lineTo(pt[0] * w, pt[1] * h) : g.moveTo(pt[0] * w, pt[1] * h)); g.stroke();
      }
      for (const [fx, fy, ang, rxH, ryH, capa, k] of hojasSpec) {
        const pal = paletas[capa], base = pal[Math.floor(k * pal.length)];
        dibujaHoja(g, fx * w, fy * h, ang, rxH * w, ryH * h);
        const gr = g.createLinearGradient(0, ryH * h, 0, -ryH * h);
        gr.addColorStop(0, capa === 0 ? '#2c3721' : base);
        gr.addColorStop(0.55, base);
        gr.addColorStop(1, capa === 2 ? '#b4bfa8' : base);
        g.fillStyle = gr; g.fill();
        g.strokeStyle = capa === 2 ? 'rgba(210,218,198,0.52)' : 'rgba(165,176,148,0.34)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(0, ryH * h * 0.78); g.lineTo(0, -ryH * h * 0.72); g.stroke();
        g.restore();
      }
    });
    const cHojaBump = lienzo(256, 256, (g, w, h) => {
      g.fillStyle = '#585858'; g.fillRect(0, 0, w, h);
      for (const [fx, fy, ang, rxH, ryH, capa] of hojasSpec) {
        dibujaHoja(g, fx * w, fy * h, ang, rxH * w, ryH * h);
        g.fillStyle = capa === 0 ? '#787878' : capa === 1 ? '#a4a4a4' : '#cccccc'; g.fill();
        g.strokeStyle = '#ececec'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(0, ryH * h * 0.78); g.lineTo(0, -ryH * h * 0.72); g.stroke();
        g.restore();
      }
    });
    const cHojaRug = lienzo(256, 256, (g, w, h) => {
      g.fillStyle = '#cccccc'; g.fillRect(0, 0, w, h);
      for (const [fx, fy, ang, rxH, ryH, capa] of hojasSpec) {
        dibujaHoja(g, fx * w, fy * h, ang, rxH * w, ryH * h);
        g.fillStyle = capa === 2 ? '#e0e0e0' : '#a6a6a6'; g.fill();
        g.restore();
      }
    });
    const tHojaCol = texCanvas(cHojaCol, true, false), tHojaBump = texCanvas(cHojaBump, false, false), tHojaRug = texCanvas(cHojaRug, false, false);

    // Material de hoja: para Nivel 0 mezcla la normal local con la normal volumétrica de copa (aNorm)
    function crearMatHoja(nivel) {
      const esInst = nivel === 0;
      const m = new THREE.MeshStandardMaterial({
        map: tHojaCol, bumpMap: tHojaBump, bumpScale: 0.016, roughnessMap: tHojaRug, roughness: 0.80,
        alphaTest: 0.40, side: THREE.DoubleSide, vertexColors: !esInst,
      });
      const vertPatch = esInst ? [
        ['#include <common>', '#include <common>\nattribute vec3 aNorm;'],
        ['#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal = normalize(mix(normalize(transformedNormal), normalize((viewMatrix * vec4(aNorm, 0.0)).xyz), 0.82));'],
      ] : null;
      return V.parchear(m, 'hojaOlivoN' + nivel, vertPatch, [
        ['#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1.0 : -1.0; vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;'],
        ['#include <lights_fragment_end>', `#include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
            reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.96, 1.03, 0.84) * directionalLights[0].color * (0.06 + 0.12 * pow(max(-dot(normalize(vViewPosition), directionalLights[0].direction), 0.0), 3.0));
          #endif`]
      ]);
    }
    const matHojaInst = crearMatHoja(0), matHojaLig = crearMatHoja(1);
    const depthHoja = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tHojaCol, alphaTest: 0.40, side: THREE.DoubleSide });

    // Geometría de una ramita curvada con vértices deformados por ruido Simplex
    function geoHoja(tam, semZ) {
      const g = new THREE.PlaneGeometry(tam, tam, 1, 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        p.setZ(i, 0.28 * x * x / tam + 0.12 * tam * nz(x * 7.2, y * 7.2, semZ || 0.7));
      }
      g.translate(0, tam * 0.42, 0);
      g.computeVertexNormals();
      return g;
    }

    // ---------- Tres arquetipos de olivo mediterráneo (viejo abierto, erguido, compacto) ----------
    const SPECS = [
      { sem: 419, alto: 1.48, rTr: 0.37, rx: 3.15, ry: 1.58, nPrim: 4, abre: 1.02, sube: 0.46, nHojas: 540, tamF: 0.86, tamL: 1.48 },
      { sem: 733, alto: 1.78, rTr: 0.32, rx: 2.75, ry: 1.82, nPrim: 3, abre: 0.86, sube: 0.60, nHojas: 520, tamF: 0.84, tamL: 1.44 },
      { sem: 991, alto: 1.24, rTr: 0.30, rx: 2.55, ry: 1.50, nPrim: 4, abre: 0.94, sube: 0.52, nHojas: 500, tamF: 0.82, tamL: 1.40 },
    ];

    function crearArquetipo(sp, idxTipo) {
      const rq = V.semilla(sp.sem), cy = sp.alto + 1.42;
      const pT = [];
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        pT.push(v3(
          Math.sin(t * 2.7 + idxTipo) * 0.30 * t + (rq() - 0.5) * 0.22 * t,
          -0.36 + (sp.alto + 0.36) * t,
          Math.cos(t * 2.3 + idxTipo * 1.4) * 0.22 * t + (rq() - 0.5) * 0.22 * t
        ));
      }
      const ramasF = [tubo(pT, sp.rTr * 1.32, sp.rTr * 0.74, 9, 8, true)];
      const ramasL = [tubo(pT, sp.rTr * 1.32, sp.rTr * 0.74, 4, 5, true)];

      // Raíces/contrafuertes en la base agarrando el terreno
      const nRaiz = 3 + (idxTipo === 0 ? 1 : 0);
      for (let i = 0; i < nRaiz; i++) {
        const a = i / nRaiz * Math.PI * 2 + rq() * 0.85, lR = sp.rTr * (1.7 + rq() * 0.75);
        const ptsR = [
          v3(pT[1].x * 0.6 + Math.cos(a) * sp.rTr * 0.45, 0.38 + rq() * 0.16, pT[1].z * 0.6 + Math.sin(a) * sp.rTr * 0.45),
          v3(Math.cos(a) * lR * 0.62, 0.06 + rq() * 0.08, Math.sin(a) * lR * 0.62),
          v3(Math.cos(a) * lR, -0.34, Math.sin(a) * lR),
        ];
        ramasF.push(tubo(ptsR, sp.rTr * 0.46, sp.rTr * 0.16, 4, 5, false));
      }

      const lobulos = [];
      const top = pT[4];
      function ramificar(ini, dir, largo, rad, niv) {
        const pts = [ini.clone()]; let p = ini.clone(), d = dir.clone();
        const pasos = niv === 0 ? 4 : 3;
        for (let i = 0; i < pasos; i++) {
          d.add(v3((rq() - 0.5) * 0.85, (rq() - 0.32) * 0.36 + (niv === 0 && i > 1 ? 0.18 : 0), (rq() - 0.5) * 0.85)).normalize();
          p = p.clone().addScaledVector(d, largo / pasos);
          pts.push(p);
        }
        // Recoger los extremos finos dentro del volumen de follaje para que no asomen palos cortados
        if (niv >= 2 || rad < 0.036) {
          ramasF.push(tubo(pts, rad, Math.max(0.016, rad * 0.42), 3, 4, false));
          lobulos.push({ c: p.clone().addScaledVector(d, 0.25).add(v3(0, 0.20, 0)), r: 1.08 + rq() * 0.52 });
          return;
        }
        ramasF.push(tubo(pts, rad, rad * 0.55, niv === 0 ? 6 : 4, niv === 0 ? 6 : 4, false));
        if (niv === 0) ramasL.push(tubo(pts, rad, rad * 0.55, 3, 4, false));
        const hijos = niv === 0 ? 3 : 2;
        for (let k = 0; k < hijos; k++) {
          const a = k / hijos * Math.PI * 2 + rq() * 1.45, ab = 0.56 + rq() * 0.52;
          const nd = d.clone().multiplyScalar(0.54).add(v3(Math.cos(a) * ab, 0.20 + rq() * 0.36, Math.sin(a) * ab)).normalize();
          // Nacer algo escalonado en la rama madre para romper la simetría en «V»
          const origen = pts[Math.max(1, pts.length - 1 - (k === 0 && niv === 0 ? 1 : 0))];
          ramificar(origen, nd, largo * (0.58 + rq() * 0.16), rad * 0.56, niv + 1);
        }
      }
      for (let i = 0; i < sp.nPrim; i++) {
        const a = i / sp.nPrim * Math.PI * 2 + (rq() - 0.5) * 0.75;
        const dir = v3(Math.cos(a) * (sp.abre + (rq() - 0.5) * 0.25), sp.sube + (rq() - 0.5) * 0.24, Math.sin(a) * (sp.abre + (rq() - 0.5) * 0.25)).normalize();
        const nac = i === 0 ? pT[3].clone().lerp(top, 0.55) : top.clone().add(v3(0, -0.06 - rq() * 0.12, 0));
        ramificar(nac, dir, 1.48 + rq() * 0.38, sp.rTr * (0.54 + rq() * 0.08), 0);
      }
      // Cojines centrales y superiores que completan una copa mediterránea mullida con claros naturales
      lobulos.push(
        { c: v3(top.x + (rq() - 0.5) * 0.5, cy + sp.ry * 0.44, top.z + (rq() - 0.5) * 0.5), r: 1.32 },
        { c: v3(top.x + (rq() - 0.5) * 1.1, cy + sp.ry * 0.18, top.z + (rq() - 0.5) * 1.1), r: 1.24 }
      );
      const geoMaderaF = unirIndexadas(ramasF), geoMaderaL = unirIndexadas(ramasL);

      // Ramilletes individuales por olivo con normales volumétricas de copa y sombreado interior
      const hojasM = [], hojasC = [], hojasN = [];
      const q = new THREE.Quaternion(), qG = new THREE.Quaternion(), Y = v3(0, 1, 0), p = v3(), d = v3(), w = v3(), sc = v3(), m4 = new THREE.Matrix4();
      const pesos = lobulos.map(l => l.r * l.r); let sumP = 0; pesos.forEach(v => { sumP += v; });
      const c0 = v3(top.x, cy - sp.ry * 0.32, top.z);
      lobulos.forEach((l, li) => {
        const m = Math.max(14, Math.round(sp.nHojas * pesos[li] / sumP));
        for (let i = 0; i < m && hojasM.length < sp.nHojas; i++) {
          const yy = 1 - 2 * (i + rq()) / m, aa = i * 2.39996 + rq() * 0.9, kk = Math.sqrt(Math.max(0, 1 - yy * yy));
          d.set(Math.cos(aa) * kk, yy * 0.74, Math.sin(aa) * kk);
          if (yy < -0.55 && rq() < 0.45) continue;
          const rr = l.r * (0.36 + 0.58 * Math.sqrt(rq()));
          p.copy(l.c).addScaledVector(d, rr);
          w.copy(d).add(v3((rq() - 0.5) * 1.6, (rq() - 0.35) * 1.1, (rq() - 0.5) * 1.6)).normalize();
          q.setFromUnitVectors(Y, w).multiply(qG.setFromAxisAngle(Y, rq() * Math.PI * 2));
          const e = 0.78 + rq() * 0.50;
          m4.compose(p, q, sc.set(e, e, e));
          hojasM.push(m4.clone());
          const fuera = Math.min(1, Math.hypot((p.x - c0.x) / (sp.rx + 0.65), (p.y - cy) / (sp.ry + 0.85), (p.z - c0.z) / (sp.rx + 0.65)));
          const altRel = Math.max(-1, Math.min(1, (p.y - cy) / (sp.ry + 0.9)));
          const luz = (0.50 + 0.62 * Math.pow(fuera, 1.35)) * (0.84 + 0.26 * altRel) * (0.90 + rq() * 0.20);
          const plata = rq() < 0.42 ? 1.06 : 0.96;
          hojasC.push([luz * (0.94 + rq() * 0.06), luz * (0.98 + rq() * 0.05), luz * 0.93 * plata]);
          const no = p.clone().sub(c0); no.y *= 1.25; no.normalize().multiplyScalar(0.68).addScaledVector(d, 0.48).normalize();
          hojasN.push(no);
        }
      });
      const nhReal = hojasM.length;
      const geoHojaF = geoHoja(sp.tamF, 0.7 + idxTipo * 1.3);

      // Copa ligera (Nivel 1): ~105 ramilletes más grandes en una sola malla con normales volumétricas
      const geoHojaBaseL = geoHoja(sp.tamL, 0.7 + idxTipo * 1.3), LP = [], LN = [], LU = [], LC = [], vv = v3(), giL = geoHojaBaseL.index.array;
      for (let i = 0; i < nhReal; i += 5) {
        const h = hojasM[i], c = hojasC[i], n = hojasN[i];
        for (const j of giL) {
          vv.fromBufferAttribute(geoHojaBaseL.attributes.position, j).applyMatrix4(h);
          LP.push(vv.x, vv.y, vv.z);
          LN.push(n.x, n.y, n.z);
          LU.push(geoHojaBaseL.attributes.uv.getX(j), geoHojaBaseL.attributes.uv.getY(j));
          LC.push(c[0], c[1], c[2]);
        }
      }
      const geoFollajeL = new THREE.BufferGeometry();
      geoFollajeL.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
      geoFollajeL.setAttribute('normal', new THREE.Float32BufferAttribute(LN, 3));
      geoFollajeL.setAttribute('uv', new THREE.Float32BufferAttribute(LU, 2));
      geoFollajeL.setAttribute('color', new THREE.Float32BufferAttribute(LC, 3));

      return { sp, cy, geoMaderaF, geoMaderaL, geoHojaF, geoFollajeL, hojasM, hojasC, hojasN, nhReal };
    }

    const ARQS = SPECS.map((sp, i) => crearArquetipo(sp, i));
    const nTipos = ARQS.length;

    // ---------- Atlas de láminas lejanas (768×256: 3 celdas, una por arquetipo, iluminadas con normal volumétrica) ----------
    const anLam = 9.4, y0Lam = -0.36, alLam = 6.9;
    const rtLam = new THREE.WebGLRenderTarget(256 * nTipos, 256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, encoding: THREE.sRGBEncoding });
    {
      const rdr = ctx.renderer, colAnt = rdr.getClearColor(new THREE.Color()).clone(), alAnt = rdr.getClearAlpha();
      const tonoAnt = rdr.toneMapping, somAnt = rdr.shadowMap.enabled;
      rdr.toneMapping = THREE.NoToneMapping; rdr.shadowMap.enabled = false;
      rdr.setRenderTarget(rtLam); rdr.setClearColor(0x5d6a49, 0); rdr.clear();
      rdr.setScissorTest(true);
      const camL = new THREE.OrthographicCamera(-anLam / 2, anLam / 2, y0Lam + alLam, y0Lam, 0.1, 60);
      camL.position.set(0, 0, 25);
      const mBakeMad = new THREE.MeshLambertMaterial({ map: tCorCol, vertexColors: true });
      const mBakeHoj = new THREE.MeshLambertMaterial({ map: tHojaCol, alphaTest: 0.32, side: THREE.DoubleSide, vertexColors: true });
      ARQS.forEach((A, idx) => {
        const escL = new THREE.Scene();
        escL.add(new THREE.HemisphereLight(0xe0ebf4, 0xc9b38c, 1.02));
        const dl = new THREE.DirectionalLight(0xfff1dc, 1.10); dl.position.set(16, 22, 14); escL.add(dl);
        escL.add(new THREE.Mesh(A.geoMaderaF, mBakeMad));
        // Follaje completo unido con normales volumétricas para un horneado fiel y esponjoso
        const gBase = A.geoHojaF, BP = [], BN = [], BU = [], BC = [], bv = v3(), gi = gBase.index.array;
        for (let i = 0; i < A.nhReal; i++) {
          const h = A.hojasM[i], c = A.hojasC[i], n = A.hojasN[i];
          for (const j of gi) {
            bv.fromBufferAttribute(gBase.attributes.position, j).applyMatrix4(h);
            BP.push(bv.x, bv.y, bv.z); BN.push(n.x, n.y, n.z);
            BU.push(gBase.attributes.uv.getX(j), gBase.attributes.uv.getY(j));
            BC.push(c[0], c[1], c[2]);
          }
        }
        const gBake = new THREE.BufferGeometry();
        gBake.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3));
        gBake.setAttribute('normal', new THREE.Float32BufferAttribute(BN, 3));
        gBake.setAttribute('uv', new THREE.Float32BufferAttribute(BU, 2));
        gBake.setAttribute('color', new THREE.Float32BufferAttribute(BC, 3));
        escL.add(new THREE.Mesh(gBake, mBakeHoj));
        rdr.setViewport(idx * 256, 0, 256, 256); rdr.setScissor(idx * 256, 0, 256, 256);
        rdr.render(escL, camL);
        gBake.dispose();
      });
      rdr.setScissorTest(false); rdr.setRenderTarget(null);
      rdr.setClearColor(colAnt, alAnt); rdr.toneMapping = tonoAnt; rdr.shadowMap.enabled = somAnt;
    }

    // ---------- Colocación fuera del caserío (hipótesis) ----------
    // El caserío acaba en radio 900 m desde (-230, -230); los olivos nacen a partir de 918 m en olivares y laderas suaves.
    const lista = [], rCol = V.semilla(407);
    const ocupPos = new Map(), claveCel = (x, z) => ((x / 10) | 0) + ',' + ((z / 10) | 0);
    function intentarOlivo(x, z, escalaBase) {
      const dCas = Math.hypot(x + 230, z + 230);
      if (dCas < 918 || dCas > 2050) return false;
      const y = V.altura(x, z);
      if (y < 14) return false;
      const pend = Math.abs(V.altura(x + 6, z) - y) + Math.abs(V.altura(x, z + 6) - y);
      if (pend > 1.95) return false;
      const cx = (x / 10) | 0, cz = (z / 10) | 0;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const arr = ocupPos.get((cx + dx) + ',' + (cz + dz));
        if (arr) for (const q2 of arr) if (Math.hypot(q2.x - x, q2.z - z) < 10.5) return false;
      }
      const nx = -(V.altura(x + 3, z) - V.altura(x - 3, z)) / 6, nzS = -(V.altura(x, z + 3) - V.altura(x, z - 3)) / 6;
      const tipo = Math.floor(rCol() * nTipos);
      const t = { x, y, z, tipo, r: rCol() * Math.PI * 2, s: (escalaBase || 1) * (0.86 + rCol() * 0.44), c: 0.88 + rCol() * 0.24, nx, nz: nzS, d: 0, mh: null, ch: null, nh: null };
      lista.push(t);
      const ck = claveCel(x, z); if (!ocupPos.has(ck)) ocupPos.set(ck, []); ocupPos.get(ck).push(t);
      return true;
    }

    // 1) Olivares en parcelas giradas como el parcelario del suelo (terreno.js)
    const ca = 0.8, sa = 0.6;
    for (let pu = -17; pu <= 15; pu++) for (let pv = -17; pv <= 15; pv++) {
      const hP = V.hash(pu * 13 + 7, pv * 19 - 5);
      if (hP < 0.62) continue;
      const u0 = pu * 140, v0 = pv * 140;
      const xc = ca * (u0 + 70) + sa * (v0 + 70), zc = -sa * (u0 + 70) + ca * (v0 + 70);
      const dP = Math.hypot(xc + 230, zc + 230);
      if (dP < 830 || dP > 2120) continue;
      const paso = dP < 1450 ? 25 : 33;
      for (let lu = 14; lu < 128; lu += paso) for (let lv = 14; lv < 128; lv += paso) {
        if (rCol() < 0.24) continue;
        const u = u0 + lu + (rCol() - 0.5) * 9.5, v = v0 + lv + (rCol() - 0.5) * 9.5;
        intentarOlivo(ca * u + sa * v, -sa * u + ca * v, 1.05);
      }
    }
    // 2) Pequeños rodales y olivos sueltos en el borde del campo (918-1350 m) para una transición orgánica
    for (let i = 0; i < 120; i++) {
      const ang = rCol() * Math.PI * 2, rad = 925 + rCol() * 440;
      const gx = -230 + Math.cos(ang) * rad, gz = -230 + Math.sin(ang) * rad;
      if (V.fbm(gx / 110, gz / 110) < -0.05) continue;
      const nRodal = 2 + ((rCol() * 4) | 0);
      for (let k = 0; k < nRodal; k++) intentarOlivo(gx + (rCol() - 0.5) * 36, gz + (rCol() - 0.5) * 36, 1.0);
    }

    // ---------- Mallas instanciadas por arquetipo (niveles 0 y 1) + lámina atlas y sombras (nivel 2) ----------
    const NT = lista.length, N0_T = 8, N1_T = 38;
    function inst(g, mat, n, nombre, sombra, conColor) {
      const m = new THREE.InstancedMesh(g, mat, Math.max(1, n));
      if (conColor) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3).fill(1), 3);
      m.count = 0; m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = sombra;
      m.name = nombre; m.userData.olivos = true;
      ctx.scene.add(m);
      return m;
    }

    const CAPAS = ARQS.map((A, idx) => {
      const gH = A.geoHojaF.clone();
      const aNorm = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, N0_T * A.nhReal) * 3), 3);
      gH.setAttribute('aNorm', aNorm);
      const mMadF = inst(A.geoMaderaF, matCorteza, N0_T, 'olivos-madera-alta-' + idx, true, false);
      const mHojF = inst(gH, matHojaInst, N0_T * A.nhReal, 'olivos-hojas-alta-' + idx, true, true);
      mHojF.customDepthMaterial = depthHoja;
      const mMadL = inst(A.geoMaderaL, matCorteza, N1_T, 'olivos-madera-media-' + idx, true, false);
      const mHojL = inst(A.geoFollajeL, matHojaLig, N1_T, 'olivos-hojas-media-' + idx, true, true);
      mHojL.customDepthMaterial = depthHoja;
      return { A, mMadF, mHojF, aNorm, mMadL, mHojL };
    });

    const geoLam = new THREE.PlaneGeometry(1, 1); geoLam.translate(0, 0.5, 0);
    const aTipo = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, NT)), 1);
    geoLam.setAttribute('aTipo', aTipo);
    const matLam = new THREE.MeshLambertMaterial({ map: rtLam.texture, alphaTest: 0.34, color: new THREE.Color(0.95, 0.96, 0.92) });
    V.parchear(matLam, 'laminaOlivoAtlas', [
      ['#include <common>', '#include <common>\nattribute float aTipo;'],
      ['#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_UV\n vUv.x = (vUv.x + aTipo) / ' + nTipos.toFixed(1) + ';\n#endif'],
      ['#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);'],
      ['#include <defaultnormal_vertex>', 'vec3 iz = instanceMatrix[3].xyz; vec3 ac = cameraPosition - iz; ac.y = 0.0; ac = normalize(ac + vec3(1e-4, 0.0, 0.0)); vec3 der = vec3(ac.z, 0.0, -ac.x); vec3 transformedNormal = normalize((viewMatrix * vec4(normalize(der * position.x * 1.2 + vec3(0.0, position.y * 1.2 + 0.28, 0.0) + ac * 0.45), 0.0)).xyz);'],
      ['#include <project_vertex>', `float esc = length(instanceMatrix[1].xyz); vec4 mvPosition = viewMatrix * vec4(iz + der * position.x * esc * ${anLam.toFixed(2)} + vec3(0.0, (position.y * ${alLam.toFixed(2)} + ${y0Lam.toFixed(2)}) * esc, 0.0), 1.0); gl_Position = projectionMatrix * mvPosition;`],
      ['#include <worldpos_vertex>', ''], ['#include <shadowmap_vertex>', '']
    ], [
      ['#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb /= max(diffuseColor.a, 0.32);']
    ]);
    const mLam = inst(geoLam, matLam, NT, 'olivos-lamina-lejos', false, true);

    // Sombra suave en el suelo para los olivos fuera del alcance de las sombras reales
    const cSom = lienzo(64, 64, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.48)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const gSom = new THREE.PlaneGeometry(1, 1); gSom.rotateX(-Math.PI / 2);
    const mSom = new THREE.InstancedMesh(gSom, new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cSom), transparent: true, opacity: 0.36, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    }), Math.max(1, NT));
    mSom.count = 0; mSom.frustumCulled = false; mSom.renderOrder = 1; mSom.name = 'olivos-sombra'; mSom.userData.olivos = true;
    ctx.scene.add(mSom);

    const triGeo = g => Math.round(g.index ? g.index.count / 3 : g.attributes.position.count / 3);
    V.OLIVOS_STATS = {
      totalArboles: NT,
      arquetipos: ARQS.map((A, i) => ({
        tipo: i,
        hojasPorArbol: A.nhReal,
        triMaderaAlta: triGeo(A.geoMaderaF),
        triHojaUnit: triGeo(A.geoHojaF),
        triArbolAlto: triGeo(A.geoMaderaF) + A.nhReal * triGeo(A.geoHojaF),
        triMaderaMedia: triGeo(A.geoMaderaL),
        triCopaMedia: triGeo(A.geoFollajeL),
        triArbolMedio: triGeo(A.geoMaderaL) + triGeo(A.geoFollajeL),
      })),
      triArbolLejos: triGeo(geoLam) + triGeo(gSom),
      maxN0: N0_T * nTipos, maxN1: N1_T * nTipos,
    };

    const mBase = new THREE.Matrix4(), mH = new THREE.Matrix4(), qR = new THREE.Quaternion(), qS = new THREE.Quaternion();
    const Y = v3(0, 1, 0), p3 = v3(), s3 = v3(), dS = v3(), nS = v3(), ultCam = v3(1e9, 0, 0);
    let horaAnt = -1;
    function baseMatriz(t) { return mBase.compose(p3.set(t.x, t.y, t.z), qR.setFromAxisAngle(Y, t.r), s3.setScalar(t.s)); }
    function prepararHojas(t, A) {
      if (t.mh) return;
      const nh = A.nhReal, cr = Math.cos(t.r), sr = Math.sin(t.r);
      t.mh = new Float32Array(nh * 16); t.ch = new Float32Array(nh * 3); t.nh = new Float32Array(nh * 3);
      baseMatriz(t);
      for (let i = 0; i < nh; i++) {
        mH.multiplyMatrices(mBase, A.hojasM[i]); mH.toArray(t.mh, i * 16);
        const c = A.hojasC[i]; t.ch[i * 3] = c[0] * t.c; t.ch[i * 3 + 1] = c[1] * t.c; t.ch[i * 3 + 2] = c[2] * t.c;
        const n = A.hojasN[i];
        t.nh[i * 3] = n.x * cr + n.z * sr; t.nh[i * 3 + 1] = n.y; t.nh[i * 3 + 2] = -n.x * sr + n.z * cr;
      }
    }

    const R0 = 115, R1 = 320;
    ctx.antesDeDibujar.push(() => {
      const cam = ctx.camera.position;
      if (cam.distanceToSquared(ultCam) < 25 && horaAnt === ctx.horaActual) return;
      ultCam.copy(cam); horaAnt = ctx.horaActual;
      for (const t of lista) t.d = Math.hypot(t.x - cam.x, t.y - cam.y, t.z - cam.z);
      lista.sort((a, b) => a.d - b.d);

      const sol = ctx.sol, alcSom = sol ? sol.shadow.camera.right * 0.9 : 80, obSom = sol ? sol.target.position : cam;
      if (sol) { dS.copy(sol.position).sub(sol.target.position).normalize(); mSom.material.opacity = 0.36 * Math.min(1, sol.intensity / 0.85); }

      const c0 = new Array(nTipos).fill(0), c1 = new Array(nTipos).fill(0);
      let c2 = 0, cs = 0;
      for (const t of lista) {
        const k = t.tipo, C = CAPAS[k], A = C.A;
        let niv = t.d < R0 && c0[k] < N0_T ? 0 : t.d < R1 && c1[k] < N1_T ? 1 : 2;
        if (niv === 0) {
          prepararHojas(t, A);
          baseMatriz(t); mBase.toArray(C.mMadF.instanceMatrix.array, c0[k] * 16);
          C.mHojF.instanceMatrix.array.set(t.mh, c0[k] * A.nhReal * 16);
          C.mHojF.instanceColor.array.set(t.ch, c0[k] * A.nhReal * 3);
          C.aNorm.array.set(t.nh, c0[k] * A.nhReal * 3);
          c0[k]++;
        } else if (niv === 1) {
          baseMatriz(t);
          mBase.toArray(C.mMadL.instanceMatrix.array, c1[k] * 16);
          mBase.toArray(C.mHojL.instanceMatrix.array, c1[k] * 16);
          C.mHojL.instanceColor.array[c1[k] * 3] = t.c; C.mHojL.instanceColor.array[c1[k] * 3 + 1] = t.c; C.mHojL.instanceColor.array[c1[k] * 3 + 2] = t.c;
          c1[k]++;
        } else {
          baseMatriz(t); mBase.toArray(mLam.instanceMatrix.array, c2 * 16);
          mLam.instanceColor.array[c2 * 3] = t.c; mLam.instanceColor.array[c2 * 3 + 1] = t.c; mLam.instanceColor.array[c2 * 3 + 2] = t.c;
          aTipo.array[c2] = k;
          c2++;
        }
        if (t.mh && t.d > 240) { t.mh = t.ch = t.nh = null; }
        const enSombraReal = sol && niv < 2 && Math.abs(t.x - obSom.x) < alcSom && Math.abs(t.z - obSom.z) < alcSom;
        if (sol && !enSombraReal && cs < NT) {
          const rc = (A.sp.rx + 0.9) * t.s, desp = Math.min(1.5, 0.55 / Math.max(dS.y, 0.22)) * rc;
          mBase.compose(p3.set(t.x - dS.x * desp, t.y + 0.16, t.z - dS.z * desp), qS.setFromUnitVectors(Y, nS.set(t.nx, 1, t.nz).normalize()), s3.set(rc * 2.35, 1, rc * 2.35));
          mBase.toArray(mSom.instanceMatrix.array, cs++ * 16);
        }
      }
      CAPAS.forEach((C, k) => {
        C.mMadF.count = c0[k]; C.mHojF.count = c0[k] * C.A.nhReal;
        C.mMadL.count = c1[k]; C.mHojL.count = c1[k];
        C.aNorm.needsUpdate = true;
        for (const m of [C.mMadF, C.mHojF, C.mMadL, C.mHojL]) {
          m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
      });
      mLam.count = c2; mSom.count = cs; aTipo.needsUpdate = true;
      for (const m of [mLam, mSom]) {
        m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    });
  }

  // Mata baja de matorral mediterráneo (tomillo / monte bajo): 4 láminas cruzadas y arqueadas con textura en <canvas>
  function crearMatorral(ctx, crece) {
    const r = V.semilla(523), nz = crearSimplex(541);
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    // Tallos leñosos finos y ramas abiertas en abanico bajo e irregular
    for (let i = 0; i < 16; i++) {
      const x0 = 64 + (r() - 0.5) * 34, a = -Math.PI / 2 + (r() - 0.5) * 1.95, l = 34 + r() * 44;
      g.strokeStyle = i % 2 ? '#786d58' : '#635947'; g.lineWidth = 1.4 + r() * 1.3;
      g.beginPath(); g.moveTo(x0, 120); g.quadraticCurveTo(x0 + Math.cos(a) * l * 0.55, 120 + Math.sin(a) * l * 0.4, x0 + Math.cos(a) * l, 120 + Math.sin(a) * l * 0.85); g.stroke();
    }
    // Hojitas finas de tomillo/monte bajo ático (salvia plateada, oliva claro y puntas doradas secas)
    const pal = ['#747e5d', '#868f6f', '#989f81', '#a49b72', '#6a7355', '#8c865f'];
    for (let i = 0; i < 135; i++) {
      const a = r() * Math.PI, lob = 0.72 + 0.32 * Math.sin(a * 5 + 0.7), rad = Math.pow(r(), 0.58) * 52 * lob;
      const x = 64 + Math.cos(a) * rad * 1.15, y = 114 - Math.sin(a) * rad * 1.25;
      if (x < 6 || x > 122 || y < 22 || y > 118) continue;
      g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 3.14);
      g.fillStyle = pal[Math.floor(r() * pal.length)];
      g.beginPath(); g.ellipse(0, 0, 1.8 + r() * 2.0, 3.8 + r() * 4.2, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = V.anisotropia || 4;
    const matM = V.parchear(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.34, side: THREE.DoubleSide }), 'matorral', null, [
      ['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;'],
    ]);

    // 4 planos cruzados y ligeramente arqueados con normales en cúpula suave
    const P = [], N = [], U = [], I = [];
    for (let k = 0; k < 4; k++) {
      const ang = k * Math.PI / 4 + (r() - 0.5) * 0.3, ca = Math.cos(ang), sa = Math.sin(ang);
      const pg = new THREE.PlaneGeometry(1.15, 0.56, 1, 2), pos = pg.attributes.position, uv = pg.attributes.uv, base = P.length / 3;
      for (let j = 0; j < pos.count; j++) {
        const lx = pos.getX(j), ly = pos.getY(j) + 0.25, lz = 0.14 * lx * lx + 0.08 * nz(lx * 5, ly * 5, k);
        const wx = lx * ca - lz * sa, wz = lx * sa + lz * ca;
        P.push(wx, ly, wz);
        const nl = Math.hypot(wx * 0.4, ly + 0.75, wz * 0.4) || 1;
        N.push(wx * 0.4 / nl, (ly + 0.75) / nl, wz * 0.4 / nl);
        U.push(uv.getX(j), uv.getY(j));
      }
      for (const idx of pg.index.array) I.push(base + idx);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    geo.setIndex(I);

    const n = 900, radio = 65, paso = radio * 2 / Math.sqrt(n * 2.4);
    const m = new THREE.InstancedMesh(geo, matM, n);
    m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.name = 'matorral';
    ctx.scene.add(m);
    const o3 = new THREE.Object3D(), col = new THREE.Color();
    let ux = 1e9, uz = 0;
    ctx.antesDeDibujar.push(() => {
      const c2 = ctx.orbita ? ctx.orbita.target : ctx.camera.position, lejos = ctx.camera.position.distanceTo(c2);
      m.visible = lejos < 190; if (!m.visible) return;
      if (Math.hypot(c2.x - ux, c2.z - uz) < radio * 0.25) return; ux = c2.x; uz = c2.z; let k = 0;
      const i0 = Math.floor((ux - radio) / paso), j0 = Math.floor((uz - radio) / paso), q = Math.ceil(radio * 2 / paso);
      for (let i = i0; i < i0 + q; i++) for (let j = j0; j < j0 + q && k < n; j++) {
        const h1 = V.hash(i + 71, j - 29), h2 = V.hash(j + 13, i - 47);
        const x = (i + h1) * paso, z = (j + h2) * paso;
        if (Math.hypot(x - ux, z - uz) > radio || !crece(x, z)) continue;
        const grupo = V.fbm(x / 11, z / 11);
        if (grupo < 0.12 || h1 * h2 < 0.14) continue;
        const y = V.altura(x, z);
        if (y < 10) continue;
        o3.position.set(x, y - 0.05, z); o3.rotation.y = h1 * 6.28;
        const s = 0.55 + h2 * 0.85; o3.scale.set(s * (0.95 + h1 * 0.35), s * (0.70 + h2 * 0.32), s * (0.95 + h1 * 0.35));
        o3.updateMatrix(); m.setMatrixAt(k, o3.matrix);
        const v = 0.86 + h1 * 0.26;
        m.setColorAt(k, col.setRGB(v * (0.98 + h2 * 0.08), v * (0.98 + h1 * 0.05), v * 0.90));
        k++;
      }
      m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }

  V.construirVegetacion = function (ctx) {
    const baja = ctx.calidad === 'baja', o3 = new THREE.Object3D(), col = new THREE.Color();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // dónde crece: laderas de la Acrópolis (no en la meseta), colina de la Pnyx (no en el auditorio) y fuera de la ciudad
    const pn = V.EDIFICIOS.pnyx, crece = (x, z) => { const d = V.dAcro(x, z); if (d > 12 && d < 110) return true; const dp = Math.hypot(x - pn.x, z - pn.z); if (dp > 46 && dp < 150) return true; return Math.hypot(x + 190, z + 260) > 640; };
    // ---------- Hierba: agrupada en rodales mediterráneos cerca de donde se mira ----------
    if (!baja || /hierba=1/.test(location.search)) {
      const n = baja ? 3000 : 7500, radio = baja ? 40 : 58, m = new THREE.InstancedMesh(mata(baja ? 5 : 9, 0.044, 9), mat, n);
      m.frustumCulled = false; m.receiveShadow = true; m.name = 'hierba'; ctx.scene.add(m);
      let ux = 1e9, uz = 0; const paso = radio * 2 / Math.sqrt(n * 1.45);
      ctx.antesDeDibujar.push(() => {
        const c = ctx.orbita ? ctx.orbita.target : ctx.camera.position, lejos = ctx.camera.position.distanceTo(c); m.visible = lejos < 300; if (!m.visible) return;
        if (Math.hypot(c.x - ux, c.z - uz) < radio * 0.25) return; ux = c.x; uz = c.z; let k = 0;
        const i0 = Math.floor((ux - radio) / paso), j0 = Math.floor((uz - radio) / paso), q = Math.ceil(radio * 2 / paso);
        for (let i = i0; i < i0 + q; i++) for (let j = j0; j < j0 + q && k < n; j++) {
          const h1 = V.hash(i, j), h2 = V.hash(j + 31, i - 17), x = (i + h1) * paso, z = (j + h2) * paso;
          if (Math.hypot(x - ux, z - uz) > radio || !crece(x, z)) continue;
          const par = V.fbm(x / 7.5, z / 7.5) * 0.7 + V.fbm(x / 2.4, z / 2.4) * 0.3;
          if (par < -0.14 || h1 * h2 < (par < 0.06 ? 0.24 : 0.04)) continue;
          o3.position.set(x, V.altura(x, z) - 0.04, z); o3.rotation.y = h1 * 6.28;
          const s = (0.38 + h2 * 0.56) * (0.85 + Math.max(0, par) * 0.55); o3.scale.set(s * 1.15, s, s * 1.15); o3.updateMatrix(); m.setMatrixAt(k, o3.matrix);
          // Paleta seca mediterránea: mezcla de verde oliva apagado y paja dorada (sin brillos pálidos)
          const seca = V.paso(-0.1, 0.45, V.fbm(x / 18 + 4, z / 18 - 3));
          const rr = (0.36 + h1 * 0.14) * (1 - seca) + (0.50 + h1 * 0.14) * seca;
          const gg = (0.41 + h2 * 0.12) * (1 - seca) + (0.44 + h2 * 0.10) * seca;
          const bb = (0.19 + h1 * 0.06) * (1 - seca) + (0.21 + h2 * 0.05) * seca;
          m.setColorAt(k, col.setRGB(rr * 0.5, gg * 0.56, bb * 0.5)); k++;   // en lineal: sin esta rebaja, a pleno sol la hierba salía casi blanca
        }
        m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
      });
    }
    // ---------- Matorral mediterráneo bajo y olivos fuera del caserío (solo en calidad alta) ----------
    if (!baja) { crearMatorral(ctx, crece); construirOlivos(ctx); }
  };
})(window.ATENAS);
